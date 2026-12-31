"use strict";

// Layer the back wall, folded paper and front reflections separately.
function drawGlass(canvas, notes, motion, elapsed = 0) {
  const ctx=canvas.getContext("2d");
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,540,470);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function gradient(x,y,x2,y2,stops) {
    const g=ctx.createLinearGradient(x,y,x2,y2);
    for(const [at,color] of stops) g.addColorStop(at,color);
    return g;
  }
  function paint(path,fill,stroke,width=1) {
    if(typeof path==="string")path=new Path2D(path);
    if(fill){ctx.fillStyle=fill;ctx.fill(path);}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(path);}
  }
  function oval(x,y,w,h,fill,stroke,width) {
    const p=new Path2D();
    p.ellipse(x,y,w,h,0,0,Math.PI*2);
    paint(p,fill,stroke,width);
  }
  function shade(x,y,w,h,ink) {
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,ink);g.addColorStop(1,"transparent");
    oval(0,0,1,1,g);ctx.restore();
  }
  const body="M128 121 L153 390 C158 452 382 452 387 390 L412 121 C407 67 133 67 128 121Z";
  const front="M128 121 L153 390 C158 452 382 452 387 390 L412 121 C406 183 134 183 128 121Z";
  shade(305,404,217,56,"#44358852");
  shade(270,407,143,41,"#3523618a");
  oval(270,395,116,40,"#6558ac52","#ffffffd9",2);
  paint(body,gradient(128,0,412,0,[
    [0,"#958fbd"],[.03,"#fff9"],[.09,"#aca8ce66"],[.23,"#ffffff40"],[.6,"#d1cbf448"],[.88,"#aba2dc77"],[.98,"#fff9"],[1,"#827ba3"]
  ]),"#857fbb88",1.3);
  oval(270,121,139,41,"#aaa4dc40","#ffffffcc",5);
  oval(270,122,135,38,null,"#6b649273",1.6);
  oval(270,378,112,35,"#8079b338","#fff9",3);
  oval(270,378,107,30,null,"#635b9533",3);
  const colors=["#fff8dd","#e5d6ff","#ffcbb7","#fff2ac","#c1eef0","#fffaf5"];
  function paper(seed,x,y,angle,size,open=0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(size,size);
    const color=colors[seed%colors.length];
    const w=48+open*68, h=20+open*49;
    ctx.shadowColor="#3e264b55";ctx.shadowOffsetY=6;ctx.shadowBlur=10;
    paint(`M${-w} ${-h} L${w} ${-h+2} L${w-2} ${h} L${-w+1} ${h+2}Z`,color,"#70506342");
    ctx.shadowColor="transparent";
    ctx.scale(w/48,h/20);
    paint("M-48 -20L48 -18L46 20L-47 22Z",gradient(-40,0,47,7,[
      [0,"#ffffff35"],[.44,"#ffffff06"],[.51,"#4c27402b"],[.53,"#ffffff6b"],[1,"#ffffff05"]]));
    paint("M-47 18L46 16L46 20L-46 22Z","#6f486125","#fffa",.7);
    ctx.globalAlpha=1-open;
    paint("M-47 -19L47 -18L40 8L-35 12Z","#62406030");
    paint("M-48 -20L48 -18L39 5L-36 9Z",color,"#fff9",.8);
    paint("M-48 -20L48 -18L39 5L-36 9Z",gradient(-2,-20,1,10,[[0,"#fff9"],[.4,"#fff2"],[1,"#875a5b16"]]));
    for(let i=0;i<3;i++){
      const len=12+((seed+i*17)%19);
      paint(`M-28 ${-11+i*6} l${len} -1 m4 0 l${28-i*5} -1`,null,"#5d507a33",1);
    }
    ctx.restore();
  }
  function slot(seed,i) {
    const layer=Math.floor(i/2);
    const side=i%2 ? 1 : -1;
    return {x:270+side*(42+seed%14),y:365-layer*15+(seed%9)-4,
      angle:side*((seed%70)-35)/100,size:.95+seed%15/100};
  }
  const pulling=motion?.kind==="pull";
  const t=clamp(elapsed/1450);
  const adding=motion?.kind==="add";
  const count=adding ? motion.count : 0;
  const stagger=Math.min(145,1400/Math.max(count,1));
  const moving=[];
  ctx.save();
  ctx.clip(new Path2D(body));
  notes.forEach(({seed},i)=>{
    const from=i+(pulling && i>=motion.index?1:0);
    const p=slot(seed,i),old=slot(seed,from);
    const settle=clamp((t-.05)*4);
    if(adding && i>=notes.length-count){
      const f=clamp((elapsed-(i-notes.length+count)*stagger)/800);
      if(f<1){
        if(f>0){
          const fall=Math.min(1,f/.74);
          const bounce=f>.74? Math.sin((f-.74)/.26*Math.PI)*13:0;
          moving.push([seed,mix(270,p.x,fall),mix(-50,p.y,fall*fall)-bounce,
            p.angle+(1-f)*(seed%2?1:-1)*2.8,p.size]);
        }
        return;
      }
    }
    paper(seed,mix(old.x,p.x,settle),mix(old.y,p.y,settle),mix(old.angle,p.angle,settle),p.size);
  });
  ctx.restore();
  if(pulling){
    const p=slot(motion.seed,motion.index);
    const f=clamp(t/.54);
    const lift=f*f*(3-2*f);
    const reach=clamp((t-.54)/.46);
    const unfold=reach*reach*(3-2*reach);
    moving.push([motion.seed,mix(p.x,270,lift)+Math.sin(f*Math.PI)*15,
      mix(p.y,47,lift)+unfold*173,p.angle*(1-lift)-.22*Math.sin(t*7),1+unfold*.55,unfold]);
  }
  if(t<.54||adding)for(const args of moving)paper(...args);
  paint(front,gradient(140,0,400,0,[
    [0,"#655e9033"],[.035,"#ffffffa8"],[.07,"#fff3"],[.1,"#736ca01c"],[.17,"#ffffff4d"],
    [.32,"#ffffff05"],[.67,"#ffffff13"],[.84,"#63589026"],[.94,"#fff5"],[1,"#62579251"]]));
  paint("M136 136 Q144 145 158 149 L180 394 Q169 390 163 383Z","#ffffff65");
  paint("M161 151L165 152L185 390L182 387Z","#fff9");
  paint("M376 151L398 139L373 386L360 397Z","#ffffff56");
  paint("M403 143L380 386M132 130L157 381",null,"#ffffffd6",2);
  paint("M153 383C173 444 371 442 387 383L385 399C351 450 182 447 155 400Z",
    gradient(0,385,0,436,[[0,"#7772a788"],[.4,"#fffe"],[.67,"#b7b2dacc"],[.9,"#fff9"],[1,"#7e7599ab"]]));
  paint("M128 121 C134 183 406 183 412 121",null,"#7b769a70",6);
  paint("M128 119 C134 181 406 181 412 119",null,"#fffffff2",4);
  paint("M143 137Q167 157 237 160M355 151Q401 141 405 124",null,"white",3);
  if(pulling&&t>=.54)for(const args of moving)paper(...args);
  return pulling?t>=1:!adding||elapsed>=800+stagger*(count-1);
}
