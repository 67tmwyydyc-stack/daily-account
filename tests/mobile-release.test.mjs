import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
function read(file) {
  return fs.readFileSync(path.join(root,file),"utf8");
}

function moduleData(file) {
  const {outputText} = ts.transpileModule(read(file),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  });
  const exports = {};
  new Function("exports",outputText)(exports);
  return exports;
}

function shape(value, key) {
  if (typeof value==="string") {
    assert.ok(value.trim().length>0 && !value.includes("\uFFFD"), key);
    return "text";
  }
  if (Array.isArray(value)) return value.map(item=>shape(item,key));
  if (value && typeof value==="object") {
    return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,shape(v,key+"."+k)]));
  }
  return typeof value;
}

test("translation catalogs have Chinese, English and Malay key parity",()=>{
  const files = fs.readdirSync(path.join(root,"lib"),{recursive:true})
    .filter(file=>file.endsWith("translations.ts"));
  assert.ok(files.length>0);
  for (const file of files) {
    for (const [name,catalog] of Object.entries(moduleData(path.join("lib",file)))) {
      for (const language of ["zh","en","ms"]) assert.ok(catalog[language],name+" "+language);
      for (const language of ["zh","ms"]) {
        assert.deepEqual(shape(catalog[language],name),shape(catalog.en,name),name+" "+language);
      }
    }
  }
});

test("PWA icon metadata agrees with the shipped PNG dimensions",()=>{
  const manifest = moduleData("app/manifest.ts").default();
  assert.equal(manifest.start_url,"/dashboard");
  assert.equal(manifest.scope,"/");
  for (const n of [192,512]) {
    const icon = manifest.icons.find(item=>item.sizes===n+"x"+n);
    assert.equal(icon?.type,"image/png");
    const data = fs.readFileSync(path.join(root,"public",icon.src));
    assert.equal(data.readUInt32BE(16),n);
    assert.equal(data.readUInt32BE(20),n);
  }
});

test("service worker ignores private payload fields and never follows supplied links",async()=>{
  const listeners = {}, shown = [], opened = [];
  const self = {location:{origin:"https://example.invalid"},
    addEventListener:(type,fn)=>{listeners[type]=fn;},
    registration:{showNotification:(title,opts)=>shown.push({title,opts})},
    clients:{matchAll:async()=>[],openWindow:async url=>opened.push(url)}};
  new Function("self",read("public/sw.js"))(self);
  assert.equal(listeners.fetch,undefined);
  const dispatch = async(type,event)=>{
    let work;
    listeners[type]({...event,waitUntil:promise=>{work=promise;}});
    await work;
  };
  const push = payload=>dispatch("push",{data:{json:()=>payload}});
  await push({version:2,type:"daily-account-reminder"});
  assert.equal(shown.length,0);
  for (const language of ["zh","en","ms"]) {
    await push({version:1,type:"daily-account-reminder",language,body:"private-data",
      href:"https://external.invalid/",amount:123456});
  }
  assert.equal(new Set(shown.map(n=>n.opts.body)).size,3);
  assert.doesNotMatch(JSON.stringify(shown),/private-data|external|123456/);
  await dispatch("notificationclick",{notification:{close(){},data:{url:"https://external.invalid/"}}});
  assert.deepEqual(opened,["https://example.invalid/notifications"]);
});

test("web adapter does not advertise native purchases, biometrics, push or secure storage",async()=>{
  const {webAppAdapter:adapter} = moduleData("lib/mobile/native-adapter.ts");
  assert.deepEqual(await adapter.getCapabilities(),{platform:"web",nativePush:false,
    nativePurchases:false,biometricUnlock:false,secureStorage:false});
  assert.equal(await adapter.requestPushPermission(),false);
  assert.equal(await adapter.getPushToken(),null);
});
