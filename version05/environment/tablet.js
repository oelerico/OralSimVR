export function createTablet(env,tools){

 const {group,rounded,ball,rubber,charcoal,dark}=env;
 const {panel,text,wrap}=tools;

 const tablet=group();

 rounded(.388,.509,.022,.026,rubber,0,0,0,tablet);

 rounded(.378,.499,.008,.021,charcoal,0,0,.014,tablet);

 const tab=panel(960,1280,.36,tablet);

 tab.plane.position.z=.024;

 ball(.004,.004,.002,dark,0,.247,.02,tablet);

 let hover=-1;

 let current=null;

 let page=0;

 const capacity=7;

 function reset(){
  tablet.position.set(-.39,1.235,-.51);
  tablet.rotation.set(-.25,.47,0,"YXZ");
 }

 function render(){

  if(!current)return;

  const x=tab.ctx;

  const model=current;

  x.fillStyle="#f7fafb";

  x.fillRect(0,0,960,1280);

  x.fillStyle="#096b72";

  x.fillRect(0,0,960,104);

  text(x,model.location,34,66,30,"white",700);

  text(x,model.clock,785,66,29,"#d4f8ef",600);

  x.font="700 43px Arial";
  x.fillStyle="#14313d";
  x.fillText(model.title,38,178,883);

  x.font="400 26px Arial";
  x.fillStyle="#627b85";
  x.fillText(model.subtitle||"",40,228,875);

  tab.buttons=[];

  function button(label,y,fn,opts={}){

   const left=opts.left??37;
   const width=opts.width??886;
   const height=opts.height??99;

   const index=tab.buttons.length;

   x.fillStyle=hover===index
    ?"#b7dedc":opts.primary?"#096b72":"#e2edef";

   x.beginPath();

   if(x.roundRect){

    x.roundRect(left,y,width,height,15);

   }else{

    x.rect(left,y,width,height);

   }

   x.fill();

   x.fillStyle=opts.primary&&hover!==index
    ?"white":"#133a47";

   x.font="600 30px Arial";

   x.fillText(
    label,left+23,y+height/2+10,width-46
   );

   tab.buttons.push({
    x:left,y,w:width,h:height,fn
   });

  }

  const count=Math.max(
   1,Math.ceil(model.items.length/capacity)
  );

  page=Math.max(0,Math.min(page,count-1));

  if(model.body){

   let y=310;

   const bodyLines=String(model.body).split("\n");

   const size=model.body.length>430?25:
    model.body.length>250?29:34;

   for(const line of bodyLines){

    y=wrap(x,line,42,y,865,size,"#183845")+9;

   }

  }else{

   model.items.slice(page*capacity,(page+1)*capacity)
    .forEach((item,i)=>{

     button(item.label,270+i*111,item.fn,{
      primary:!!item.primary
     });

    });

  }

  if(count>1&&!model.body){

   if(page>0){

    button("‹ Zurück",1050,()=>{
     page--;
     hover=-1;
     render();
    },{left:37,width:286,height:77});

   }

   text(
    x,(page+1)+" / "+count,
    416,1101,27,"#526d78",600
   );

   if(page<count-1){

    button("Weiter ›",1050,()=>{
     page++;
     hover=-1;
     render();
    },{left:636,width:286,height:77});

   }

  }

  if(model.back){

   button("Zurück",1147,model.back,{
    left:37,width:420,height:76
   });

   button("Übersicht",1147,model.home,{
    left:497,width:425,height:76
   });

  }else{

   text(x,"Fiktiver Lehrfall · Version 0.5",
    40,1196,25,"#617a84");

  }

  tab.texture.needsUpdate=true;

 }

 function show(model){

  current=model;

  page=0;
  hover=-1;

  render();

 }

 function setHover(index){

  if(index===hover)return;

  hover=index;

  render();

 }

 reset();

 return {
  tablet,tab,reset,render,show,setHover
 };
}
