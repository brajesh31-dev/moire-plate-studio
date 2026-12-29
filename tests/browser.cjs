const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/moire-plate-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const line=async(id,expected)=>{
    const e=l(id).locator('line[data-k="0"]');
    const a=await e.evaluate(node=>({
      coords:["x1","y1","x2","y2"].map(k=>Number(node.getAttribute(k))),
      length:node.getTotalLength(),stroke:getComputedStyle(node).stroke,
      opacity:Number(getComputedStyle(node.parentElement).opacity),
      display:getComputedStyle(node.parentElement).display
    }));
    expected.forEach((v,i)=>assert.ok(Math.abs(a.coords[i]-v)<1e-6));
    assert.ok(a.length>0&&a.stroke!=="none"&&a.opacity>0&&a.opacity<1);
    assert.notEqual(a.display,"none");
    assert.ok(await e.locator("xpath=../..").isVisible());
  };
  await text("applied","15° / 12 / 0");await text("count-a",9);
  await text("count-b",9);await text("visible",18);await text("length","1629.537");
  await line("layer-a",[200,32,200,368]);
  const d=168*Math.tan(Math.PI/12);
  await line("layer-b",[200+d,32,200-d,368]);
  await l("angle").selectOption("90");await l("spacing").selectOption("16");
  await l("offset").selectOption("-6");await text("applied","15° / 12 / 0");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","90° / 16 / -6");await text("count-b",6);
  await text("visible",15);await text("length","1440.000");
  await line("layer-b",[368,179,32,179]);
  await l("show-a").focus();await page.keyboard.press("Space");
  await text("visible",15);await l("apply").click();
  await text("visibility","A hidden / B visible");await text("visible",6);
  await text("length","576.000");assert.equal(await l("layer-a").isVisible(),false);
  await l("show-b").uncheck();await l("apply").click();await text("visible",0);
  await text("length","0.000");assert.equal(await l("layer-b").isVisible(),false);
  await l("undo").click();await text("visible",6);await line("layer-b",[368,179,32,179]);
  await l("reset").click();await text("visible",18);await text("length","1629.537");
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=stagger"]').click();
  await text("applied","45° / 8 / 6");await text("count-b",17);
  await text("visible",26);await text("length","2015.997");
  const q=200+3.5*(6*Math.sqrt(2)-48);
  await line("layer-b",[368,q,q,368]);await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted grating journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
