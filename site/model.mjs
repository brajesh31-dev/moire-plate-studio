export const PRESETS=Object.freeze({
  parallel:Object.freeze({angle:0,spacing:12,offset:0,a:true,b:true}),
  oblique:Object.freeze({angle:15,spacing:12,offset:0,a:true,b:true}),
  stagger:Object.freeze({angle:45,spacing:8,offset:6,a:true,b:true}),
  orthogonal:Object.freeze({angle:90,spacing:16,offset:-6,a:true,b:true})
});
export const DEFAULT=PRESETS.oblique;
const EPS=1e-9;
function closest(value,choices,fallback){
  const n=Number(value);
  return Number.isFinite(n)?choices.reduce((a,b)=>Math.abs(n-b)<Math.abs(n-a)?b:a):fallback;
}
export function normalize(s){
  return {angle:closest(s.angle,[0,15,30,45,60,75,90],15),
    spacing:closest(s.spacing,[8,12,16],12),offset:closest(s.offset,[-6,0,6],0),
    a:s.a!==false,b:s.b!==false};
}
// Angle is the direction of the normal, not the line direction.
export function grating(angle,spacing,offset){
  const rad=angle*Math.PI/180,n=[Math.cos(rad),Math.sin(rad)],v=[-n[1],n[0]];
  const lines=[];
  for(let k=-12;k<=12;k++){
    const d=k*spacing+offset,p=n.map(x=>x*d);
    let lo=-Infinity,hi=Infinity,valid=true;
    for(let i=0;i<2;i++){
      if(Math.abs(v[i])<EPS){if(Math.abs(p[i])>48+EPS)valid=false;continue;}
      const a=(-48-p[i])/v[i],b=(48-p[i])/v[i];
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(valid&&hi-lo>EPS){
      const a=p.map((x,i)=>x+lo*v[i]),b=p.map((x,i)=>x+hi*v[i]);
      lines.push({k,d,a,b,length:hi-lo});
    }
  }
  return lines;
}
export function layout(state){
  const s=normalize(state),a=grating(0,12,0),b=grating(s.angle,s.spacing,s.offset);
  return {state:s,a,b,visible:(s.a?a.length:0)+(s.b?b.length:0),
    length:(s.a?a.reduce((n,l)=>n+l.length,0):0)+(s.b?b.reduce((n,l)=>n+l.length,0):0)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
