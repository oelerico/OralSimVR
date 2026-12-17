export function createInput(context){

const {
 T,renderer,rig,camera,V,clamp,tabletUI,
 avatar,monitor,$
}=context;

const tab=tabletUI.tab;
const tablet=tabletUI.tablet;

let active=false;
let yaw=0;
let pitch=-.1;
let tabletHeld=false;
let tabletHand=null;
let hover=-1;
let sim=null;
let nav=null;
let lastResult=null;

function refresh(){context.refresh();}
function downloadResult(){context.downloadResult();}
function drawTablet(){tabletUI.setHover(hover);}

function resetView(){
 rig.position.set(0,0,0);
 camera.position.set(0,1.59,.32);
 yaw=0;
 pitch=-.1;
 camera.rotation.set(pitch,yaw,0);
}

function resetTablet(){
 tabletHeld=false;
 tabletHand=null;
 tabletUI.reset();
}
// 20. RAYCASTING
// ======================================================

const ray=new T.Raycaster();

function hitTablet(){

 tablet.updateMatrixWorld(true);

 const h=ray.intersectObject(
  tab.plane,false
 )[0];

 if(!h){

  if(sim&&!sim.s.finished){

   const nearest=ray.intersectObjects(
    [avatar.patient,avatar.assistant,monitor.plane],true
   )[0];

   if(nearest){

    let object=nearest.object;

    while(object){

     if(object===avatar.patient){
      return {index:100,distance:nearest.distance};
     }

     if(object===avatar.assistant){
      return {index:101,distance:nearest.distance};
     }

     if(object===monitor.plane){
      return {index:102,distance:nearest.distance};
     }

     object=object.parent;

    }

   }

  }

  return null;
 }

 const x=h.uv.x*960;

 const y=(1-h.uv.y)*1280;

 const index=tab.buttons.findIndex(b=>
  x>=b.x&&x<=b.x+b.w&&
  y>=b.y&&y<=b.y+b.h
 );

 return{
  index,
  distance:h.distance,
  point:h.point
 };

}

function updateHover(index){

 tabletUI.setHover(index);

}

function activate(){

 if(!active)return;

 const h=hitTablet();

 if(!h||h.index<0)return;

 if(h.index===100){nav.conversation();return;}
 if(h.index===101){nav.assistant();return;}
 if(h.index===102){
  sim.monitor();
  refresh();
  nav.documents();
  return;
 }
 const button=tab.buttons[h.index];

 if(button)button.fn();

}

// ======================================================
// 21. META QUEST CONTROLLER
// ======================================================

const hands=[];

const rotationMatrix=new T.Matrix4();

function aim(controller){

 rotationMatrix.extractRotation(
  controller.matrixWorld
 );

 ray.ray.origin.setFromMatrixPosition(
  controller.matrixWorld
 );

 ray.ray.direction
  .set(0,0,-1)
  .applyMatrix4(rotationMatrix)
  .normalize();

}

for(let i=0;i<2;i++){

 const controller=renderer.xr.getController(i);

 const grip=renderer.xr.getControllerGrip(i);

 rig.add(controller);

 rig.add(grip);

 const line=new T.Line(
  new T.BufferGeometry().setFromPoints([
   V(),V(0,0,-1)
  ]),
  new T.LineBasicMaterial({
   color:0x19bba9,
   transparent:true,
   opacity:.85
  })
 );

 line.visible=false;

 controller.add(line);

 const dot = new T.Mesh(
  new T.SphereGeometry(0.006, 16, 12),
  new T.MeshBasicMaterial({
    color: 0x24dfc1,
    toneMapped: false
  })
);

dot.position.set(0, 0, -1);

controller.add(dot);

 dot.visible=false;

 const hand={

  controller,
  grip,
  line,
  dot,
  side:"unknown",
  connected:false

 };

 controller.addEventListener("connected",e=>{

  hand.side=e.data.handedness||"unknown";

  hand.connected=true;

 });

 controller.addEventListener("disconnected",()=>{

  hand.connected=false;

  hand.line.visible=false;

  hand.dot.visible=false;

  if(tabletHand===hand){

   resetTablet();

  }

 });

 controller.addEventListener("select",()=>{

  if(hand.side==="left"){resetTablet();return;}

  aim(controller);

  activate();

 });

 controller.addEventListener("squeezestart",()=>{

  if(hand.side!=="left"||!active)return;

  if(tabletHeld){

   tabletHeld=false;

   tabletHand=null;

  }else{

   tabletHeld=true;

   tabletHand=hand;

  }

 });

 hands.push(hand);

}

const gripPosition=V();

const gripRotation=new T.Quaternion();

const tabletOffset=V();

const tabletRotation=new T.Quaternion();

const tabletTilt=new T.Quaternion().setFromEuler(
 new T.Euler(-.45,.15,0,"YXZ")
);

function followTablet(){

 if(!tabletHeld||!tabletHand)return;

 const g=tabletHand.grip;

 g.getWorldPosition(gripPosition);

 g.getWorldQuaternion(gripRotation);

 tabletOffset
  .set(.115,.13,-.095)
  .applyQuaternion(gripRotation);

 tablet.position
  .copy(gripPosition)
  .add(tabletOffset);

 tabletRotation
  .copy(gripRotation)
  .multiply(tabletTilt);

 tablet.quaternion.copy(tabletRotation);

}

// ======================================================
// 22. DESKTOPSTEUERUNG
// ======================================================

const canvas=$("scene");

const keys={};

const ndc=new T.Vector2();

let drag=null;

function screenRay(e){

 const r=canvas.getBoundingClientRect();

 ndc.set(
  (e.clientX-r.left)/r.width*2-1,
  -(e.clientY-r.top)/r.height*2+1
 );

 camera.updateMatrixWorld(true);

 ray.setFromCamera(ndc,camera);

}

canvas.addEventListener("pointerdown",e=>{

 if(!active||renderer.xr.isPresenting)return;

 drag={

  x:e.clientX,
  y:e.clientY,
  yaw,
  pitch,
  moving:false,
  tablet:e.shiftKey,
  start:tablet.position.clone()

 };

 canvas.setPointerCapture(e.pointerId);

});

canvas.addEventListener("pointermove",e=>{

 if(!active||renderer.xr.isPresenting)return;

 if(drag){

  const dx=e.clientX-drag.x;

  const dy=e.clientY-drag.y;

  if(Math.abs(dx)+Math.abs(dy)>5){

   drag.moving=true;

  }

  if(drag.moving){

   if(drag.tablet){

    tablet.position.set(

     drag.start.x+dx*.0012,

     clamp(
      drag.start.y-dy*.0012,.45,2.1
     ),

     drag.start.z

    );

   }else{

    yaw=drag.yaw-dx*.0035;

    pitch=clamp(
     drag.pitch-dy*.0035,-1.24,1.12
    );

    camera.rotation.set(pitch,yaw,0);

   }

  }

 }

 screenRay(e);

 updateHover(hitTablet()?.index??-1);

});

canvas.addEventListener("pointerup",e=>{

 if(drag&&!drag.moving&&!drag.tablet){

  screenRay(e);

  activate();

 }

 drag=null;

});

canvas.addEventListener("pointercancel",()=>{

 drag=null;

});

window.addEventListener("keydown",e=>{

 keys[e.code]=true;

 if(renderer.xr.isPresenting)return;

 if(e.code==="KeyR")resetView();

 if(e.code==="KeyT")resetTablet();

 if(e.code==="KeyE"&&lastResult){

  downloadResult();

 }

});

window.addEventListener("keyup",e=>{

 keys[e.code]=false;

});

window.addEventListener("blur",()=>{

 for(const k in keys)keys[k]=false;

 drag=null;

});

// ======================================================


const movement=V();
const up=V(0,1,0);

function update(dt){

 if(!active)return;

 if(renderer.xr.isPresenting){

  followTablet();

  tablet.updateMatrixWorld(true);

  let hovered=-1;

  for(const hand of hands){

   if(!hand.connected)continue;

   const left=hand.side==="left";

   hand.line.visible=!left;

   if(left){
    hand.dot.visible=false;
    continue;
   }

   aim(hand.controller);

   const hit=hitTablet();

   if(hit){
    hand.line.scale.z=hit.distance;
    hand.dot.visible=true;
    hand.dot.position.z=-hit.distance+.003;
    hovered=hit.index;
   }else{
    hand.line.scale.z=1.7;
    hand.dot.visible=false;
   }

  }

  updateHover(hovered);

 }else{

  movement.set(
   Number(!!keys.KeyD)-Number(!!keys.KeyA),
   0,
   Number(!!keys.KeyS)-Number(!!keys.KeyW)
  );

  movement.normalize();

  movement.applyAxisAngle(up,yaw);

  rig.position.addScaledVector(movement,dt*1.15);

  rig.position.x=clamp(rig.position.x,-3.3,3.3);

  rig.position.z=clamp(rig.position.z,-4.1,2.2);

 }

}

return {
 update,resetView,resetTablet,

 bind(newSim,newNav){

  sim=newSim;
  nav=newNav;
  active=true;
  lastResult=null;

 },

 stop(){

  active=false;
  resetTablet();

 },

 result(data){
  lastResult=data;
 }

};

}
