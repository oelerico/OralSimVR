export function createMonitor(
 env,tools,getVitals,isMonitoring
){
const {T,scene,V,group,rounded,dark}=env;
const {panel,text,wrap}=tools;
// 16. VITALMONITOR
// ======================================================

const monitorGroup=group();

monitorGroup.position.set(.62,1.22,-.93);

monitorGroup.rotation.set(-.12,-.53,0,"YXZ");

rounded(
 .57,.38,.044,.025,
 dark,0,0,0,monitorGroup
);

const monitor=panel(1000,650,.54,monitorGroup);

monitor.plane.position.z=.032;

function wave(t){

 const pulse=(center,width,height)=>
  height*Math.exp(
   -Math.pow((t-center)/width,2)
  );

 return pulse(.18,.042,.15)
  -pulse(.34,.012,.14)
  +pulse(.37,.012,1)
  -pulse(.405,.018,.33)
  +pulse(.63,.075,.24);

}

function drawMonitor(now){

 const x=monitor.ctx;

 x.fillStyle="#081a22";

 x.fillRect(0,0,1000,650);

 text(
  x,"PATIENTENMONITOR",
  29,48,29,"#a5bec7",600
 );

 text(
  x,"SIMULATION",
  767,48,25,"#76959e"
 );

 if(!isMonitoring()){

  text(
   x,"Monitoring nicht aktiviert",
   42,301,43,"#a9bfc7",500
  );

  text(
   x,"Über die Patientenakte aktivieren",
   42,365,29,"#76959e"
  );

  monitor.texture.needsUpdate=true;

  return;

 }

 const v=getVitals();

 const time=now/1000;

 function curve(y,color,fn){

  x.strokeStyle=color;

  x.lineWidth=3;

  x.beginPath();

  for(let i=0;i<620;i+=2){

   const yy=y-fn(time-i*.004);

   if(i===0)x.moveTo(658-i,yy);

   else x.lineTo(658-i,yy);

  }

  x.stroke();

 }

 text(x,"EKG",32,94,25,"#56e7a0",600);

 curve(160,"#56e7a0",t=>{

  const a=t*v.hr/60;

  return wave(a-Math.floor(a))*52;

 });

 text(
  x,String(v.hr),
  703,176,77,"#56e7a0",700
 );

 text(x,"/min",878,176,23,"#94bba7");

 text(x,"SpO₂",32,243,25,"#61d4f5",600);

 curve(303,"#61d4f5",t=>{

  const a=t*v.hr/60;

  const f=a-Math.floor(a);

  return 40*Math.pow(
   Math.sin(Math.PI*f),3
  );

 });

 text(
  x,String(v.spo2),
  714,317,83,
  v.spo2<94?"#ff635a":"#61d4f5",700
 );

 text(x,"%",867,318,30,"#92ccdd");

 text(x,"ATMUNG",32,389,25,"#efd578",600);

 curve(435,"#efd578",t=>
  27*Math.sin(t*Math.PI*2*v.rr/60)
 );

 text(
  x,String(v.rr),
  718,456,81,"#efd578",700
 );

 text(x,"/min",862,458,24,"#bfae70");

 x.fillStyle="#29434c";

 x.fillRect(30,498,940,2);

 text(
  x,"RR "+v.bp,
  33,575,45,"#f0acc8",600
 );

 text(
  x,
  v.temp.toFixed(1).replace(".",",")+" °C",
  625,575,48,"#ffc180",600
 );

 text(
  x,"Schematische Lehrdarstellung",
  36,625,23,"#7e9ca4"
 );

 monitor.texture.needsUpdate=true;

}

// ======================================================

return {monitor,drawMonitor};
}
