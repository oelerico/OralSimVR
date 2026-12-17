import {history} from "../clinical/history.js";
import {examination} from "../clinical/examination.js";
import {tasks} from "../clinical/diagnostics.js";
import {
 fields,documentationKeys,therapyKeys
} from "../clinical/therapy.js";
import {evaluate} from "../engine/assessment.js";

export function createNavigation(sim,tablet,hooks){

 const s=sim.s;

 const item=(label,fn,primary=false)=>({
  label,fn,primary
 });

 function show(title,items,back=null,body=""){

  tablet.show({

   title,
   items,
   body,
   back,
   home:s.finished?review:home,

   location:s.workplace==="clinic"
    ?"MKG-AMBULANZ":"ZAHNARZTPRAXIS",

   clock:sim.time.time,

   subtitle:s.patient.name+" · "+s.patient.age+
    " Jahre · "+sim.time.weekday

  });

  hooks.refresh();

 }

 function message(title,value,back){

  show(title,[],back,String(value));

 }

 function home(){

  if(s.finished)return review();

  show("Patientenakte",[

   item("Patientengespräch",conversation),

   item("Klinische Untersuchung",exam),

   item("Diagnostik",()=>taskMenu("Diagnostik")),

   item("Befunde und Dokumente",documents),

   item("Assistenz beauftragen",()=>taskMenu("Assistenz")),

   item("Telefon",()=>taskMenu("Telefon")),

   item("Nachrichten ("+s.messages.length+")",messages),

   item("Dokumentation",()=>plans("Dokumentation",documentationKeys)),

   item("Therapieplanung",()=>plans("Therapieplanung",therapyKeys)),

   item("Versorgung und Nachsorge",care),

   item("Übergabe und Rollenwechsel",handover),

   item("Zeit und Arbeitsaufträge",waiting),

   item("Fall abschließen",confirmFinish,true)

  ]);

 }

 function conversation(){

  if(s.finished)return;

  show("Patientengespräch",history.map(entry=>

   item(entry[1],()=>{

    const answer=sim.ask(entry);

    hooks.speak(answer,"Patient");

    message(entry[1],answer,conversation);

   })

  ),home);

 }

 function exam(){

  if(s.finished)return;

  const rows=Object.keys(examination).map(name=>

   item(name,()=>examGroup(name))

  );

  rows.push(item("Vitalparameter erheben",()=>{

   const result=sim.monitor();

   message("Vitalparameter",result,exam);

  }));

  show("Untersuchung",rows,home);

 }

 function examGroup(name){

  show(name,examination[name].map(entry=>

   item(entry[1],()=>{

    const result=sim.examine(entry);

    if(["opening","vestibule","floor","tongue","palate"]
       .includes(entry[0]))hooks.openMouth();

    message(entry[1],result,()=>examGroup(name));

   })

  ),exam);

 }

 function taskMenu(category){

  if(s.finished)return;

  const rows=Object.entries(tasks)
   .filter(([id,t])=>t.category===category)
   .map(([id,t])=>item(t.label,()=>{

    const result=sim.request(id);

    hooks.speak(result,"ZFA");

    message(t.label,result,()=>taskMenu(category));

   }));

  show(category,rows,home);

 }

 function messages(){

  if(!s.messages.length){

   return message("Nachrichten","Keine neuen Nachrichten.",home);

  }

  show("Nachrichten",s.messages.map(m=>

   item(m.time.time+" · "+m.text,()=>{

    hooks.speak(m.text,"ZFA");

    message("Rückmeldung",m.text,messages);

   })

  ),home);

 }

 function documents(){

  const rows=[];

  for(const [key,d] of Object.entries(s.documents)){

   rows.push(item("Dokument: "+d.title,()=>{

    const content=sim.open(key);

    message(d.title,content,documents);

   }));

  }

  for(const [key,f] of Object.entries(s.facts)){

   if(s.documents[key])continue;

   rows.push(item(f.title,()=>{

    message(
     f.title,
     f.value+"\n\nQuelle: "+f.source+
     "\nZeit: "+f.time.time,
     documents
    );

   }));

  }

  if(s.handovers.length){

   rows.push(item("Überweisungsbericht",report));

  }

  if(!rows.length){

   return message(
    "Patientenakte",
    "Noch keine Befunde oder Dokumente vorhanden.",
    home
   );

  }

  show("Befunde und Dokumente",rows,home);

 }

 function waiting(){

  const pending=sim.waitingTasks
   ?sim.waitingTasks()
   :s.tasks.filter(t=>t.status==="pending");

  const rows=[

   item("Bis zum nächsten Ergebnis warten",()=>{

    const reply=sim.wait();

    message("Rückmeldung",reply,waiting);

   }),

   item("Fünf Minuten verstreichen lassen",()=>{

    sim.advance(5);

    waiting();

   }),

   item("15 Minuten verstreichen lassen",()=>{

    sim.advance(15);

    waiting();

   })

  ];

  for(const t of pending){

   rows.push(item(
    tasks[t.id].label+" · "+(t.due-s.minutes)+" min",
    ()=>message(
     "Ausstehender Auftrag",
     tasks[t.id].label+
     "\nVerbleibende simulierte Wartezeit: "+
     (t.due-s.minutes)+" Minuten.",
     waiting
    )
   ));

  }

  show("Arbeitsaufträge",rows,home);

 }

 function plans(title,keys){

  show(title,keys.map(key=>{

   const field=fields[key];

   return item(
    field.label+" · "+(s.plan[key]||"Offen"),
    ()=>{

     show(field.label,field.options.map(option=>

      item(option,()=>{

       sim.setPlan(key,option);

       plans(title,keys);

      })

     ),()=>plans(title,keys));

    }
   );

  }),home);

 }

 function care(){

  show("Versorgung und Nachsorge",[

   item("Behandlungsereignis dokumentieren",()=>{

    message("Versorgung",sim.perform(),care);

   }),

   item("Fokussanierung als erfolgt dokumentieren",()=>{

    message("Fokussanierung",sim.completeFocus(),care);

   }),

   item("Nachsorge verbindlich organisieren",()=>{

    message("Nachsorge",sim.book(),care);

   }),

   item("Zur Wiedervorstellung wechseln",()=>{

    const answer=sim.followup();

    hooks.speak(
     "Guten Tag. Ich bin wegen der Schwellung wieder da.",
     "Patient"
    );

    message("Wiedervorstellung",answer,home);

   }),

   item("Bisheriger Versorgungsstatus",()=>{

    message(
     "Versorgungsstatus",
     "Behandlungsereignis: "+
     (s.performed?"Dokumentiert":"Offen")+
     "\nFokussanierung: "+
     (s.focusCompleted?"Dokumentiert":"Offen")+
     "\nNachsorge: "+(s.appointment||"Nicht organisiert"),
     care
    );

   })

  ],home);

 }

 function handover(){

  const rows=[];

  if(s.workplace==="practice"){

   rows.push(item("Übermittlung zusammenstellen",selectTransfer));

   rows.push(item("Patient an Klinik übergeben",()=>{

    const result=sim.transfer();

    hooks.speak(result,"ZFA");

    message("Perspektivwechsel",result,home);

   }));

  }

  if(s.handovers.length){

   rows.push(item("Überweisungsbericht lesen",report));

  }

  rows.push(item("Fachärztliche Rücksprache",()=>{

   message("Telefon",sim.request("senior"),handover);

  }));

  show("Übergabe",rows,home);

 }

 function selectTransfer(){

  const rows=Object.entries(s.facts)
   .map(([key,f])=>item(

    (s.selected.includes(key)?"☑ ":"☐ ")+f.title,

    ()=>{

     sim.toggleTransfer(key);

     selectTransfer();

    }

   ));

  if(!rows.length){

   return message(
    "Überweisung",
    "Es liegen noch keine erhobenen Befunde vor.",
    handover
   );

  }

  show("Befunde übermitteln",rows,handover);

 }

 function report(){

  const h=s.handovers.at(-1);

  if(!h)return home();

  const rows=[];

  for(const f of Object.values(h.facts)){

   rows.push(item(
    f.title,
    ()=>message(f.title,f.value,report)
   ));

  }

  for(const [key,value] of Object.entries(h.plan)){

   rows.push(item(
    fields[key]?.label||key,
    ()=>message(fields[key]?.label||key,value,report)
   ));

  }

  if(!rows.length){

   return message(
    "Überweisungsbericht",
    "Keine weiteren Befunde übermittelt.",
    handover
   );

  }

  show("Überweisungsbericht",rows,handover);

 }

 function confirmFinish(){

  show("Fall abschließen",[

   item("Fall abschließen und auswerten",()=>{

    sim.finish();

    hooks.finished(evaluate(s));

    review();

   },true),

   item("Weiter behandeln",home)

  ],home);

 }

 function review(){

  const result=evaluate(s);

  const rows=[

   item("Fallzusammenfassung",()=>{

    message(
     "Zusammenfassung",
     result.referenceDiagnosis+
     "\n\nSimulierte Dauer: "+result.clinicalMinutes+
     " Minuten\nVorstellungen: "+result.visits+
     "\n\nDie Bewertung ist noch nicht medizinisch validiert.",
     review
    );

   }),

   item("Zeitlicher Verlauf",timeline),

   item("Ergebnis exportieren",hooks.export),

   item("Neuer Fall",hooks.restart)

  ];

  for(const f of result.feedback){

   rows.push(item(
    f.title,
    ()=>message(f.title,f.text,review)
   ));

  }

  show("Fallbesprechung",rows);

 }

 function timeline(){

  const rows=s.log.map(event=>

   item(
    event.time.time+" · "+
    (event.data.title||event.data.field||event.type),

    ()=>message(
     "Verlaufsprotokoll",
     event.time.weekday+" "+event.time.time+
     "\n"+event.type+"\n"+
     (event.data.value||event.data.text||
      event.data.title||event.data.id||""),
     timeline
    )

   )

  );

  show("Zeitlicher Verlauf",rows,review);

 }

 return {
  home,conversation,exam,documents,review,
  assistant:()=>taskMenu("Assistenz")
 };

}
