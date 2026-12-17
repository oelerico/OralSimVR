import {createState,clinicalTime,record} from "./state.js";
import {tasks} from "../clinical/diagnostics.js";
import {fields} from "../clinical/therapy.js";
import {nextVisit} from "../clinical/followup.js";

export class Simulation{

 constructor(patient,workplace){
  this.s=createState(patient,workplace);
  record(this.s,"arrival");
 }

 get time(){
  return clinicalTime(this.s);
 }

 message(text){
  const s=this.s;
  s.messages.unshift({text,time:this.time});
  record(s,"message",{text});
 }

 advance(n){

  const s=this.s;

  if(s.finished||!Number.isFinite(n)||n<0)return;

  const end=s.minutes+n;

  const due=s.tasks
   .filter(t=>t.status==="pending"&&t.due<=end)
   .sort((a,b)=>a.due-b.due);

  for(const t of due){

   s.minutes=t.due;

   t.status="complete";

   const def=tasks[t.id];

   if(def.document){

    const d=s.patient.documents[def.document];

    if(d){
     s.documents[def.document]=structuredClone(d);
     this.message(d.title+" ist eingetroffen.");
    }

   }else{
    this.message(def.reply||"Auftrag abgeschlossen.");
   }

   record(s,"taskComplete",{id:t.id});
  }

  s.minutes=end;
 }

 learn(key,title,value,source){

  const s=this.s;

  s.facts[key]={
   title,value,source,time:this.time
  };

  record(s,"finding",{key,title,value,source});
 }

 ask(item){
  const [id,label,time]=item;
  const result=this.s.patient.conversation[id];

  if(id==="consent")this.s.consent=true;

  this.learn(id,label,result,"Patient");
  this.advance(time);

  return result;
 }

 examine(item){
  const [id,label,time]=item;
  const result=this.s.patient.findings[id];
  this.learn(id,label,result,"Untersuchung");
  this.advance(time);
  return result;
 }

 monitor(){

  const v=this.s.patient.vitals;

  this.s.monitor=true;

  const result=
   "HF "+v.hr+"/min · RR "+v.bp+
   " mmHg · SpO₂ "+v.spo2+
   " % · Temperatur "+String(v.temp).replace(".",",")+
   " °C · AF "+v.rr+"/min";

  this.learn("vitals","Vitalparameter",result,"Monitor");

  this.advance(2);

  return result;
 }

 request(id){

  const s=this.s;
  const def=tasks[id];

  if(!def)return "Unbekannter Auftrag.";

  if(def.clinic&&s.workplace!=="clinic"){
   return "Diese Leistung steht uns hier nicht direkt zur Verfügung.";
  }

  if(id==="medicationPlan"&&!s.consent){
   return "Haben wir das Einverständnis, die Tochter einzubeziehen?";
  }

  if(s.tasks.some(t=>t.id===id&&t.status==="pending")){
   return "Darum kümmere ich mich bereits.";
  }

  s.tasks.push({
   id,
   due:s.minutes+def.time,
   status:"pending",
   workplace:s.workplace
  });

  record(s,"taskRequested",{id});

  this.advance(1);

  return "Ich kümmere mich darum.";
 }

 wait(){
  const pending=this.s.tasks.filter(t=>t.status==="pending");
  if(!pending.length)return "Keine ausstehenden Aufträge.";
  this.advance(Math.min(...pending.map(t=>t.due))-this.s.minutes);
  return this.s.messages[0]?.text||"Auftrag abgeschlossen.";
 }

 open(id){

  const d=this.s.documents[id];

  if(!d)return "Dokument nicht vorhanden.";

  if(!this.s.opened.includes(id)){
   this.s.opened.push(id);
  }

  this.learn(id,d.title,d.content,d.source);
  record(this.s,"documentOpened",{id});
  this.advance(1);

  return d.content;
 }

 setPlan(field,value){

  if(!fields[field]?.options.includes(value))return;

  this.s.plan[field]=value;

  record(this.s,"plan",{field,value});

  this.advance(1);
 }

 toggleTransfer(key){

  const selected=this.s.selected;

  const i=selected.indexOf(key);

  if(i<0)selected.push(key);
  else selected.splice(i,1);
 }

 transfer(){

  const s=this.s;

  if(s.workplace==="clinic"){
   return "Sie befinden sich bereits in der Klinik.";
  }

  const data={};

  for(const key of s.selected){

   if(s.facts[key]){
    data[key]=structuredClone(s.facts[key]);
   }

  }

  const report={
   time:this.time,
   facts:data,
   plan:structuredClone(s.plan)
  };

  s.handovers.push(report);

  record(s,"handover",report);

  for(const t of s.tasks){
   if(t.status==="pending")t.status="notTransferred";
  }

  s.workplace="clinic";
  s.facts=structuredClone(data);
  s.plan={};
  s.documents={};
  s.opened=[];
  s.consent=false;
  s.selected=[];
  s.messages=[];
  s.monitor=false;

  this.advance(25);

  record(s,"clinicArrival");

  this.message(
   "Perspektivwechsel: Sie übernehmen Herrn Krüger "+
   "in der MKG-Ambulanz. Der Überweisungsbericht liegt vor."
  );

  return s.messages[0].text;
 }

 perform(){

  const s=this.s;

  const snapshot={
   plan:structuredClone(s.plan),
   medicationPlanKnown:!!s.facts.medicationPlan,
   medicationHintKnown:!!s.facts.medicationDetails
  };

  record(s,"careRecorded",snapshot);

  if(s.plan.treatment==="Operative Versorgung"){

   s.performed=true;

   this.advance(20);

   if(!snapshot.medicationPlanKnown){
    this.message(
     "Bei der internen Fallbesprechung wird nach dem "+
     "aktuellen Medikamentenplan gefragt."
    );
   }

   return "Die geplante Versorgung wurde als simuliertes "+
    "Behandlungsereignis dokumentiert. "+
    "Eine medizinische Erfolgsbewertung erfolgt noch nicht.";

  }

  this.advance(5);

  return "Die gewählte Behandlungsstrategie ist dokumentiert.";
 }

 completeFocus(){
  this.s.focusCompleted=true;
  record(this.s,"focusCompleted",{plan:this.s.plan.focusManagement});
  this.advance(10);
  return "Die Fokussanierung wurde im Lehrfall als erfolgt dokumentiert.";
 }

 book(){

  const v=this.s.plan.followUp;

  if(!v||v==="Keine Kontrolle geplant"){
   this.s.appointment=null;
   return "Kein Kontrolltermin vereinbart.";
  }

  this.s.appointment=v;
  record(this.s,"appointment",{value:v});
  this.advance(2);

  return "Nachsorge organisiert: "+v+".";
 }

 followup(){

  const s=this.s;
  const next=nextVisit(s);

  record(s,"visitEnd",{appointment:s.appointment});

  this.advance(next.days*1440);

  s.visit++;
  s.monitor=false;
  s.appointment=null;

  this.message(next.message);

  record(s,"returnVisit",{message:next.message});

  return next.message;
 }

 finish(){

  if(this.s.finished)return;

  record(this.s,"finished");

  this.s.finished=true;
  this.s.finishedAt=Date.now();
 }
}
