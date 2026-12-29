import assert from "node:assert/strict";
import{test}from "node:test";
import{DEFAULT,PRESETS,grating,layout,normalize,createHistory}from "../site/model.mjs";
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" differs from "+b);
// Independent oracle intersects each implicit line directly with each square edge.
function oracle(angle,spacing,offset){
  const r=angle*Math.PI/180,A=Math.cos(r),B=Math.sin(r),out=[];
  for(let k=-15;k<=15;k++){
    const d=k*spacing+offset,points=[];
    function add(x,y){
      if(Math.abs(x)<=48+1e-8&&Math.abs(y)<=48+1e-8&&
        points.every(p=>Math.hypot(p[0]-x,p[1]-y)>1e-8))points.push([x,y]);
    }
    for(const e of [-48,48]){
      if(Math.abs(B)>1e-10)add(e,(d-A*e)/B);
      if(Math.abs(A)>1e-10)add((d-B*e)/A,e);
    }
    if(points.length===2)out.push({k,points,
      length:Math.hypot(points[0][0]-points[1][0],points[0][1]-points[1][1])});
  }
  return out;
}
test("all bounded geometry and visibility states",()=>{
  for(const angle of [0,15,30,45,60,75,90]){
    for(const spacing of [8,12,16])for(const offset of [-6,0,6]){
      const lines=grating(angle,spacing,offset),exp=oracle(angle,spacing,offset);
      assert.equal(lines.length,exp.length);
      lines.forEach((l,i)=>{
        assert.equal(l.k,exp[i].k);close(l.length,exp[i].length);
        for(const p of [l.a,l.b])assert.ok(exp[i].points.some(q=>
          Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8));
      });
      for(const a of [false,true])for(const b of [false,true]){
        const m=layout({angle,spacing,offset,a,b});
        assert.equal(m.visible,(a?9:0)+(b?exp.length:0));
        close(m.length,(a?864:0)+(b?exp.reduce((n,l)=>n+l.length,0):0));
      }
    }
  }
});
test("bounded normalization and history",()=>{
  assert.deepEqual(normalize({angle:89,spacing:11,offset:5,a:false,b:true}),
    {angle:90,spacing:12,offset:6,a:false,b:true});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);assert.equal(h.apply(PRESETS.stagger),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  h.apply(PRESETS.orthogonal);h.reset();assert.equal(h.canUndo,false);
});
