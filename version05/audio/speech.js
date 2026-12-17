export function createSpeech(){

 const select=document.getElementById("voiceSelect");

 let voices=[];
 let token=0;
 let speaking=false;

 function refresh(){

  if(!window.speechSynthesis)return;

  const value=select.value;

  voices=speechSynthesis.getVoices()
   .filter(v=>/^de([-_]|$)/i.test(v.lang))
   .sort((a,b)=>Number(b.localService)-Number(a.localService));

  select.replaceChildren(new Option("Automatisch",""));

  for(const v of voices){

   select.add(new Option(
    v.name+(v.localService?" · lokal":" · ggf. online"),
    v.voiceURI
   ));

  }

  if(voices.some(v=>v.voiceURI===value))select.value=value;

 }

 function stop(){

  token++;
  speaking=false;

  window.speechSynthesis?.cancel();

 }

 function say(message,role="Patient"){

  stop();

  if(!document.getElementById("voice").checked)return;

  if(!window.speechSynthesis)return;

  const id=token;

  const u=new SpeechSynthesisUtterance(message);

  const patient=voices.find(v=>v.voiceURI===select.value)
   ||voices[0];

  const assistant=voices.find(v=>v!==patient)||patient;

  const voice=role==="Patient"?patient:assistant;

  if(voice)u.voice=voice;

  u.lang=voice?.lang||"de-DE";

  u.pitch=1;

  u.rate=role==="Patient"?.91:1;

  u.onstart=()=>{
   if(id===token)speaking=role==="Patient";
  };

  u.onend=u.onerror=()=>{
   if(id===token)speaking=false;
  };

  speechSynthesis.speak(u);

 }

 refresh();

 window.speechSynthesis?.addEventListener(
  "voiceschanged",refresh
 );

 document.getElementById("sample").onclick=()=>{

  say(
   "Guten Abend. Ich habe seit gestern "+
   "eine Schwellung am Unterkiefer."
  );

 };

 return {
  say,stop,
  get speaking(){return speaking;}
 };

}
