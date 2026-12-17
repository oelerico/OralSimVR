export function createState(patient,workplace){
 return {
  patient,
  workplace,
  initialWorkplace:workplace,
  id:"VZ05-"+crypto.randomUUID().slice(0,8),
  started:Date.now(),
  minutes:0,
  visit:1,
  facts:{},
  documents:{},
  opened:[],
  tasks:[],
  messages:[],
  plan:{},
  handovers:[],
  selected:[],
  log:[],
  consent:false,
  monitor:false,
  performed:false,
  focusCompleted:false,
  appointment:null,
  finished:false,
  finishedAt:null
 };
}

export function clinicalTime(s){

 const total=19*60+42+s.minutes;

 const d=Math.floor(total/1440);

 const weekdays=[
  "Samstag","Sonntag","Montag","Dienstag",
  "Mittwoch","Donnerstag","Freitag"
 ];

 return {
  day:d+1,
  weekday:weekdays[d%7],
  time:String(Math.floor(total/60)%24).padStart(2,"0")+
       ":"+String(total%60).padStart(2,"0")
 };
}

export function record(s,type,data={}){
 s.log.push({
  type,
  data:structuredClone(data),
  minute:s.minutes,
  time:clinicalTime(s),
  workplace:s.workplace,
  visit:s.visit,
  elapsed:Math.round((Date.now()-s.started)/1000)
 });
}
