import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { setImmediate as flush } from "node:timers/promises";

// Exercise the real event handlers with manual renders and controlled promises.
// No DOM layout, React scheduler or network is involved.
function panel(file, dependencies, browser = {}) {
  const slots = [];
  let index, effect, previous, cleanup;
  const hooks = {
    useState(initial) {
      const i = index++;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], next => { slots[i] = typeof next === "function" ? next(slots[i]) : next; }];
    },
    useRef(initial) { return slots[index++] ??= { current: initial }; },
    useEffect(callback, deps) {
      if (!previous || deps.some((value, i) => value !== previous[i])) {
        previous = deps;
        effect = callback;
      }
    },
  };
  const jsx = (type, props) => ({ type, props });
  const imports = {react:hooks, "react/jsx-runtime":{jsx, jsxs:jsx, Fragment:"fragment"}, ...dependencies};
  const source = fs.readFileSync(new URL("../components/" + file, import.meta.url), "utf8");
  const result = ts.transpileModule(source, {fileName:file, compilerOptions:{
    module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX
  }});
  const mod = {};
  new Function("exports","require","window","document","navigator",result.outputText)(
    mod, id => {
      assert.ok(Object.hasOwn(imports, id), id);
      return imports[id];
    }, browser.window, browser.document, browser.navigator
  );
  return {
    render(props) {
      index = 0;
      let tree = mod.default(props);
      if (typeof tree?.type === "function") tree = tree.type(tree.props);
      if (effect) { cleanup?.(); cleanup = effect(); effect = undefined; }
      const nodes = [];
      function walk(node) {
        if (Array.isArray(node)) node.forEach(walk);
        else if (node?.props) { nodes.push(node); walk(node.props.children); }
      }
      walk(tree);
      return nodes;
    },
    dispose() { cleanup?.(); },
  };
}

test("hidden, offline and superseded notification loads cannot repopulate the list", async () => {
  const loads = [];
  const window = Object.assign(new EventTarget(), {setInterval:()=>1, clearInterval:()=>{}});
  const document = Object.assign(new EventTarget(), {hidden:false});
  const navigator = {onLine:true};
  let authChange;
  let unsubscribed = false;
  const view = panel("notifications/notification-list.tsx", {
    "@/lib/supabase/client":{createClient:()=>({auth:{onAuthStateChange(fn) {
      authChange = fn;
      return {data:{subscription:{unsubscribe(){unsubscribed=true;}}}};
    }}})},
    "@/lib/notifications/api":{getNotifications:()=>new Promise(resolve => loads.push(resolve))},
    "@/lib/notifications/config":{NOTIFICATION_PAGE_SIZE:30},
    "@/lib/notifications/translations":{notificationTranslations:{zh:{}}},
    "./notification-card":{default:"card"},
  }, {window,document,navigator});
  const ids = () => view.render({language:"zh"}).filter(n=>n.type==="card").map(n=>n.props.notification.id);
  assert.deepEqual(ids(), []);
  window.dispatchEvent(new Event("focus"));
  loads[1]([{id:"latest"}]);
  loads[0]([{id:"old"}]);
  await flush();
  assert.deepEqual(ids(), ["latest"]);
  window.dispatchEvent(new Event("focus"));
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  loads[2]([{id:"late"}]);
  await flush();
  assert.deepEqual(ids(), []);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  navigator.onLine = false;
  window.dispatchEvent(new Event("offline"));
  loads[3]([{id:"late"}]);
  await flush();
  assert.deepEqual(ids(), []);
  navigator.onLine = true;
  window.dispatchEvent(new Event("online"));
  authChange("SIGNED_OUT");
  loads[4]([{id:"previous-account"}]);
  await flush();
  assert.deepEqual(ids(), []);
  view.dispose();
  assert.ok(unsubscribed);
  window.dispatchEvent(new Event("online"));
  assert.equal(loads.length, 5);
});

test("receipt panel recovers from read failure, clears old selections and locks uncertain writes", async () => {
  const loads = [];
  const view = panel("staff-claims/claim-receipt-manager.tsx", {
    "@/lib/language":{useLanguage:()=>({language:"zh"})},
    "@/lib/staff-claims/config":{STAFF_CLAIM_FEATURES:{attachments:true}},
    "@/lib/staff-claims/receipt-translations":{claimReceiptTranslations:{zh:{}}},
    "@/lib/staff-claims/receipt-storage-engine":{},
    "@/lib/staff-claims/receipt-selection":{validateClaimReceiptSelection:()=>{}},
    "@/lib/staff-claims/receipt-client":{
      loadClaimReceipts:(_,signal)=>new Promise((resolve,reject)=>loads.push({resolve,reject,signal})),
      uploadClaimReceipt:async()=>{throw new Error("unconfirmed");},
    },
  });
  const props = {userId:"author",employeeId:"author",approvalStatus:"draft",expectedUpdatedAt:"v1"};
  const nodes = () => view.render(props);
  const toggle = () => nodes().find(n=>n.type==="button").props.onClick();
  const input = () => nodes().find(n=>n.type==="input")?.props;
  const upload = () => nodes().filter(n=>n.type==="button")[1].props;
  const alert = () => nodes().some(n=>n.props.role==="alert");
  toggle();
  nodes();
  loads[0].reject();
  await flush();
  assert.ok(alert());
  toggle(); toggle(); nodes();
  loads[1].resolve([]);
  await flush();
  assert.equal(alert(), false);
  assert.equal(input().disabled,false);
  const select = () => input().onChange({target:{files:[{name:"demo.pdf"}]}});
  select();
  assert.equal(upload().disabled, false);
  toggle(); toggle(); nodes();
  props.expectedUpdatedAt = "v2";
  nodes();
  assert.ok(loads[2].signal.aborted);
  loads[3].resolve([]);
  loads[2].reject();
  await flush();
  assert.equal(upload().disabled, true);
  select();
  upload().onClick();
  await flush();
  assert.ok(alert());
  toggle(); toggle();
  assert.equal(input(), undefined);
  assert.equal(loads.length, 4);
  view.dispose();
});

test("network recovery does not resubmit, clears pending timers, and announces in three languages", () => {
  const navigator = {onLine:true};
  let timer;
  const window = Object.assign(new EventTarget(),{
    setTimeout(fn){timer=fn;return 1;},clearTimeout(){timer=null;}
  });
  const view = panel("mobile/mobile-network-status.tsx",{}, {window,navigator});
  const state = language=>view.render({language})[0]?.props;
  assert.equal(state("en"),undefined);
  for (const lang of ["zh","en","ms"]) {
    navigator.onLine=false;
    window.dispatchEvent(new Event("offline"));
    const before = state(lang);
    assert.equal(before.role,"status");
    navigator.onLine=true;
    window.dispatchEvent(new Event("online"));
    assert.notEqual(state(lang).children,before.children);
    assert.ok(state(lang).children);
  }
  timer();
  assert.equal(state("en"),undefined);
  view.dispose();
  assert.equal(timer,null);
});

test("mobile navigation exposes report links only for permitted book roles", () => {
  const id = "aaaaaaaa-aaaa-4aaa-8aaa-000000000001";
  let path = "/account-books/"+id+"/reports/";
  const view = panel("mobile/mobile-bottom-navigation.tsx",{
    "next/link":{default:"link"},"next/navigation":{usePathname:()=>path},"lucide-react":{},
    "@/lib/mobile/config":{MOBILE_FEATURES:{bottomNavigation:true}},
    "@/lib/mobile/translations":{mobileTranslations:{en:{}}}
  });
  const links = role=>view.render({language:"en",bookRole:role}).filter(n=>n.type==="link");
  for (const role of ["owner","manager"]) {
    assert.equal(links(role).length,4);
    assert.equal(links(role).filter(n=>n.props["aria-current"]==="page").length,1);
  }
  assert.equal(links("staff").length,2);
  path="/account-books/invalid/reports";
  assert.equal(links("owner").length,2);
});

test("attachment panel discards stale reads, closes late preview and stops queued uploads", async () => {
  const loads = [], writes = [];
  let resolvePreview, resolveCompression, closed = false, opened = false;
  const window = Object.assign(new EventTarget(),{open:()=>({
    close(){closed=true;},location:{replace(){opened=true;}}
  })});
  const document = Object.assign(new EventTarget(),{hidden:false});
  const navigator = {onLine:true};
  const view = panel("attachments/attachment-panel.tsx",{
    "lucide-react":{}, "@/lib/language":{useLanguage:()=>({language:"en"})},
    "@/lib/attachments/config":{formatAttachmentSize:()=>"8 B",isImageAttachment:()=>false},
    "@/lib/attachments/api":{
      getAttachments:()=>new Promise((resolve,reject)=>loads.push({resolve,reject})),
      uploadAttachment:async(...args)=>{writes.push(args);},
      getAttachmentPreviewUrl:()=>new Promise(resolve=>{resolvePreview=resolve;})
    },
    "@/lib/attachments/compression":{compressAttachment:()=>new Promise(resolve=>{resolveCompression=resolve;})}
  },{window,document,navigator});
  const props = {bookId:"book",transactionId:"transaction"};
  const nodes = ()=>view.render(props);
  const button = title=>nodes().find(n=>n.type==="button" && n.props.title===title)?.props;
  const row = {id:"id",file_name:"one.pdf",file_size:8,mime_type:"application/pdf"};
  nodes();
  loads[0].reject();
  await flush();
  assert.ok(nodes().some(n=>n.props.role==="alert"));
  button("Refresh").onClick();
  nodes();
  document.hidden=true;
  document.dispatchEvent(new Event("visibilitychange"));
  loads[1].resolve([row]);
  await flush();
  assert.equal(button("Preview"),undefined);
  document.hidden=false;
  document.dispatchEvent(new Event("visibilitychange"));
  loads[2].resolve([row]);
  await flush();
  assert.match(button("Preview")["aria-label"],/one.pdf/);
  button("Preview").onClick();
  navigator.onLine=false;
  window.dispatchEvent(new Event("offline"));
  resolvePreview("https://example.invalid/");
  await flush();
  assert.ok(closed && !opened);
  navigator.onLine=true;
  window.dispatchEvent(new Event("online"));
  loads[3].resolve([]);
  await flush();
  const input = nodes().find(n=>n.type==="input").props;
  const currentTarget = {value:"chosen",files:[row,row]};
  input.onChange({currentTarget});
  input.onChange({currentTarget});
  assert.equal(currentTarget.value,"");
  navigator.onLine=false;
  window.dispatchEvent(new Event("offline"));
  resolveCompression(row);
  await flush();
  assert.equal(writes.length,0);
  view.dispose();
});

test("notification preference retry and double-click save use the loaded account", async () => {
  let attempts=0, writes=0, confirm;
  const settings = {language:"zh",reminder_hour:9,settlement_hour:22,push_enabled:false};
  const view = panel("notifications/notification-settings-panel.tsx",{
    "@/lib/notifications/api":{
      getNotificationSettings:async()=>{
        if (++attempts===1) throw Error("offline");
        return {owner:"owner",settings};
      },
      saveNotificationSettings:(input,owner)=>{
        assert.equal(owner,"owner");
        assert.equal(input.push_enabled,false);
        writes++;
        return new Promise(resolve=>{confirm=resolve;});
      }
    },
    "@/lib/notifications/settings-translations":{notificationSettingsTranslations:{zh:{}}}
  });
  const nodes = ()=>view.render({language:"zh"});
  const button = ()=>nodes().find(n=>n.type==="button").props;
  nodes();await flush();
  assert.ok(nodes().some(n=>n.props.role==="alert"));
  button().onClick(); nodes();await flush();
  const submit = button().onClick;
  submit();submit();
  assert.equal(writes,1);
  confirm(settings);await flush();
  assert.equal(nodes().find(n=>n.type==="fieldset").props.disabled,false);
  view.dispose();
});

test("payment requires fresh confirmation after changing amount or cancelling",()=>{
  const view = panel("staff-claims/company-payment-actions.tsx",{
    "@/lib/language":{useLanguage:()=>({language:"en"})},
    "@/lib/financial-calendar/date-utils":{getMalaysiaToday:()=>"2024-02-29"},
    "@/lib/staff-claims/config":{STAFF_CLAIM_FEATURES:{payments:true}},
    "@/lib/staff-claims/use-claim-action":{useClaimAction:()=>({pending:false,error:null})},
    "@/lib/staff-claims/payment-workspace-text":{paymentWorkspaceText:{en:{remaining:"Remaining",settled:"Settled",exceeds:"Over"}}},
    "@/lib/staff-claims/payment-validation":{CLAIM_PAYMENT_METHODS:["cash"],
      previewClaimPayment:(amount,total)=>Number(amount)*100>total?{error:"exceeds"}:
        {error:null,remainingCents:total-Number(amount)*100}}
  });
  const props = {claim:{approvedCents:100,paidCents:0,employeeId:"employee",approvalStatus:"approved"},
    userId:"owner",role:"owner"};
  assert.equal(view.render({...props,role:"approver"}).length,0);
  assert.equal(view.render({...props,userId:"employee"}).length,0);
  const all = ()=>view.render(props);
  const control = type=>all().find(n=>n.props.type===type).props;
  const amount = value=>all().find(n=>n.props.inputMode==="decimal").props.onChange({target:{value}});
  const confirm = ()=>control("checkbox").onChange({target:{checked:true}});
  control("button").onClick();
  assert.equal(control("submit").disabled,true);
  confirm();
  assert.equal(control("submit").disabled,false);
  amount("0.50");
  assert.equal(control("checkbox").checked,false);
  assert.equal(all().find(n=>n.props.role==="status").props.children,"Remaining RM 0.50");
  amount("1.01");
  assert.equal(control("checkbox").disabled,true);
  amount("1.00");
  confirm();
  control("button").onClick();
  control("button").onClick();
  assert.equal(control("checkbox").checked,false);
});
