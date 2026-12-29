import{PRESETS,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(Object.hasOwn(PRESETS,query)?PRESETS[query]:DEFAULT);
const angle=$("angle"),spacing=$("spacing"),offset=$("offset");
const a=$("show-a"),b=$("show-b"),ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function draft(){return normalize({angle:angle.value,spacing:spacing.value,offset:offset.value,
  a:a.checked,b:b.checked});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
const coord=v=>200+3.5*v;
function paint(){
  const m=layout(history.current);
  for(const [id,lines,show] of [["layer-a",m.a,m.state.a],["layer-b",m.b,m.state.b]]){
    const target=$(id);target.replaceChildren();
    target.style.display=show?"":"none";
    for(const line of lines)target.append(node("line",{x1:coord(line.a[0]),
      y1:coord(line.a[1]),x2:coord(line.b[0]),y2:coord(line.b[1]),"data-k":line.k}));
  }
  $("applied").textContent=m.state.angle+"° / "+m.state.spacing+" / "+m.state.offset;
  $("count-a").textContent=String(m.a.length);
  $("count-b").textContent=String(m.b.length);
  $("visible").textContent=String(m.visible);
  $("length").textContent=m.length.toFixed(3);
  $("visibility").textContent=(m.state.a?"A visible":"A hidden")+" / "+
    (m.state.b?"B visible":"B hidden");
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;angle.value=String(s.angle);spacing.value=String(s.spacing);
  offset.value=String(s.offset);a.checked=s.a;b.checked=s.b;reportDraft();paint();
}
for(const e of [angle,spacing,offset,a,b])e.addEventListener("input",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
