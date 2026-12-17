import * as T from "three";

import {cases} from "./cases/index.js";
import {Simulation} from "./engine/simulation.js";
import {evaluate} from "./engine/assessment.js";

import {buildRoom} from "./environment/room.js";
import {createAvatar} from "./environment/avatar.js";
import {createPanelTools} from "./environment/panels.js";
import {createTablet} from "./environment/tablet.js";
import {createMonitor} from "./environment/monitor.js";

import {createSpeech} from "./audio/speech.js";
import {createNavigation} from "./ui/navigation.js";
import {createInput} from "./interaction/input.js";

const $=id=>document.getElementById(id);

const report=t=>$("diagnostic").textContent=t;

const scene=new T.Scene();

scene.background=new T.Color(0xaebec4);

const renderer=new T.WebGLRenderer({
 canvas:$("scene"),
 antialias:true,
 powerPreference:"high-performance"
});

renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight,false);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=.98;

renderer.xr.enabled=true;
renderer.xr.setReferenceSpaceType("local-floor");

const camera=new T.PerspectiveCamera(
 70,innerWidth/innerHeight,.025,60
);

camera.rotation.order="YXZ";

const rig=new T.Group();

scene.add(rig);
rig.add(camera);

const clock=new T.Clock();

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp;

let active=false;
let currentSession=null;
let sim=null;
let nav=null;
let lastResult=null;
let audio=null;
let mouthUntil=0;
let subtitleUntil=0;
let lastBeep=0;
let monitorTime=0;

const env=buildRoom(T,scene);

const {group,rounded,dark}=env;

const avatar=createAvatar(env);

const tools=createPanelTools(env);

const {panel,text,wrap}=tools;

const tabletUI=createTablet(env,tools);

const speech=createSpeech();

const {monitor,drawMonitor}=createMonitor(
 env,
 tools,
 ()=>sim?.s.patient.vitals||cases[0].vitals,
 ()=>!!sim?.s.monitor
);

// 17. BILDGEBUNG
// ======================================================

const imageGroup=group();

imageGroup.position.set(.86,1.74,-1.33);

imageGroup.rotation.y=-.48;

rounded(
 .65,.42,.038,.025,
 dark,0,0,0,imageGroup
);

const imagePanel=panel(1200,760,.62,imageGroup);

imagePanel.plane.position.z=.029;

{

 const x=imagePanel.ctx;

 x.fillStyle="#152e3b";

 x.fillRect(0,0,1200,760);

 text(
  x,"BILDGEBUNG",
  48,78,33,"#76d4cb",700
 );

 x.strokeStyle="#264453";

 x.lineWidth=1;

 for(let i=0;i<15;i++){

  x.beginPath();

  x.moveTo(46+i*80,128);

  x.lineTo(46+i*80,623);

  x.stroke();

 }

 text(
  x,"Keine Aufnahme",
  74,354,55,"#dbe9ed",600
 );

 text(
  x,"Noch kein Bild hinterlegt",
  74,421,34,"#9cb5bd"
 );

 text(
  x,"Röntgenbetrachter",
  48,703,29,"#7599a3"
 );

 imagePanel.texture.needsUpdate=true;

}

// ======================================================


const wallClock=panel(800,260,.89);

wallClock.plane.position.set(0,2.29,-4.88);

const subtitles=panel(1120,300,.82);

subtitles.plane.position.set(0,1.91,-1.69);

subtitles.plane.visible=false;

function drawClock(){

 const now=sim?.time||{
  time:"19:42",weekday:"Samstag"
 };

 const x=wallClock.ctx;

 x.fillStyle="#112f38";
 x.fillRect(0,0,800,260);

 x.textAlign="center";

 text(x,now.time,400,162,145,"#d4f8ec",600);

 text(
  x,now.weekday.toUpperCase(),
  400,225,34,"#90c9c6",600
 );

 x.textAlign="left";

 wallClock.texture.needsUpdate=true;

}

function speak(message,role="Patient"){

 speech.say(message,role);

 const c=subtitles.ctx;

 c.fillStyle="#102d3b";
 c.fillRect(0,0,1120,300);

 text(
  c,role.toUpperCase(),
  30,45,27,"#8ce3d7",700
 );

 wrap(
  c,message,
  30,98,1060,
  message.length>140?27:32,"white"
 );

 subtitles.texture.needsUpdate=true;

 subtitles.plane.visible=$("captions").checked;

 subtitleUntil=performance.now()+
  Math.max(6500,message.length*80);

}

// 19. AUDIO
// ======================================================

function initAudio(){

 try{

  const AC=window.AudioContext||window.webkitAudioContext;

  if(!AC)return;

  audio=audio||new AC();

  audio.resume().catch(()=>{});

 }catch(e){

  console.warn(e);

 }

}

function beep(frequency=830){

 if(!audio||!$("sound").checked)return;

 if(audio.state!=="running")return;

 const oscillator=audio.createOscillator();

 const gain=audio.createGain();

 oscillator.frequency.value=frequency;

 gain.gain.setValueAtTime(
  .025,audio.currentTime
 );

 gain.gain.exponentialRampToValueAtTime(
  .0001,audio.currentTime+.09
 );

 oscillator.connect(gain);

 gain.connect(audio.destination);

 oscillator.start();

 oscillator.stop(audio.currentTime+.1);

}

// ======================================================


function refresh(){

 drawClock();

 drawMonitor(performance.now());

 if(!sim)return;

 const x=imagePanel.ctx;

 x.fillStyle="#152e3b";
 x.fillRect(0,0,1200,760);

 text(
  x,"BILDGEBUNG",
  48,78,33,"#76d4cb",700
 );

 const report=sim.s.facts.imaging||sim.s.facts.opg;

 if(report){

  text(
   x,report.title,55,194,44,"#e2edf0",600
  );

  wrap(
   x,report.value,55,285,1070,37,"#d5e8ef"
  );

 }else{

  text(
   x,"Keine Aufnahme",
   74,354,55,"#dbe9ed",600
  );

  text(
   x,"Noch kein Befund geöffnet",
   74,421,34,"#9cb5bd"
  );

 }

 text(
  x,"Simulierter Befundbetrachter",
  48,703,29,"#7599a3"
 );

 imagePanel.texture.needsUpdate=true;

}

function downloadResult(){

 if(!lastResult)return;

 if(renderer.xr.isPresenting){

  speak(
   "Bitte beenden Sie den VR-Modus für den Datei-Export.",
   "ZFA"
  );

  return;

 }

 const blob=new Blob(
  [JSON.stringify(lastResult,null,2)],
  {type:"application/json"}
 );

 const url=URL.createObjectURL(blob);

 const a=document.createElement("a");

 a.href=url;
 a.download="Virtuelle-Zahnmedizin-"+sim.s.id+".json";

 document.body.appendChild(a);

 a.click();
 a.remove();

 setTimeout(()=>URL.revokeObjectURL(url),2000);

}

const input=createInput({
 T,renderer,rig,camera,V,clamp,
 tabletUI,avatar,monitor,$,
 refresh,downloadResult
});

for(const c of cases){

 $("caseSelect").add(new Option(c.title,c.id));

}

function begin(){

 const patient=cases.find(
  p=>p.id===$("caseSelect").value
 )||cases[0];

 sim=new Simulation(patient,$("workplace").value);

 active=true;

 lastResult=null;

 $("export").disabled=true;

 input.resetTablet();

 avatar.configure(patient.appearance);

 nav=createNavigation(sim,tabletUI,{

  refresh,

  speak,

  openMouth(){
   mouthUntil=performance.now()+5000;
  },

  finished(result){
   lastResult=result;
   input.result(result);
   $("export").disabled=false;
   speech.stop();
  },

  export:downloadResult,

  restart:begin

 });

 input.bind(sim,nav);

 nav.home();

 initAudio();

 $("intro").style.display="none";

 $("toolbar").style.display=
  renderer.xr.isPresenting?"none":"flex";

 $("help").style.display=
  renderer.xr.isPresenting?"none":"block";

 speak(patient.intro,"ZFA");

}

function menu(){

 active=false;

 speech.stop();

 input.stop();
 input.resetView();

 subtitles.plane.visible=false;

 $("intro").style.display="grid";

 $("toolbar").style.display="none";

 $("help").style.display="none";

}

$("desktop").disabled=false;

$("desktop").onclick=()=>{

 input.resetView();

 begin();

};

$("export").onclick=downloadResult;

$("exit").onclick=menu;

$("resetTablet").onclick=input.resetTablet;

$("vr").onclick=async()=>{

 initAudio();

 try{

  const session=await navigator.xr.requestSession(
   "immersive-vr",
   {requiredFeatures:["local-floor"]}
  );

  currentSession=session;

  session.addEventListener("end",()=>{

   currentSession=null;

   input.resetView();

   input.resetTablet();

   if(active){

    $("toolbar").style.display="flex";

    $("help").style.display="block";

   }

  });

  rig.position.set(0,0,0);

  camera.position.set(0,0,0);

  camera.rotation.set(0,0,0);

  await renderer.xr.setSession(session);

  begin();

 }catch(e){

  if(currentSession){

   try{await currentSession.end();}catch(ignore){}

  }

  input.resetView();

  report("VR-Start fehlgeschlagen: "+e.message);

 }

};

async function checkSystem(){

 let vr=false;

 try{

  if(window.isSecureContext&&navigator.xr){

   vr=await navigator.xr.isSessionSupported(
    "immersive-vr"
   );

  }

 }catch(e){}

 $("vr").disabled=!vr;

 $("vr").textContent=vr
  ?"In VR starten":"VR nicht verfügbar";

 report(
  "Version 0.5 · Modulares Simulationssystem\n"+
  "✓ Behandlungsraum geladen\n"+
  "✓ Patientenmodell geladen\n"+
  "✓ Fallsimulation bereit\n"+
  "✓ Desktopmodus verfügbar\n"+
  (vr?"✓ WebXR verfügbar":"VR über die Quest öffnen")
 );

}

input.resetView();

avatar.configure(cases[0].appearance);

drawClock();
drawMonitor(0);

checkSystem();

const eyePosition=V();

renderer.setAnimationLoop(()=>{

 const dt=Math.min(clock.getDelta(),.06);

 const now=performance.now();

 const v=sim?.s.patient.vitals||cases[0].vitals;

 avatar.update(now,dt,{

  respiratoryRate:v.rr,

  speaking:active&&speech.speaking,

  open:active&&now<mouthUntil

 });

 if(now>subtitleUntil){
  subtitles.plane.visible=false;
 }

 if(subtitles.plane.visible){

  const cam=renderer.xr.isPresenting
   ?renderer.xr.getCamera():camera;

  cam.getWorldPosition(eyePosition);

  subtitles.plane.lookAt(eyePosition);

 }

 if(active){

  input.update(dt);

  monitorTime+=dt;

  if(sim.s.monitor&&monitorTime>.1){

   monitorTime=0;

   drawMonitor(now);

  }

  if(
   sim.s.monitor&&
   !sim.s.finished&&
   now-lastBeep>60000/v.hr
  ){

   lastBeep=now;

   beep(780);

  }

 }

 renderer.render(scene,camera);

});

window.addEventListener("resize",()=>{

 camera.aspect=innerWidth/innerHeight;

 camera.updateProjectionMatrix();

 renderer.setSize(innerWidth,innerHeight,false);

});
