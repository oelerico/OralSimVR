export function createAvatar(env){

 const {
  T,scene,V,group,mesh,ball,box,rod,cyl,rounded,
  material,flat,white,dark,teal,steel,skin,staffSkin,
  hair,shirt,jeans,scrubs,rubber,chair
 }=env;

 let C={
  id:"perim",age:72,risk:"air",
  opening:25,swell:null
 };

 let profile=C;

 const S={worsening:false};
const patient=group(chair);

ball(.20,.11,.17,jeans,0,.73,.05,patient);

const torso=ball(
 .225,.32,.146,shirt,
 0,1.035,-.068,patient
);

torso.rotation.x=-.14;

for(const s of [-1,1]){

 const x=s*.105;

 rod(
  [x,.74,.05],
  [x,.675,.40],
  .087,jeans,patient
 );

 rod(
  [x,.675,.40],
  [x,.275,.70],
  .06,jeans,patient
 );

 ball(
  .088,.081,.085,jeans,
  x,.675,.40,patient
 );

 ball(
  .075,.061,.14,rubber,
  x,.245,.76,patient
 );

 const shoulder=[s*.19,1.207,-.093];

 const elbow=[s*.276,.933,-.02];

 const wrist=[s*.28,.888,.19];

 ball(.078,.08,.078,shirt,...shoulder,patient);

 rod(shoulder,elbow,.062,shirt,patient);

 ball(.054,.055,.052,skin,...elbow,patient);

 rod(elbow,wrist,.043,skin,patient);

 ball(
  .045,.025,.064,
  skin,s*.28,.886,.236,patient
 );

 for(let i=0;i<4;i++){

  const fx=s*.28+(i-1.5)*.018;

  rod(
   [fx,.885,.264],
   [fx,.866,.32-Math.abs(i-1.5)*.01],
   .008,skin,patient
  );

 }

 rod(
  [s*.25,.89,.24],
  [s*.226,.875,.28],
  .011,skin,patient
 );

}

cyl(.051,.066,.148,skin,0,1.317,-.13,patient);

const head=group(patient);

head.position.set(0,1.47,-.153);

// 9. VIRTUELLE ZFA
// ======================================================

const assistant=group();

assistant.position.set(-1.36,0,-2.11);

assistant.rotation.y=.49;

ball(.195,.39,.135,scrubs,0,1.08,0,assistant);

cyl(.047,.053,.11,staffSkin,0,1.44,0,assistant);

ball(.095,.125,.10,staffSkin,0,1.60,0,assistant);

ball(.106,.10,.103,hair,0,1.65,-.035,assistant);

ball(.065,.063,.06,hair,0,1.64,-.12,assistant);

for(const s of [-1,1]){

 rod(
  [s*.09,.84,0],
  [s*.105,.12,0],
  .07,scrubs,assistant
 );

 ball(
  .075,.055,.13,
  white,s*.105,.065,.04,assistant
 );

 rod(
  [s*.16,1.34,0],
  [s*.22,1.05,.02],
  .052,scrubs,assistant
 );

 rod(
  [s*.22,1.05,.02],
  [s*.15,.88,.15],
  .038,staffSkin,assistant
 );

 ball(
  .038,.054,.028,
  staffSkin,s*.15,.85,.15,assistant
 );

 ball(
  .014,.008,.006,
  white,s*.033,1.61,.09,assistant
 );

 ball(
  .005,.005,.003,
  dark,s*.033,1.61,.095,assistant
 );

}

rounded(
 .095,.052,.008,.008,
 white,.085,1.26,.117,assistant
);

// ======================================================
const face04=group(head);

const scalp04=material(0x493428,.94);

const eyebrow04=material(0x443229,.95);

const faceMaterial04=material(0xd3a284,.89);

const lip04=material(0xa96561,.83);

const iris04=material(0x46616a,.45);

const pupil04=material(0x151c20,.38);

const sclera04=material(0xe5e5df,.46);

const faceGeometry04=new T.SphereGeometry(
 1,96,72
);

const faceVertices04=
 faceGeometry04.attributes.position;

const original04=new Float32Array(
 faceVertices04.array
);

const facialSurface04=mesh(
 faceGeometry04,faceMaterial04,
 0,0,0,face04
);

function gaussian(x,y,cx,cy,sx,sy){

 return Math.exp(
  -Math.pow((x-cx)/sx,2)
  -Math.pow((y-cy)/sy,2)
 );

}

function updateFace04(){

 const a=C.swell;

 for(let i=0;i<faceVertices04.count;i++){

  const j=i*3;

  const nx=original04[j];

  const ny=original04[j+1];

  const nz=original04[j+2];

  let x=nx*.091;

  let y=ny*.126-.001;

  let z=nz*.098;

  const front=Math.max(0,nz);

  // Unterkiefer- und Schläfenkontur

  if(ny<-.28){

   x*=1-.21*Math.pow(
    (-ny-.28)/.72,1.2
   );

  }

  if(ny>.22){

   x*=1-.065*(ny-.22);

  }

  // Kinn und Untergesicht

  z+=front*.020*
   gaussian(x,y,0,-.098,.042,.033);

  // Natürlichere Wangenregionen

  for(const side of [-1,1]){

   z+=front*.010*
    gaussian(x,y,side*.046,-.029,.032,.035);

   // Augenhöhlen

   z-=front*.009*
    gaussian(x,y,side*.032,.017,.023,.017);

   // Augenbrauenbogen

   z+=front*.006*
    gaussian(x,y,side*.032,.040,.028,.011);

  }

  // Nasenrücken und Nasenspitze

  z+=front*.014*
   gaussian(x,y,0,.002,.012,.040);

  z+=front*.022*
   gaussian(x,y,0,-.018,.017,.018);

  // Mundregion

  z+=front*.013*
   gaussian(x,y,0,-.056,.035,.019);

  // Fallabhängige lokale Gesichtsdeformation

  if(a){

   const factor=S.worsening?1.35:1;

   const distance=

    Math.pow((x-a[0])/(a[3]*1.65),2)+

    Math.pow((y-a[1])/(a[4]*1.55),2)+

    Math.pow((z-a[2])/(a[5]*2.1),2);

   const pressure=Math.exp(-distance)*factor;

   x+=nx*.021*pressure;

   y+=ny*.013*pressure;

   z+=Math.max(.15,nz)*.021*pressure;

  }

  faceVertices04.setXYZ(i,x,y,z);

 }

 faceVertices04.needsUpdate=true;

 faceGeometry04.computeVertexNormals();

 faceGeometry04.computeBoundingSphere();

}

// Dezente synthetische Hauttextur

const skinCanvas04=document.createElement("canvas");

skinCanvas04.width=512;

skinCanvas04.height=512;

const skinContext04=skinCanvas04.getContext("2d");

skinContext04.fillStyle="#ffffff";

skinContext04.fillRect(0,0,512,512);

for(let i=0;i<9000;i++){

 skinContext04.fillStyle=
  Math.random()>.5
   ?"rgba(170,135,120,.035)"
   :"rgba(210,175,150,.04)";

 skinContext04.fillRect(
  Math.random()*512,
  Math.random()*512,
  Math.random()*1.5+.5,
  Math.random()*1.5+.5
 );

}

const skinTexture04=new T.CanvasTexture(skinCanvas04);

skinTexture04.colorSpace=T.SRGBColorSpace;

faceMaterial04.map=skinTexture04;

faceMaterial04.needsUpdate=true;

// Haare

const hairMesh04=mesh(

 new T.SphereGeometry(
  1,48,32,0,Math.PI*2,0,1.29
 ),

 scalp04,0,.010,-.008,face04

);

hairMesh04.scale.set(.094,.124,.102);

hairMesh04.rotation.x=-.25;

// Seitliche Haarpartien

for(const side of [-1,1]){

 ball(
  .012,.046,.032,
  scalp04,side*.079,.041,-.018,face04
 );

 ball(
  .014,.026,.014,
  faceMaterial04,side*.09,-.005,-.004,face04
 );

 ball(
  .006,.015,.008,
  material(0xb78270),
  side*.098,-.006,.001,face04
 );

}

// Augen, Lider und Augenbrauen

const naturalEyes04=[];

const brows04=[];

for(const side of [-1,1]){

 const e=group(face04);

 e.position.set(side*.032,.016,.086);

 ball(.016,.008,.0065,sclera04,0,0,0,e);

 const irisGroup=group(e);

 ball(.0059,.006,.0025,iris04,0,0,.006,irisGroup);

 ball(.0029,.003,.0015,pupil04,0,0,.008,irisGroup);

 ball(
  .0014,.0014,.0008,
  flat(0xf2ffff),.0017,.002,.009,irisGroup
 );

 naturalEyes04.push({e,irisGroup});

 const brow=ball(
  .021,.0028,.0035,
  eyebrow04,side*.033,.036,.090,face04
 );

 brow.rotation.z=-side*.12;

 brows04.push(brow);

 ball(
  .007,.0028,.004,
  material(0x9a6657),
  side*.007,-.025,.118,face04
 );

}

// Unterkiefernahe und submentale Weichgewebe

const softNeck04=ball(
 .061,.036,.064,
 faceMaterial04,0,-.097,-.002,face04
);

const neckBase04=softNeck04.scale.clone();

let nextBlink04=performance.now()+2600;

let blinkStart04=-1000;

function appearance04(){

 faceMaterial04.color.set(
  S.worsening?0xca9078:0xd3a284
 );

 const older=profile.age>=60;

 scalp04.color.set(
  older?0x71685f:0x46342b
 );

 eyebrow04.color.set(
  older?0x655d56:0x443229
 );

 softNeck04.scale.copy(neckBase04);

 softNeck04.position.set(0,-.097,-.002);

 if(["submand","subment","perim"].includes(C.id)){

  const k=S.worsening?1.35:1.15;

  softNeck04.scale.multiplyScalar(k);

  softNeck04.position.x=
   C.id==="subment"?0:.015;

 }

 updateFace04();

}



// Mund wird direkt auf der Gesichtsoberfläche gezeichnet.
// Damit kann die Schwellung die Lippen nicht verdecken.

const originalSkin04=skinContext04.getImageData(0,0,512,512);

let previousOpening=-1;

function paintMouth(opening){

 const level=Math.round(opening*15);

 if(level===previousOpening)return;

 previousOpening=level;

 skinContext04.putImageData(originalSkin04,0,0);

 const ctx=skinContext04;

 const x=128;
 const y=365;

 const h=1.5+level*1.35;

 ctx.save();

 ctx.translate(x,y);

 ctx.fillStyle="#743d42";

 ctx.beginPath();
 ctx.ellipse(0,1,24,h,0,0,Math.PI*2);
 ctx.fill();

 ctx.fillStyle="#a65c59";

 ctx.beginPath();
 ctx.moveTo(-25,0);
 ctx.quadraticCurveTo(-12,-6-h,0,-3-h);
 ctx.quadraticCurveTo(12,-6-h,25,0);
 ctx.quadraticCurveTo(0,-h*1.6,-25,0);
 ctx.fill();

 ctx.fillStyle="#b86e68";

 ctx.beginPath();
 ctx.moveTo(-24,1);
 ctx.quadraticCurveTo(0,h*2+8,24,1);
 ctx.quadraticCurveTo(0,h*2,-24,1);
 ctx.fill();

 if(level>5){

  ctx.fillStyle="#e9d9bd";

  ctx.beginPath();

  ctx.ellipse(0,-h*.44,16,
   Math.min(3,h*.25),0,0,Math.PI*2);

  ctx.fill();

 }

 ctx.restore();

 skinTexture04.needsUpdate=true;
}

function configure(appearance){

 C=appearance;
 profile=C;
 S.worsening=false;

 previousOpening=-1;

 appearance04();
 paintMouth(0);
}

let breathing=0;

function update(now,dt,options){

 breathing+=dt*options.respiratoryRate/60*Math.PI*2;

 torso.scale.y=.32+.0045*Math.sin(breathing);

 head.rotation.y=.04*Math.sin(now*.0007);

 head.rotation.x=.017*Math.sin(now*.001);

 head.rotation.z=.011*Math.sin(now*.0008);

 assistant.rotation.y=.49+.025*Math.sin(now*.0009);

 if(now>nextBlink04){

  blinkStart04=now;
  nextBlink04=now+2500+Math.random()*4400;

 }

 const delta=now-blinkStart04;

 const blink=delta>=0&&delta<155
  ?Math.max(.05,Math.abs(delta-77)/77):1;

 for(const item of naturalEyes04){

  item.e.scale.y=blink;

  item.irisGroup.position.x=.0015*Math.sin(now*.0008);

  item.irisGroup.position.y=.0006*Math.sin(now*.0011);

 }

 const opening=options.open
  ?Math.min(1,C.opening/45)
  :options.speaking
   ?.15+.21*Math.abs(Math.sin(now*.014))
   :0;

 paintMouth(opening);

}

return {
 patient,assistant,head,torso,configure,update
};
}
