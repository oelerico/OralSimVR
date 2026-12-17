export function evaluate(s){

 const feedback=[];

 const has=key=>s.log.some(
  e=>e.type==="finding"&&e.data.key===key
 );

 const task=id=>s.log.some(
  e=>e.type==="taskRequested"&&e.data.id===id
 );

 const add=(title,text)=>feedback.push({title,text});

 if(!has("medication")){
  add("Medikamentenanamnese",
   "Die regelmäßige Medikation wurde nicht direkt erfragt.");
 }

 if(has("medication")&&!task("medicationPlan")){
  add("Informationsbeschaffung",
   "Der Patient konnte seine Medikamente nicht benennen. "+
   "Der verfügbare Medikamentenplan wurde nicht angefordert.");
 }

 if(task("medicationPlan")&&!has("medicationPlan")){
  add("Dokumente",
   "Der Medikamentenplan wurde angefordert, "+
   "aber nicht nachweislich eingesehen.");
 }

 if(has("medicationPlan")){
  add("Medikamentenplan",
   "Der Medikamentenplan wurde eingesehen. "+
   "Im Lehrfall ist die Antikoagulation für "+
   "die weitere Risikobeurteilung relevant.");
 }

 if(!has("border")){
  add("Lokalisation",
   "Die Tastbarkeit des Unterkieferrandes "+
   "wurde nicht dokumentiert.");
 }

 if(!has("breathing")||!has("swallowing")){
  add("Gefahrenbeurteilung",
   "Atmung oder Schluckbeschwerden wurden "+
   "nicht vollständig im Gespräch erhoben.");
 }

 if(!has("allergy")){
  add("Allergieanamnese",
   "Eine Allergieanamnese ist nicht dokumentiert.");
 }

 const decisions=s.log.filter(e=>e.type==="careRecorded");

 for(const event of decisions){

  if(!event.data.medicationPlanKnown){
   add("Zeitpunkt der Versorgung",
    "Bei der dokumentierten Versorgung lag noch "+
    "kein eingesehener Medikamentenplan vor.");
  }

  if(!event.data.plan.medicationRisk){
   add("Medikationsrisiko",
    "Eine individuelle Bewertung des "+
    "Medikationsrisikos war zu diesem Zeitpunkt "+
    "nicht dokumentiert.");
  }

 }

 for(const h of s.handovers){

  if(!h.facts.medicationPlan&&
     !h.facts.medicationDetails&&
     !h.plan.medicationRisk){
   add("Übergabe",
    "Im Überweisungsbericht war die mögliche "+
    "Antikoagulation nicht erkennbar dokumentiert.");
  }

 }

 if(!s.focusCompleted){
  add("Fokussanierung",
   "Eine definitiv erfolgte Fokussanierung "+
   "wurde nicht dokumentiert.");
 }

 if(!s.log.some(e=>e.type==="appointment")){
  add("Nachsorge",
   "Eine verbindliche Nachsorge wurde "+
   "im Simulationsprotokoll nicht erfasst.");
 }

 if(!decisions.length){
  add("Behandlungsstatus",
   "Die Simulation enthält kein ausdrücklich "+
   "bestätigtes Behandlungsereignis.");
 }

 return {
  version:"0.5",
  session:s.id,
  caseId:s.patient.id,
  referenceDiagnosis:s.patient.background.diagnosis,
  workplace:s.initialWorkplace,
  elapsedSeconds:Math.round(
   ((s.finishedAt||Date.now())-s.started)/1000
  ),
  clinicalMinutes:s.minutes,
  visits:s.visit,
  feedback,
  plan:structuredClone(s.plan),
  handovers:structuredClone(s.handovers),
  timeline:structuredClone(s.log),
  validated:false
 };
}
