export function buildRoom(T,scene){
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// 3. MATERIALIEN UND GEOMETRIEFUNKTIONEN
// ======================================================

function material(color,roughness=.75,metalness=0){

 return new T.MeshStandardMaterial({
  color,roughness,metalness
 });

}

function flat(color){

 return new T.MeshBasicMaterial({
  color,toneMapped:false
 });

}

const white=material(0xe4eaeb);
const wall=material(0xd0dbde);
const dark=material(0x203b48);
const teal=material(0x17656c);
const steel=material(0x92a3aa,.32,.52);
const charcoal=material(0x43565d);
const soft=material(0x216d73,.88);
const skin=material(0xd5a281,.9);
const staffSkin=material(0xd3a17f,.9);
const hair=material(0x46352a,.95);
const shirt=material(0x567583,.9);
const jeans=material(0x364957);
const scrubs=material(0x397c83);
const rubber=material(0x24343a);
const lampWhite=flat(0xf1f8f6);

function group(parent=scene){

 const g=new T.Group();

 parent.add(g);

 return g;

}

function mesh(geo,mat,x,y,z,parent=scene){

 const m=new T.Mesh(geo,mat);

 m.position.set(x,y,z);

 parent.add(m);

 return m;

}

function box(w,h,d,m,x,y,z,p=scene){

 return mesh(
  new T.BoxGeometry(w,h,d),
  m,x,y,z,p
 );

}

function ball(xr,yr,zr,m,x,y,z,p=scene){

 const a=mesh(
  new T.SphereGeometry(1,24,16),
  m,x,y,z,p
 );

 a.scale.set(xr,yr,zr);

 return a;

}

function cyl(r1,r2,h,m,x,y,z,p=scene){

 return mesh(
  new T.CylinderGeometry(r1,r2,h,24),
  m,x,y,z,p
 );

}

function rod(a,b,r,m,p=scene){

 const start=V(...a);
 const end=V(...b);

 const axis=end.clone().sub(start);

 const mid=start.clone().lerp(end,.5);

 const o=cyl(
  r,r,axis.length(),m,
  mid.x,mid.y,mid.z,p
 );

 o.quaternion.setFromUnitVectors(
  V(0,1,0),axis.normalize()
 );

 return o;

}

function rounded(w,h,d,r,m,x,y,z,p=scene){

 const s=new T.Shape();

 const a=-w/2,b=-h/2;

 s.moveTo(a+r,b);

 s.lineTo(a+w-r,b);

 s.quadraticCurveTo(a+w,b,a+w,b+r);

 s.lineTo(a+w,b+h-r);

 s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);

 s.lineTo(a+r,b+h);

 s.quadraticCurveTo(a,b+h,a,b+h-r);

 s.lineTo(a,b+r);

 s.quadraticCurveTo(a,b,a+r,b);

 const geo=new T.ExtrudeGeometry(s,{
  depth:d,
  bevelEnabled:true,
  bevelSegments:3,
  bevelSize:Math.min(.008,r*.18),
  bevelThickness:.005,
  curveSegments:6
 });

 geo.translate(0,0,-d/2);

 return mesh(geo,m,x,y,z,p);

}

// ======================================================
// 4. BELEUCHTUNG
// ======================================================

scene.add(
 new T.HemisphereLight(
  0xfff9ec,0x7d939e,1.1
 )
);

const keyLight=new T.DirectionalLight(
 0xfff6ec,1.55
);

keyLight.position.set(-4,6,2);

scene.add(keyLight);

const fillLight=new T.DirectionalLight(
 0xe3f2ff,.45
);

fillLight.position.set(3,2,-2);

scene.add(fillLight);

// ======================================================
// 5. FUSSBODEN UND KONTAKTSCHATTEN
// ======================================================

function createFloorTexture(){

 const c=document.createElement("canvas");

 c.width=c.height=512;

 const x=c.getContext("2d");

 x.fillStyle="#a8b7bc";

 x.fillRect(0,0,512,512);

 let seed=12;

 function random(){

  seed=(seed*16807)%2147483647;

  return seed/2147483647;

 }

 for(let i=0;i<19000;i++){

  x.fillStyle=random()>.5
   ?"rgba(255,255,255,.08)"
   :"rgba(41,64,71,.045)";

  x.fillRect(
   random()*512,
   random()*512,
   random()*2+.5,
   random()*2+.5
  );

 }

 x.strokeStyle="rgba(48,73,81,.20)";

 x.lineWidth=2;

 x.strokeRect(0,0,512,512);

 const tex=new T.CanvasTexture(c);

 tex.colorSpace=T.SRGBColorSpace;

 tex.wrapS=tex.wrapT=T.RepeatWrapping;

 tex.repeat.set(5,5);

 tex.anisotropy=4;

 return tex;

}

const floor=mesh(
 new T.PlaneGeometry(8,8),
 new T.MeshStandardMaterial({
  map:createFloorTexture(),
  roughness:.9
 }),
 0,0,-1
);

floor.rotation.x=-Math.PI/2;

function shadow(x,z,w,d,opacity=.32){

 const c=document.createElement("canvas");

 c.width=c.height=128;

 const q=c.getContext("2d");

 const g=q.createRadialGradient(
  64,64,0,64,64,64
 );

 g.addColorStop(0,`rgba(12,28,35,${opacity})`);

 g.addColorStop(.48,`rgba(12,28,35,${opacity*.65})`);

 g.addColorStop(1,"rgba(12,28,35,0)");

 q.fillStyle=g;

 q.fillRect(0,0,128,128);

 const s=mesh(
  new T.PlaneGeometry(w,d),
  new T.MeshBasicMaterial({
   map:new T.CanvasTexture(c),
   transparent:true,
   depthWrite:false
  }),
  x,.003,z
 );

 s.rotation.x=-Math.PI/2;

}

shadow(0,-1.7,1.75,2.6,.49);
shadow(-1.4,-2.05,1,.65,.36);
shadow(1.3,-1.8,.9,.85,.28);
shadow(0,-4.3,7.8,1.1,.24);

// ======================================================
// 6. BEHANDLUNGSRAUM
// ======================================================

box(8,.08,8,white,0,3.17,-1);

box(8,3.2,.10,wall,0,1.6,-5);

box(8,3.2,.10,wall,0,1.6,3);

box(.10,3.2,8,wall,-4,1.6,-1);

box(.10,3.2,8,wall,4,1.6,-1);

box(7.8,1.50,.035,teal,0,1.78,-4.93);

box(7.9,.12,.04,charcoal,0,.06,-4.92);

for(const x of [-2.4,0,2.4]){

 for(const z of [-3.6,-1.25,1.1]){

  box(1.8,.045,.72,steel,x,3.09,z);

  box(1.72,.018,.63,lampWhite,x,3.06,z);

 }

}

for(let i=0;i<9;i++){

 const x=-3.2+i*.8;

 box(.785,.84,.55,white,x,.43,-4.56);

 for(let j=0;j<3;j++){

  box(
   .754,.249,.035,
   white,x,.18+j*.265,-4.266
  );

  box(
   .27,.02,.026,
   steel,x,.265+j*.265,-4.238
  );

 }

 if(i<3||i>5){

  box(.78,.7,.36,white,x,2,-4.70);

  box(.021,.25,.023,steel,x+.29,1.97,-4.50);

 }

}

box(7.25,.063,.71,charcoal,0,.88,-4.53);

box(7.25,.019,.72,steel,0,.923,-4.53);

// Waschbecken

ball(.36,.055,.20,white,-2.1,.95,-4.51);

ball(.295,.018,.15,steel,-2.1,.985,-4.51);

rod(
 [-2.1,.95,-4.73],
 [-2.1,1.23,-4.73],
 .018,steel
);

rod(
 [-2.1,1.23,-4.73],
 [-2.1,1.23,-4.48],
 .018,steel
);

rod(
 [-2.1,1.23,-4.48],
 [-2.1,1.17,-4.48],
 .018,steel
);

for(let i=0;i<2;i++){

 rounded(
  .16,.28,.11,.025,
  white,-2.72+i*.23,1.32,-4.80
 );

 box(
  .1,.05,.012,
  teal,-2.72+i*.23,1.32,-4.734
 );

}

// Fenster mit abendlicher Lichtstimmung

for(let i=0;i<3;i++){

 const z=-3.3+i*1.85;

 box(.045,1.85,1.63,dark,-3.92,1.82,z);

 box(
  .058,1.72,1.50,
  flat(0x63839a),-3.87,1.82,z
 );

 box(.06,1.72,.035,white,-3.82,1.82,z);

 box(.06,.035,1.5,white,-3.82,2.05,z);

 box(.32,.06,1.78,white,-3.78,.89,z);

}

// Tür

rounded(
 1.15,2.28,.06,.02,
 charcoal,3.88,1.14,-1
).rotation.y=-Math.PI/2;

rounded(
 1.05,2.2,.055,.015,
 white,3.83,1.1,-1
).rotation.y=-Math.PI/2;

box(.06,.035,.16,steel,3.77,1.01,-.65);

// Abfallbehälter

cyl(.18,.15,.42,charcoal,-2.8,.21,-2.9);

cyl(.19,.19,.04,white,-2.8,.44,-2.9);

shadow(-2.8,-2.9,.75,.75,.3);

// ======================================================
// 7. BEHANDLUNGSEINHEIT
// ======================================================

const chair=group();

chair.position.z=-1.78;

cyl(.40,.48,.1,steel,0,.05,0,chair);

cyl(.21,.27,.38,white,0,.29,0,chair);

cyl(.18,.18,.18,steel,0,.53,0,chair);

const seat=rounded(
 .64,.64,.13,.105,
 soft,0,.63,.08,chair
);

seat.rotation.x=-Math.PI/2;

const rest=rounded(
 .56,.83,.11,.1,
 soft,0,1.05,-.22,chair
);

rest.rotation.x=-.23;

rounded(
 .32,.24,.10,.075,
 soft,0,1.49,-.34,chair
);

const legrest=rounded(
 .52,.62,.10,.08,
 soft,0,.43,.53,chair
);

legrest.rotation.x=-.87;

for(const s of [-1,1]){

 rod(
  [s*.33,.61,.04],
  [s*.33,.83,.04],
  .022,steel,chair
 );

 const a=rounded(
  .091,.43,.04,.036,
  dark,s*.33,.83,.09,chair
 );

 a.rotation.x=-Math.PI/2;

}

// Speibecken

cyl(.16,.14,.55,white,-.52,.55,-1.83);

ball(.20,.075,.18,white,-.52,.86,-1.83);

ball(.157,.025,.14,steel,-.52,.90,-1.83);

// Instrumententräger

cyl(.025,.025,.95,steel,1.25,.5,-1.83);

box(.70,.06,.43,white,1.25,1,-1.83);

box(.62,.022,.35,steel,1.25,1.045,-1.83);

cyl(.25,.27,.05,charcoal,1.25,.035,-1.83);

// Leuchte

rod(
 [.73,.3,-1.98],
 [.73,2.40,-1.98],
 .035,white
);

rod(
 [.73,2.40,-1.98],
 [.73,2.40,-1.32],
 .037,steel
);

rod(
 [.73,2.40,-1.32],
 [.14,2.40,-1.32],
 .04,white
);

const lamp=group();

lamp.position.set(.14,2.25,-1.32);

lamp.rotation.x=-.20;

cyl(.25,.27,.095,white,0,0,0,lamp);

cyl(.235,.235,.018,charcoal,0,-.053,0,lamp);

for(let i=0;i<7;i++){

 const a=i*Math.PI*2/7;

 cyl(
  .043,.048,.018,
  lampWhite,
  Math.cos(a)*.15,
  -.069,
  Math.sin(a)*.15,
  lamp
 );

}

cyl(.055,.055,.02,lampWhite,0,-.07,0,lamp);

// ======================================================

return {
 T,scene,V,group,mesh,ball,box,rod,cyl,rounded,
 material,flat,white,wall,dark,teal,steel,charcoal,
 soft,skin,staffSkin,hair,shirt,jeans,scrubs,
 rubber,lampWhite,chair
};
}
