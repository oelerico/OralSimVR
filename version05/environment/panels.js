export function createPanelTools(env){
const {T,scene,mesh}=env;
// 11. CANVAS-OBERFLÄCHEN
// ======================================================

function panel(width,height,meters,parent=scene){

 const c=document.createElement("canvas");

 c.width=width;
 c.height=height;

 const texture=new T.CanvasTexture(c);

 texture.colorSpace=T.SRGBColorSpace;

 texture.generateMipmaps=false;

 texture.minFilter=T.LinearFilter;

 const plane=mesh(
  new T.PlaneGeometry(
   meters,meters*height/width
  ),
  new T.MeshBasicMaterial({
   map:texture,
   toneMapped:false
  }),
  0,0,0,parent
 );

 return{
  c,
  ctx:c.getContext("2d"),
  texture,
  plane,
  buttons:[]
 };

}

function text(c,t,x,y,size,color,weight=400){

 c.font=weight+" "+size+"px Arial";

 c.fillStyle=color;

 c.fillText(String(t),x,y);

}

function wrap(c,t,x,y,maxWidth,size,color){

 c.font="400 "+size+"px Arial";

 c.fillStyle=color;

 let line="";

 for(const word of String(t).split(" ")){

  const next=line?line+" "+word:word;

  if(c.measureText(next).width>maxWidth&&line){

   c.fillText(line,x,y);

   y+=size*1.4;

   line=word;

  }else{

   line=next;

  }

 }

 if(line)c.fillText(line,x,y);

 return y+size*1.4;

}

// ======================================================

return {panel,text,wrap};
}
