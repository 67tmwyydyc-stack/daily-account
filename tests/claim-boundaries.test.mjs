import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import ts from "typescript";

const __dirname = import.meta.dirname;

// Load local TS modules in memory. No network, environment configuration or database.
let reply;
let transactionRpcReply;
let sign;
let notificationUser;
let reportDays;
const query = {
  select() { return this; },
  insert() { return this; },
  update() { return this; },
  single() { return reply(); },
  eq(key,id) { if (key==="updated_at") assert.equal(id,stamp); if (key==="user_id") assert.equal(id,notificationUser.id); return this; },
  in() { return this; },
  limit() { return reply(); },
  maybeSingle() { return reply(); },
  gte() { return this; },
  lte() { return this; },
  then(resolve) { resolve({data:reportDays}); },
  order() { return this; },
  range(start, end) { return reply(start, end); },
};
const mocks = {
  "server-only": {},
  "@/lib/supabase/client": { createClient: () => ({ auth:{getUser:async()=>({data:{user:notificationUser}})}, rpc: async (...args) => args[0] === "mobile_create_transaction" && transactionRpcReply ? transactionRpcReply(...args) : typeof reply==="function" ? reply(...args) : reply, from: () => query, storage:{from:()=>({createSignedUrl:(...args)=>sign(...args)})} }) },
  "@/lib/release/web-features": { WEB_FEATURES: {} },
};
const cache = new Map();
function load(name, dir = path.join(__dirname, "../lib/staff-claims")) {
  if (Object.hasOwn(mocks, name)) return mocks[name];
  const file = name.startsWith("@/")
    ? path.resolve(__dirname, "..", name.slice(2))
    : path.resolve(dir, name);
  if (cache.has(file)) return cache.get(file);
  const { outputText } = ts.transpileModule(fs.readFileSync(file + ".ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  cache.set(file, exports);
  new Function("exports", "require", "fetch", outputText)(
    exports, id => load(id, path.dirname(file)), async () => Response.json(reply)
  );
  return exports;
}

const [companyId, claimId, employeeId, requestId, bookId] =
  [1,2,3,4,5].map(n => "aaaaaaaa-aaaa-4aaa-8aaa-00000000000" + n);
const stamp = "2024-02-29T00:15:30.123456+08:00";
const scope = { companyId, claimId };
const payment = { ...scope, requestId, amount: "12.05", paymentDate: "2024-02-29",
  method: "cash", reference: "", notes: "", expectedUpdatedAt: stamp };
const { prepareClaimPaymentRequest: prepare } = load("payment-request-input");

test("notification pagination rejects invalid pages and unsafe list data", async () => {
  const { getNotifications } = load("../notifications/api");
  notificationUser = {id:employeeId};
  const row = {id:claimId, user_id:employeeId, notification_type:"system",
    book_id:null, source_id:null, created_at:stamp, read_at:null};
  reply = (start, end) => {
    assert.deepEqual([start,end], [30,59]);
    return { data:[row] };
  };
  assert.deepEqual(await getNotifications(1), [row]);
  notificationUser = {id:requestId};
  await assert.rejects(getNotifications(1), /INVALID_NOTIFICATION_LIST/);
  notificationUser = null;
  await assert.rejects(getNotifications(), /NOTIFICATIONS_LOAD_FAILED/);
  notificationUser = {id:employeeId};
  for (const page of [-1, 0.5, 1001]) await assert.rejects(getNotifications(page), /INVALID_PAGE/);
  for (const data of [{}, [null], [row,row], [{...row,created_at:"bad"}],
    [{...row,notification_type:null}], [row,{...row,id:bookId,user_id:requestId}]]) {
    reply = () => ({data});
    await assert.rejects(getNotifications(), /INVALID_NOTIFICATION_LIST/);
  }
});

test("receipt RPC list enforces scope, page, unique IDs and safe names", () => {
  const normalize = load("receipt-list-normalize").normalizeClaimReceiptList;
  const item = {id:requestId, original_name:"demo.pdf", mime_type:"application/pdf",
    size_bytes:2, created_at:stamp};
  const read = patch => normalize({company_id:companyId, claim_id:claimId,
    items:[item], limit:10, offset:0, ...patch}, companyId, claimId, 10, 0);
  assert.equal(read({})[0].originalName, "demo.pdf");
  for (const patch of [{company_id:bookId}, {claim_id:bookId}, {offset:1}, {limit:9},
    {items:[item,item]}, {items:[{...item,original_name:"../demo.pdf"}]}]) {
    assert.throws(() => read(patch));
  }
});

test("private receipt download rejects scope changes and revocation after object read", async () => {
  const row = {id:requestId, company_id:companyId, claim_id:claimId, original_name:"demo.pdf",
    mime_type:"application/pdf", size_bytes:2, object_path:[companyId,claimId,requestId].join("/")};
  let checks;
  const calls = [];
  mocks["./api-feature"] = {requireClaimFeature: name => assert.equal(name,"attachments")};
  mocks["./api-auth"] = {requireClaimApiUser: async () => ({supabase:{
    rpc: async () => { calls.push("check"); return checks.shift(); }
  }})};
  mocks["./receipt-object-service"] = {readClaimReceiptObject: async () => {
    calls.push("read");
    return new Uint8Array([1,2]);
  }};
  const download = load("receipt-download-service").downloadStaffClaimReceipt;
  const params = new URLSearchParams({...scope, attachmentId:requestId});
  checks = [{data:row}, {error:true}];
  await assert.rejects(download(params), /UNAVAILABLE/);
  assert.deepEqual(calls, ["check","read","check"]);
  for (const patch of [{company_id:bookId}, {object_path:"other"}, {id:bookId}]) {
    calls.length = 0;
    checks = [{data:{...row,...patch}}];
    await assert.rejects(download(params));
    assert.deepEqual(calls, ["check"]);
  }
  checks = [{data:row}, {data:row}];
  const response = await download(params);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal((await response.arrayBuffer()).byteLength, 2);
});

test("notification count accepts only safe counts and canonical strings", async () => {
  const { getUnreadNotificationCount: count } = load("../notifications/api");
  for (const data of [0, "0", "21", Number.MAX_SAFE_INTEGER]) {
    reply = { data };
    assert.equal(await count(), Number(data));
  }
  for (const data of [null, true, [], "", "01", " 1", "2e1", -1, 0.1, "9007199254740992"]) {
    reply = { data };
    await assert.rejects(count(), /INVALID_NOTIFICATION_COUNT/);
  }
  reply = { error: true, data: 0 };
  await assert.rejects(count(), /COUNT_FAILED/);
});

test("payment preserves request identity, cents and timestamp on replay", () => {
  const result = prepare(payment);
  assert.equal(result.p_request_id, requestId);
  assert.equal(result.p_amount_cents, 1205);
  assert.equal(result.p_expected_updated_at, stamp);
  assert.deepEqual(prepare({...payment}), result);
  assert.equal(prepare({...payment, amount:"999999999.99"}).p_amount_cents, 99999999999);
});

test("payment rejects invalid amounts, dates, actor injection and missing request ID", () => {
  for (const patch of [{amount:"0"}, {amount:"1.001"}, {amount:"-1"}, {amount:"1e2"},
    {paymentDate:"2023-02-29"}, {paymentDate:"9999-12-31"}, {userId:employeeId}, {requestId:""}]) {
    assert.throws(() => prepare({...payment, ...patch}));
  }
});

test("optimistic concurrency rejects normalized impossible timestamps", () => {
  for (const expectedUpdatedAt of ["2023-02-29T12:00:00Z", "2024-04-31T12:00:00Z", "2024-02-29T24:00:00Z"]) {
    assert.throws(() => prepare({...payment, expectedUpdatedAt}), /INVALID_CLAIM_TIMESTAMP/);
  }
});

test("payment acknowledgement requires a payment ID and explicit replay flag", async () => {
  const pay = () => load("client-actions").executeClaimAction("payment", payment);
  for (const duplicate of [true, false]) {
    reply = {success:true, paymentId:requestId, duplicate};
    await pay();
  }
  for (reply of [{success:true}, {success:true, paymentId:"invalid", duplicate:false},
    {success:true, paymentId:requestId, duplicate:"false"}]) {
    await assert.rejects(pay(), /UNCONFIRMED/);
  }
});

test("claim and posting balances reject overpayment and overposting", () => {
  const pay = load("payment-progress").calculateClaimPaymentProgress;
  const post = load("ledger-balance").calculateClaimPostingBalance;
  for (const fn of [pay, post]) {
    for (const bad of [-1, 101, 0.5, NaN]) assert.throws(() => fn(100, bad));
  }
  assert.equal(pay(100, 99).outstandingCents, 1);
  assert.equal(pay(100, 100).status, "paid");
  assert.equal(post(99, 33).unpostedCents, 66);
  assert.equal(post(99, 99).status, "posted");
});

test("ledger requests bind each identifier and reject extra fields", () => {
  const {prepareClaimPostingRequest: post, prepareClaimBookLinkRequest: link} = load("ledger-request-input");
  const body = {...scope, paymentId:requestId, bookId, fundAccountId:employeeId};
  assert.deepEqual(post(body), {p_company_id:companyId, p_claim_id:claimId,
    p_payment_id:requestId, p_book_id:bookId, p_fund_account_id:employeeId});
  for (const key of Object.keys(body)) assert.throws(() => post({...body, [key]:""}));
  assert.throws(() => post({...body, amount:1}));
  assert.throws(() => link({companyId, bookId, owner:true}));
});

test("receipt edit requires active membership, same company, author and editable status", () => {
  const can = load("receipt-permissions").canManageOwnClaimReceipts;
  const actor = {userId:employeeId, companyId, membershipStatus:"active"};
  const claim = {employeeId, companyId, approvalStatus:"draft"};
  assert.equal(can(actor, claim), true);
  assert.equal(can(actor, {...claim, approvalStatus:"information_required"}), true);
  for (const patch of [{companyId:bookId}, {userId:requestId}, {membershipStatus:"revoked"}]) {
    assert.equal(can({...actor,...patch}, claim), false);
  }
  assert.equal(can(actor, {...claim, approvalStatus:"submitted"}), false);
});

test("claim rows cannot switch company or employee", () => {
  const normalize = load("normalize").normalizeStaffClaim;
  const row = {company_id:companyId, employee_id:employeeId};
  assert.throws(() => normalize(row, bookId), /SCOPE_MISMATCH/);
  assert.throws(() => normalize(row, companyId, requestId), /SCOPE_MISMATCH/);
});

test("receipt list validates scope, duplicates and individual records in browser", async () => {
  const read = () => load("receipt-client").loadClaimReceipts(scope);
  const item = {id:requestId, originalName:"example.pdf", mimeType:"application/pdf", sizeBytes:24, createdAt:stamp};
  const valid = {success:true, ...scope, items:[item]};
  reply = valid;
  assert.deepEqual(await read(), [item]);
  for (const patch of [{companyId:bookId}, {claimId:bookId}, {items:[item,item]},
    {items:[null]}, {items:[{...item,sizeBytes:-1}]}, {items:[{...item,mimeType:"text/html"}]}]) {
    reply = {...valid,...patch};
    await assert.rejects(read());
  }
});

test("partial payment cannot display settlement or zero progress", () => {
  const pay = load("payment-progress").calculateClaimPaymentProgress;
  for (const paid of [1, 99999999998]) {
    const row = pay(99999999999, paid);
    assert.equal(row.status, "partially_paid");
    assert.ok(row.percentage > 0 && row.percentage < 100);
  }
});

test("payment and reversal reject invalid versions and embedded NUL", () => {
  const pay = load("payment-validation").prepareClaimPayment;
  const reverse = load("payment-reversal-validation").prepareClaimPaymentReversal;
  const reversal = {...scope, requestId, paymentId:bookId, reason:"duplicate", expectedUpdatedAt:stamp};
  assert.equal(reverse(reversal).p_request_id, requestId);
  for (const [fn, body] of [[pay,payment],[reverse,reversal]]) {
    assert.throws(() => fn({...body, expectedUpdatedAt:"2023-02-29T00:00:00Z"}));
  }
  assert.throws(() => reverse({...reversal, reason:"a\0b"}));
  assert.throws(() => pay({...payment, reference:"a\0b"}));
});

test("financial engines reconcile approval, payment, posting and reversal in cents", () => {
  const amounts = load("amount-engine").calculateClaimAmounts;
  const progress = load("payment-progress").calculateClaimPaymentProgress;
  const post = load("ledger-balance").calculateClaimPostingBalance;
  for (const approvedCents of [0,1,3,101,99999999999]) {
    const requestedCents = Math.max(1, approvedCents);
    for (const paidCents of [0, Math.floor(approvedCents/2), approvedCents, 0]) {
      const row = amounts({requestedCents, approvedCents, paidCents});
      const pay = progress(approvedCents, paidCents);
      assert.equal(pay.status, row.paymentStatus);
      assert.equal(row.unapprovedCents + pay.outstandingCents + paidCents, requestedCents);
      for (const posted of [0, Math.floor(paidCents/2), paidCents]) {
        assert.equal(post(paidCents, posted).unpostedCents + posted, paidCents);
      }
    }
  }
  for (const value of [1e11,Infinity,0.1,-1]) {
    assert.throws(() => amounts({requestedCents:value,approvedCents:0,paidCents:0}));
    assert.throws(() => progress(value,0));
    assert.throws(() => post(value,0));
  }
});

const settlement = {id:claimId, book_id:bookId, settlement_date:"2024-02-29",
  status:"settled", total_income:"0.10", total_expense:"0.30", net_income:"-0.20",
  transaction_count:"2", settlement_version:1};

test("settle and reopen bind book, Malaysia date and expected status", async () => {
  const {settleAccountDay:settle, reopenAccountDay:reopen} = load("../settlements/api");
  const day = settlement.settlement_date;
  reply = {data:settlement};
  assert.equal((await settle(bookId,day)).net_income,-0.2);
  await assert.rejects(reopen(bookId,day,"review"), /INVALID_REOPEN_RESPONSE/);
  for (const patch of [{book_id:claimId},{settlement_date:"2024-03-01"},{status:"reopened"}]) {
    reply = {data:{...settlement,...patch}};
    await assert.rejects(settle(bookId,day), /INVALID_SETTLEMENT_RESPONSE/);
  }
  assert.equal((await reopen(bookId,day,"review")).status,"reopened");
  for (const date of ["2023-02-29","2099-12-31"]) {
    await assert.rejects(settle(bookId,date));
    await assert.rejects(reopen(bookId,date,"review"));
  }
});

test("settlement rejects coercion, sub-cent values and mismatched totals", async () => {
  const {settleAccountDay} = load("../settlements/api");
  for (const patch of [{transaction_count:false},{settlement_version:[1]},
    {total_income:[0.1]},{total_income:"1e-1"},{total_income:"0.1000001"},{net_income:0}]) {
    reply = {data:{...settlement,...patch}};
    await assert.rejects(settleAccountDay(bookId,settlement.settlement_date), /TOTAL/);
  }
});

test("company roles, revocation, private drafts and self-review", () => {
  const {canViewClaim:view,canReviewClaim:review} = load("permission-engine");
  const claim = {companyId, employeeId, approvalStatus:"submitted", submittedAt:stamp};
  for (const role of ["owner","approver","employee","manager","staff"]) {
    const actor = {companyId,userId:requestId,membershipStatus:"active",role};
    const permitted = ["owner","approver"].includes(role);
    assert.equal(view(actor,claim),permitted);
    assert.equal(review(actor,claim),permitted);
    assert.equal(view(actor,{...claim,approvalStatus:"draft"}),false);
    assert.equal(review({...actor,userId:employeeId},claim),false);
    assert.equal(view({...actor,companyId:bookId},claim),false);
    assert.equal(view({...actor,membershipStatus:"revoked"},claim),false);
    assert.equal(view({...actor,userId:employeeId,membershipStatus:"revoked"},claim),true);
  }
});

test("expired web session and auth errors reject claim reads", async () => {
  let auth;
  mocks["@/lib/supabase/server"] = {createClient:async()=>({auth:{getUser:async()=>auth}})};
  const check = load("api-auth").requireClaimApiUser;
  auth = {data:{user:{id:employeeId}}};
  assert.equal((await check()).userId,employeeId);
  auth.error = true;
  await assert.rejects(check(),/AUTH_REQUIRED/);
  auth = {data:{user:null}};
  await assert.rejects(check(),/AUTH_REQUIRED/);
});

test("mobile finance requires active session, matching book, PIN, role and grant", async () => {
  const answers = {mobile_has_active_session:true,get_book_role:"owner",
    passes_book_pin_gate:true,can_manage_book_finances:true};
  let book = {id:bookId};
  const lookup = {select(){return this},eq(){return this},maybeSingle:async()=>({data:book})};
  mocks["./actor"] = {getMobileActor:async()=>({supabase:{
    from:()=>lookup, rpc:async(name,args)=>{
      if (args) assert.equal(args.p_book_id,bookId);
      return {data:answers[name]};
    }
  }})};
  delete mocks["./token"];
  for (const file of ["book-access","finance-access"]) {
    const access = load("../mobile-api/"+file).requireMobileFinanceAccess;
    for (const role of ["owner","manager","staff",null]) {
      answers.get_book_role = role;
      if (role==="owner" || role==="manager") assert.equal((await access({},bookId)).role,role);
      else await assert.rejects(access({},bookId),/BOOK_ACCESS_DENIED/);
    }
    answers.get_book_role = "owner";
    for (const key of ["mobile_has_active_session","passes_book_pin_gate","can_manage_book_finances"]) {
      answers[key] = false;
      await assert.rejects(access({},bookId));
      answers[key] = true;
    }
    book = null;
    await assert.rejects(access({},bookId));
    book = {id:claimId};
    await assert.rejects(access({},bookId),/BOOK_ACCESS_DENIED/);
    book = {id:bookId};
  }
});

test("upload validates actual bytes, unique fields, filename and claim version", async () => {
  const upload = load("receipt-upload-input").prepareClaimReceiptUpload;
  const form = new FormData();
  const values = {...scope, attachmentId:requestId, expectedUpdatedAt:stamp};
  for (const [key,value] of Object.entries(values)) form.set(key,value);
  const file = (name, type="application/pdf") =>
    form.set("file",new File(["%PDF-1.4"],name,{type}));
  file("sample.pdf");
  assert.equal((await upload(form)).sizeBytes,8);
  file("fake.png","image/png");
  await assert.rejects(upload(form), /FILE_TYPE_MISMATCH/);
  file("sample.pdf");
  form.append("claimId",bookId);
  await assert.rejects(upload(form),/INVALID_REQUEST/);
  form.set("claimId",claimId);
  form.set("expectedUpdatedAt","2023-02-29T00:00:00Z");
  await assert.rejects(upload(form),/TIMESTAMP/);
  form.set("expectedUpdatedAt",stamp);
  for (const name of ["..",".","../sample.pdf"]) {
    file(name);
    await assert.rejects(upload(form),/NAME/);
  }
});

test("private object path binds all three IDs", () => {
  const guard = load("receipt-object-guard").assertClaimReceiptObjectPath;
  const ids = [companyId,claimId,requestId];
  const path = ids.join("/");
  assert.equal(guard(...ids,path),path);
  for (const id of ids) assert.throws(()=>guard(...ids,path.replace(id,bookId)));
  assert.throws(()=>guard(...ids,path+"/.."));
});

test("receipt removal rejects stale format, extra identity and supplied object path", () => {
  const remove = load("receipt-request-input").prepareClaimReceiptRemoval;
  const body = {...scope,attachmentId:requestId,expectedUpdatedAt:stamp};
  assert.deepEqual(remove(body),{p_company_id:companyId,p_claim_id:claimId,
    p_attachment_id:requestId,p_expected_updated_at:stamp});
  for (const patch of [{userId:employeeId},{objectPath:"other"},{attachmentId:null},
    {expectedUpdatedAt:"2024-04-31T00:00:00Z"}]) assert.throws(()=>remove({...body,...patch}));
});

test("uncertain upload only finalizes matching bytes and never overwrites active receipt", async () => {
  const calls = [];
  const bytes = new Uint8Array([1,2]);
  let stored = new Uint8Array([1,3]);
  let status = "pending";
  mocks["./api-feature"] = {requireClaimFeature:name=>assert.equal(name,"attachments")};
  mocks["node:crypto"] = {timingSafeEqual:(a,b)=>Buffer.from(a).equals(b)};
  mocks["./api-origin"] = {requireClaimRequestOrigin:()=>{}};
  mocks["./receipt-request"] = {readClaimReceiptForm:async()=>({})};
  mocks["./receipt-upload-input"] = {prepareClaimReceiptUpload:async()=>({
    ...scope, attachmentId:requestId, bytes, sizeBytes:2, mimeType:"image/png"
  })};
  mocks["./api-auth"] = {requireClaimApiUser:async()=>({supabase:{rpc:async name=>{
    calls.push(name);
    return {data:{attachment_id:requestId,duplicate:false,
      object_path:[companyId,claimId,requestId].join("/"),
      status:name==="finalize_claim_attachment"?"active":status}};
  }}})};
  mocks["./receipt-object-service"] = {
    storeClaimReceiptObject:async()=>{calls.push("write");throw Error("timeout")},
    readClaimReceiptObject:async()=>stored
  };
  const upload = load("receipt-upload-service").uploadStaffClaimReceipt;
  await assert.rejects(upload({}),/CONTENT_CONFLICT/);
  assert.deepEqual(calls,["reserve_claim_attachment_checked","write"]);
  stored = bytes;
  assert.equal((await upload({})).status,"active");
  calls.length = 0;
  status = "active";
  await upload({});
  assert.deepEqual(calls,["reserve_claim_attachment_checked","finalize_claim_attachment"]);
});

test("unaccepted ledger and claim notification features remain disabled", () => {
  const {requireClaimFeature} = load("api-feature");
  for (const key of ["ledgerIntegration","notifications","payments","attachments"]) {
    assert.throws(()=>requireClaimFeature(key),/CLAIM_FEATURE_DISABLED/);
  }
});

const billPayment = {bookId,billId:claimId,fundAccountId:employeeId,requestId,
  amount:"0.29",paymentDate:"2024-02-29",expectedUpdatedAt:stamp};
test("scheduled payments preserve identity and cents for retries and reject conflicts", async () => {
  mocks["./payment-feature"] = {BILL_PAYMENT_ENABLED:true};
  const pay = load("../scheduled-bills/payment-api").recordBillPayment;
  const calls = [];
  reply = (name, args) => {
    assert.equal(name,"record_scheduled_bill_payment");
    calls.push(args);
    return {data:{success:true,transaction_id:companyId,duplicate:calls.length>1}};
  };
  await pay(billPayment);
  await pay(billPayment);
  assert.deepEqual(calls[0],calls[1]);
  assert.equal(calls[0].p_request_id,requestId);
  assert.equal(calls[0].p_amount,0.29);
  for (const patch of [{amount:[1]},{amount:"0.001"},{requestId:[requestId]},
    {expectedUpdatedAt:"2024-02-30T00:00:00Z"},{paymentDate:"2099-01-01"}]) {
    await assert.rejects(pay({...billPayment,...patch}));
  }
  assert.equal(calls.length,2);
  for (const message of ["REQUEST_ID_CONFLICT","PAYMENT_EXCEEDS_REMAINING","ACCOUNTING_DATE_SETTLED"]) {
    reply = {error:{message}};
    await assert.rejects(pay(billPayment),{message});
  }
  reply = {data:{success:true,transaction_id:companyId,duplicate:1}};
  await assert.rejects(pay(billPayment), /BILL_PAYMENT_FAILED/);
  delete mocks["./payment-feature"];
});

test("bill history rejects repeated transactions across pages and wrong scope", async () => {
  const get = load("../scheduled-bills/payment-api").getBillPayments;
  const row = {book_id:bookId,bill_id:claimId,id:requestId,transaction_id:companyId,
    amount:"0.29",created_at:stamp,fund_account_id:employeeId,payment_date:"2024-02-29"};
  reply = ()=>({data:[row]});
  assert.equal((await get(bookId,claimId))[0].amount,0.29);
  for (const data of [null,{},[null],[row,row],[{...row,book_id:companyId}],
    [{...row,bill_id:requestId}],[{...row,amount:[1]}],[{...row,created_at:"bad"}]]) {
    reply = ()=>({data});
    await assert.rejects(get(bookId,claimId),/INVALID_PAYMENT_HISTORY/);
  }
  const page = Array.from({length:100},(_,i)=>({...row,
    id:requestId.slice(0,-4)+String(i).padStart(4,"0"),
    transaction_id:companyId.slice(0,-4)+String(i+200).padStart(4,"0")}));
  reply = offset=>({data:offset ? [{...row,id:bookId,transaction_id:page[0].transaction_id}] : page});
  await assert.rejects(get(bookId,claimId),/INVALID_PAYMENT_HISTORY/);
});

test("bill installments reconcile remaining cents and reject coercion", () => {
  const totals = load("../scheduled-bills/payment-totals").getBillPaymentTotals;
  for (const [paid_amount,remaining] of [[0,30],["0.10",20],[0.29,1],[0.3,0]]) {
    assert.equal(totals({amount:0.3,paid_amount}).remainingCents,remaining);
  }
  for (const paid_amount of [false,null,[],[0],"",0.31,0.001]) {
    assert.throws(()=>totals({amount:0.3,paid_amount}));
  }
  assert.throws(()=>load("../financial-calendar/money").toFinancialCents([1]));
});

const day = "2024-02-29";
const transfer = {id:requestId,book_id:bookId,from_account_id:companyId,to_account_id:claimId,
  amount:0.29,transfer_date:day,notes:"",created_by:employeeId,is_deleted:false,created_at:stamp,updated_at:stamp};
const account = {id:companyId,book_id:bookId,account_scope:"permanent",account_type:"cash",
  name:"cash",sort_order:1,is_archived:false,active_date:null,created_by:employeeId,created_at:stamp,updated_at:stamp};

test("fund totals conserve cash with internal transfers, missing accounts and unclassified costs", () => {
  const totals = load("../fund-accounts/totals").calculateFundAccountTotals;
  const income = {id:companyId,book_id:bookId,amount:0.3,transaction_type:"income",
    transaction_date:day,fund_account_id:companyId,is_deleted:false};
  const expense = {...income,id:employeeId,transaction_type:"expense",amount:0.1,fund_account_id:null};
  const result = totals([account],[income,expense],day,[transfer]);
  assert.equal(result.totalNetCashFlow,0.2);
  assert.equal(result.totalTransferred,0.29);
  assert.equal(result.accounts.find(a=>a.accountId===companyId).netCashFlow,0.01);
  assert.equal(result.accounts.find(a=>a.isMissingAccount).netCashFlow,0.29);
  assert.equal(result.accounts.find(a=>a.isUnclassified).netCashFlow,-0.1);
  assert.equal(totals([],[],day,[{...transfer,is_deleted:true}]).totalTransferred,0);
  for (const args of [[[account,account],[],day], [[],[income,income],day],
    [[],[],day,[transfer,transfer]],[[account],[{...income,book_id:claimId}],day],
    [[account],[],day,[{...transfer,book_id:claimId}]], [[],[{...income,amount:[1]}],day],
    [[],[],"2023-02-29"],[[],[],day,[{...transfer,to_account_id:companyId}]]]) {
    assert.throws(()=>totals(...args));
  }
});

test("fund pages reject duplicate transfers, malformed amounts, deleted rows and mixed books", async () => {
  const get = load("../fund-accounts/transfers").getFundAccountTransfers;
  reply = ()=>({data:[transfer]});
  assert.equal((await get(bookId,day))[0].amount,0.29);
  for (const data of [null,[transfer,transfer],...[{amount:"29e-2"},{book_id:claimId},{is_deleted:true},
    {transfer_date:"2024-03-01"},{updated_at:"bad"},{to_account_id:companyId.toUpperCase()}]
    .map(patch=>[{...transfer,...patch}])]) {
    reply = ()=>({data});
    await assert.rejects(get(bookId,day));
  }
});

test("fund account list rejects foreign and repeated accounts and invalid scope dates", async () => {
  const get = load("../fund-accounts/api").getFundAccounts;
  reply = ()=>({data:[account]});
  assert.equal((await get(bookId))[0].id,account.id);
  for (const data of [null,[account,account],[{...account,book_id:claimId}],
    [{...account,active_date:day}],[{...account,account_scope:"temporary"}],[{...account,created_at:"invalid"}]]) {
    reply = ()=>({data});
    await assert.rejects(get(bookId));
  }
});

test("transfer creation and cancellation require matching acknowledgement", async () => {
  const {createFundAccountTransfer:create,deleteFundAccountTransfer:remove} = load("../fund-accounts/transfers");
  reply = {data:transfer};
  assert.equal((await create(transfer)).id,requestId);
  await assert.rejects(remove(bookId,requestId));
  for (const patch of [{amount:0.3},{book_id:requestId},{from_account_id:employeeId},
    {to_account_id:employeeId},{transfer_date:"2024-03-01"},{is_deleted:true}]) {
    reply = {data:{...transfer,...patch}};
    await assert.rejects(create(transfer));
  }
  assert.equal((await remove(bookId,requestId)).is_deleted,true);
  reply = {data:{...transfer,id:claimId,is_deleted:true}};
  await assert.rejects(remove(bookId,requestId));
});

test("snapshot reconciles day, version, transfer records and account balances", () => {
  const normalize = load("../settlements/api").normalizeSettlement;
  const first = {account_id:companyId,total_income:0.1,total_expense:0.3,net_income:-0.2,
    transaction_count:2,transfer_in:0,transfer_out:0.29,net_cash_flow:-0.49,transfer_count:1};
  const second = {account_id:claimId,total_income:0,total_expense:0,net_income:0,
    transaction_count:0,transfer_in:0.29,transfer_out:0,net_cash_flow:0.29,transfer_count:1};
  const snapshot = {schema_version:1,date:day,settlement_version:1,accounts:[first,second],
    total_income:0.1,total_expense:0.3,net_income:-0.2,transaction_count:2,
    transfers:{count:1,total_amount:0.29,records:[transfer]}};
  const check = patch=>normalize({...settlement,fund_account_snapshot:{...snapshot,...patch}});
  assert.equal(check({}).net_income,-0.2);
  for (const patch of [{date:"2024-01-01"},{settlement_version:2},{total_income:0.11},
    {accounts:[first,first]},{accounts:[first,{...second,net_cash_flow:0.3}]},
    {transfers:{...snapshot.transfers,records:[{...transfer,book_id:claimId}]}},
    {transfers:{...snapshot.transfers,records:[{...transfer,from_account_id:claimId,to_account_id:companyId}]}},
    {transfers:{...snapshot.transfers,total_amount:0.28}}]) assert.throws(()=>check(patch));
});

test("daily history restricts range, totals, unique rows and page size", async () => {
  const get = load("../history/api").getSettlementHistory;
  reply = ()=>({data:[settlement]});
  assert.equal((await get(bookId,day,day)).records[0].net_income,-0.2);
  for (const data of [null,[settlement,settlement],Array(32).fill(settlement),
    [{...settlement,settlement_date:"2024-03-01"}],[{...settlement,net_income:0}]]) {
    reply = ()=>({data});
    await assert.rejects(get(bookId,day,day));
  }
});

test("edit history rejects cross-book nested snapshots and unexpected targets", async () => {
  const api = load("../history/api");
  for (const [get,target,row] of [
    [api.getTransactionEditHistory,claimId,{action:"created",transaction_id:claimId}],
    [api.getSettlementEditHistory,day,{action:"settled",settlement_id:claimId,settlement_date:day}]
  ]) {
    const entry = {...row,id:requestId,book_id:bookId,changed_at:stamp,new_data:settlement,old_data:null};
    reply = ()=>({data:[entry]});
    assert.equal((await get(bookId,target)).records.length,1);
    for (const patch of [{book_id:companyId},{new_data:{...settlement,id:employeeId}},
      {old_data:{...settlement,book_id:requestId}},{changed_at:"invalid"},{action:"other"}]) {
      reply = ()=>({data:[{...entry,...patch}]});
      await assert.rejects(get(bookId,target));
    }
  }
});

test("monthly report reconciles leap day and rejects partial or mixed results", async () => {
  const report = ()=>load("../reports/api").getFinancialReport(bookId,"2024-02-01",day);
  reportDays = [settlement];
  const row = {id:claimId,book_id:bookId,transaction_date:day,is_deleted:false,
    transaction_type:"income",amount:"0.29",category:"sales",fund_account_id:companyId};
  reply = ()=>({data:[row,{...row,id:requestId,transaction_type:"expense",amount:"0.30"}]});
  const result = await report();
  assert.equal(result.days.length,29);
  assert.equal(result.totals.net,-0.01);
  assert.equal(result.settledDays,1);
  assert.equal(result.fundAccounts[0].net,-0.01);
  for (const data of [[row,row],null,...[{book_id:employeeId},{transaction_date:"2024-03-01"},
    {amount:"0.290001"},{amount:[1]},{is_deleted:true}].map(p=>[{...row,...p}])]) {
    reply = ()=>({data});
    await assert.rejects(report());
  }
  reply = ()=>({data:[]});
  for (reportDays of [[settlement,settlement],[{...settlement,book_id:claimId}],null]) {
    await assert.rejects(report(),/INVALID_REPORT_SETTLEMENTS/);
  }
});

const bill = {id:claimId,book_id:bookId,created_by:employeeId,bill_type:"income",
  title:"invoice",category:"sales",notes:"",due_date:day,amount:0.3,paid_amount:0.1,
  status:"partially_paid",created_at:stamp,updated_at:stamp};
test("bills enforce incoming, outgoing, outstanding and detail scopes", async () => {
  const api = load("../scheduled-bills/api");
  const list = ()=>api.getScheduledBills(bookId,"income");
  reply = ()=>({data:[bill]});
  assert.equal((await list())[0].paid_amount,0.1);
  assert.equal((await api.getUpcomingBills(bookId)).length,1);
  for (const patch of [{book_id:requestId},{bill_type:"expense"},{status:"pending"},
    {status:"paid"},{paid_amount:0.3},{amount:0.01},{due_date:"2023-02-29"},{created_by:""}]) {
    reply = ()=>({data:[{...bill,...patch}]});
    await assert.rejects(list());
  }
  reply = ()=>({data:[bill,bill]});
  await assert.rejects(list());
  await assert.rejects(api.getScheduledBills(bookId,"income",Number.MAX_SAFE_INTEGER));
  reply = ()=>({data:[{...bill,status:"cancelled"}]});
  await assert.rejects(api.getUpcomingBills(bookId));
  reply = ()=>({data:bill});
  await assert.rejects(api.getScheduledBill(bookId,employeeId));
  assert.equal((await api.getScheduledBill(bookId,claimId)).id,claimId);
});

test("bill edits cannot undercut paid amount or acknowledge another bill", async () => {
  const api = load("../scheduled-bills/api");
  const create = load("../scheduled-bills/creation-api").createBillWithOptions;
  reply = {data:bill};
  assert.equal((await create(bill,"once",requestId)).id,claimId);
  await assert.rejects(create(bill,"once",""));
  await assert.rejects(api.updateScheduledBill(bill,{...bill,amount:0.09}));
  await assert.rejects(api.cancelScheduledBill(bill));
  reply = {data:{...bill,id:requestId}};
  await assert.rejects(api.updateScheduledBill(bill,bill));
  reply = {data:{...bill,status:"cancelled"}};
  assert.equal((await api.cancelScheduledBill(bill)).status,"cancelled");
});
test("reminders follow Malaysia midnight across leap day and year end", () => {
  const {getMalaysiaToday:today,getBillDaysRemaining:days} = load("../scheduled-bills/dates");
  assert.equal(today(new Date("2024-02-28T16:00:00Z")),day);
  assert.equal(today(new Date("2024-12-31T16:00:00Z")),"2025-01-01");
  assert.equal(days("2024-03-01","2024-02-28"),2);
  assert.equal(days(day,"2024-03-01"),-1);
});

test("recurring schedules retain month-end anchors and reject invalid list metadata", async () => {
  const next = load("../scheduled-bills/recurring-dates").getNextRecurringDate;
  assert.equal(next("2024-01-31","monthly",31),day);
  assert.equal(next(day,"monthly",31),"2024-03-31");
  assert.equal(next(day,"yearly",29),"2025-02-28");
  assert.equal(next("2024-11-30","quarterly",30),"2025-02-28");
  const api = load("../scheduled-bills/recurring-api");
  const rule = {book_id:bookId,id:requestId,template_id:claimId,created_by:employeeId,
    frequency:"monthly",start_date:day,next_due_date:day,end_date:null,completed_at:null,
    anchor_day:29,is_active:true,created_at:stamp,updated_at:stamp};
  reply = ()=>({data:[rule],count:1});
  assert.equal((await api.getRecurringRules(bookId)).length,1);
  for (const patch of [{frequency:"other"},{anchor_day:0},{book_id:claimId},
    {end_date:"2024-01-01"},{next_due_date:"2024-02-30"},{completed_at:"bad"}]) {
    reply = ()=>({data:[{...rule,...patch}],count:1});
    await assert.rejects(api.getRecurringRules(bookId));
  }
  reply = ()=>({data:[rule],count:2});
  await assert.rejects(api.getRecurringRules(bookId));
  await assert.rejects(api.generateRecurringBills(bookId,requestId),/DISABLED/);
});

test("7, 30 and 90 day forecasts reconcile overdue installments and conservative shortfalls", () => {
  const forecast = load("../cash-flow-forecast/forecast-engine").buildCashFlowForecast;
  const add = load("../financial-calendar/date-utils").addFinancialDays;
  const income = {bookId,id:claimId,type:"income",amountCents:100,paidCents:50,
    status:"partially_paid",dueDate:"2024-02-28"};
  for (const period of [7,30,90]) {
    const end = add(day,period-1);
    const expense = {...income,id:requestId,type:"expense",dueDate:end};
    const events = [income,expense,{...expense,id:employeeId,dueDate:add(day,period)}];
    const input = {period,today:day,openingBalanceCents:1,events,scenario:"expected"};
    const expected = forecast(input);
    assert.equal(expected.days.length,period);
    assert.equal(expected.overdueIncomeCents,50);
    assert.equal(expected.closingBalanceCents,1);
    assert.equal(expected.totalExpenseCents,50);
    const conservative = forecast({...input,scenario:"conservative"});
    assert.equal(conservative.firstShortfallDate,end);
    assert.equal(conservative.closingBalanceCents,-49);
    for (const patch of [{bookId:requestId},{id:claimId},{type:"other"},{paidCents:101}]) {
      assert.throws(()=>forecast({...input,events:[income,{...expense,...patch}]}));
    }
  }
});

test("budget thresholds differentiate warning, reached, and one cent over", () => {
  const {calculateBudgetUsage:usage} = load("../monthly-budgets/budget-engine");
  for (const [spent,health] of [[79,"normal"],[80,"warning"],[100,"reached"],[101,"exceeded"]]) {
    const value = usage(100,spent);
    assert.equal(value.health,health);
    assert.equal(value.exceededCents,Math.max(0,spent-100));
  }
});

test("budget overview reconciles categories, duplicate keys, months and optimistic versions", () => {
  const normalize = load("../monthly-budgets/snapshot").normalizeBudgetSnapshot;
  const overview = load("../monthly-budgets/overview").buildBudgetOverview;
  const month = "2024-02-01";
  const total = {id:claimId,book_id:bookId,budget_month:month,budget_scope:"total",category:"",
    updated_at:stamp,amount:"1.00"};
  const food = {...total,id:requestId,budget_scope:"category",category:"food",amount:"0.79"};
  const data = {book_id:bookId,budget_month:month,total_expense:"0.80",budgets:[total,food],
    expenses:[{category:"food",amount:"0.80"}]};
  const result = overview(normalize(data,bookId,month));
  assert.equal(result.warningCount,1);
  assert.equal(result.exceededCount,1);
  for (const patch of [{total_expense:1},{book_id:claimId},{budgets:[food,food]},
    {expenses:[{category:"food ",amount:0.8}]},{budgets:[{...food,updated_at:"2024-02-30T00:00:00Z"}]}]) {
    assert.throws(()=>normalize({...data,...patch},bookId,month));
  }
  const save = load("../monthly-budgets/save-input").prepareBudgetSave;
  const input = {bookId,month,category:"",scope:"total",amount:"0.1",expectedUpdatedAt:stamp};
  assert.equal(save(input).amount,"0.10");
  for (const patch of [{month:day},{amount:0.1},{expectedUpdatedAt:"2024-04-31T00:00:00Z"}]) {
    assert.throws(()=>save({...input,...patch}));
  }
});

test("fixed costs annualize before rounding, exclude inactive items, handle zero income", () => {
  const summary = load("../fixed-expenses/summary-engine").buildFixedExpenseSummary;
  const compare = load("../fixed-expenses/comparison-engine").compareFixedExpenseWithIncome;
  const item = {bookId,id:claimId,active:true,category:"rent",amountCents:1,frequency:"weekly"};
  const items = [item,{...item,id:requestId,frequency:"quarterly"},{...item,id:employeeId,active:false}];
  const result = summary(bookId,items);
  assert.equal(result.annualCents,56);
  assert.equal(result.monthlyCents,5);
  assert.equal(result.inactiveCount,1);
  assert.equal(compare(5,0).fixedExpensePercent,null);
  assert.equal(compare(5,4).hasShortfall,true);
  assert.equal(compare(5,5).hasShortfall,false);
  assert.throws(()=>summary(bookId,[item,item]));
  assert.throws(()=>summary(bookId,[{...item,bookId:employeeId}]));
});

test("approval batch rejects duplicate normalized IDs, invalid versions and malformed reasons", () => {
  const review = load("review-validation").prepareClaimReviewBatch;
  const item = {claimId,approvedCents:29,reason:"ok",expectedUpdatedAt:stamp};
  assert.equal(review(companyId,[item]).items[0].approvedCents,29);
  assert.throws(()=>review(companyId,[item,{...item,claimId:claimId.toUpperCase()}]),/DUPLICATE/);
  assert.throws(()=>review(companyId,Array(51).fill(item)),/BATCH/);
  for (const patch of [{reason:"a\0b"},{approvedCents:0,reason:" "},{approvedCents:0.1},
    {expectedUpdatedAt:"2024-02-30T00:00:00Z"}]) assert.throws(()=>review(companyId,[{...item,...patch}]));
});

test("claims reconcile approval, installments and historical visibility with valid submission dates", () => {
  const normalize = load("normalize").normalizeStaffClaim;
  const claim = {id:claimId,company_id:companyId,employee_id:employeeId,expense_date:day,
    category:"food",purpose:"meal",requested_cents:100,approved_cents:70,paid_cents:29,
    approval_status:"partially_approved",payment_status:"partially_paid",created_at:stamp,updated_at:stamp};
  assert.equal(normalize(claim,companyId).paidCents,29);
  for (const patch of [{approval_status:"approved"},{payment_status:"paid"},{paid_cents:71},
    {updated_at:"2024-02-30T00:00:00Z"},{purpose:"a\0b"}]) {
    assert.throws(()=>normalize({...claim,...patch},companyId));
  }
  const actor = {companyId,userId:employeeId,membershipStatus:"revoked",role:"employee"};
  assert.equal(load("permission-engine").canViewClaim(actor,{companyId,employeeId,
    approvalStatus:"submitted",submittedAt:"2024-02-30T00:00:00Z"}),false);
});

test("company list rejects invalid roles, currencies, duplicates and calendar dates", () => {
  const list = load("company-list-normalize").normalizeClaimCompanyList;
  const item = {id:companyId,name:"test",role:"owner",currency:"MYR",created_at:stamp};
  assert.equal(list({items:[item]})[0].role,"owner");
  assert.throws(()=>list({items:[item,item]}));
  for (const patch of [{role:"manager"},{currency:"USD"},{created_at:"2023-02-29T00:00:00Z"}]) {
    assert.throws(()=>list({items:[{...item,...patch}]}));
  }
});

test("claim JSON rejects malformed UTF-8, untrusted lengths, oversized streams and wrong media", async () => {
  const read = load("api-request").readClaimJson;
  const request = (body,headers={})=>new Request("https://example.invalid/",{
    method:"POST",headers:{"content-type":"application/json",...headers},body});
  assert.deepEqual(await read(request("{}")),{});
  await assert.rejects(read(request(new Uint8Array([255]))),SyntaxError);
  await assert.rejects(read(request("{")),SyntaxError);
  await assert.rejects(read(request("{}",{"content-type":"text/plain"})),/INVALID_CONTENT_TYPE/);
  await assert.rejects(read(request("{}",{"content-length":"524289"})),/TOO_LARGE/);
  await assert.rejects(read(request(" ".repeat(524289))),/TOO_LARGE/);
  const form = load("receipt-request").readClaimReceiptForm;
  await assert.rejects(form(request("abc",{"content-type":"multipart/form-data; boundary=x",
    "content-length":"3e0"})),/TOO_LARGE/);
});

const subscription = {plan:"free",currency:"MYR",internal:false,enforcement_enabled:true,
  personal_limit:1,personal_usage:1,family_limit:0,family_usage:0,commercial_limit:0,
  commercial_usage:0,storage_limit:104857600,claims:{company_limit:0,employee_limit:0}};
test("plan catalog retains book, member and claim workspace allocations", () => {
  const plans = load("../billing/config").BILLING_PLANS;
  const price = load("../billing/price-engine").getBillingPrice;
  for (const [code,monthly,annual,family,commercial,members,companies,seats] of [
    ["free",0,0,0,0,1,0,0],["plus",990,9900,1,1,3,1,5],["business",2990,29900,1,3,8,3,20]]) {
    const p = plans[code];
    assert.equal(price(code,"monthly").priceCents,monthly);
    assert.equal(price(code,"annual").priceCents,annual);
    assert.deepEqual([p.personalBooks,p.familyBooks,p.commercialBooks,p.membersPerBook,
      p.claimCompanies,p.claimEmployees],[1,family,commercial,members,companies,seats]);
  }
  assert.throws(()=>price(["free"],"monthly"));
});

test("commercial capacity shared by restaurant and business, downgrade does not mutate records", () => {
  const normalize = load("../billing/normalize").normalizeBillingSnapshot;
  const get = load("../billing/entitlement-engine").getBookEntitlement;
  const overages = load("../billing/downgrade-engine").getBillingOverages;
  const snapshot = Object.freeze(normalize({...subscription,commercial_usage:2}));
  for (const type of ["business","restaurant","personal","family"]) {
    assert.equal(get(snapshot,type).canCreate,false);
  }
  assert.equal(overages(snapshot).commercial,true);
  assert.equal(snapshot.commercialUsage,2);
  for (const patch of [{personal_limit:null},{commercial_usage:-1},{internal:"true"},
    {currency:"USD"},{claims:{company_limit:1,employee_limit:null}}]) {
    assert.throws(()=>normalize({...subscription,...patch}));
  }
});

test("add-on quantities and proration boundaries preserve catalog units", () => {
  const price = load("../billing/addon-price-engine").calculateAddonPrice;
  const prorate = load("../billing/proration").calculateProratedPrice;
  assert.equal(price("commercialBook",2).monthlyCents,1980);
  assert.equal(price("bookMember5",2).resourceQuantity,10);
  assert.equal(price("claimEmployee10",2).resourceQuantity,20);
  assert.equal(price("storage5GB",2).resourceQuantity,10*1024**3);
  for (const n of [-1,0,0.5,101]) assert.throws(()=>price("bookMember1",n));
  assert.throws(()=>price(["commercialBook"],1));
  assert.equal(prorate(990,0,7,0),990);
  assert.equal(prorate(990,0,7,6),142);
  assert.equal(prorate(990,0,7,7),0);
  assert.throws(()=>prorate(990,0,7,8));
});

test("billing read derives identity from server session and purchase providers stay closed", async () => {
  let user = null, calls = 0;
  mocks["@/lib/supabase/server"] = {createClient:async()=>({
    auth:{getUser:async()=>({data:{user}})},rpc:async(...args)=>{
      calls++;
      assert.deepEqual(args,["get_my_billing_snapshot"]);
      return {data:subscription};
    }
  })};
  const read = load("../billing/read-service").readMyBillingSnapshot;
  await assert.rejects(read(),/AUTH_REQUIRED/);
  assert.equal(calls,0);
  user = {id:employeeId};
  assert.equal((await read()).plan,"free");
  for (const provider of ["apple","google","web"]) {
    assert.equal(load("../billing/purchase-policy").isPurchaseProviderEnabled(provider),false);
  }
});

test("platform roles are explicit and dashboard remains unavailable", async () => {
  const has = load("../platform-admin/permissions").hasPlatformAdminPermission;
  const roles = {"security_admin":"view_security","billing_admin":"manage_billing",
    "analytics_viewer":"view_aggregates"};
  for (const permission of [...Object.values(roles),"manage_internal_entitlements"]) {
    assert.equal(has("platform_owner",permission),true);
    for (const [role,allowed] of Object.entries(roles)) assert.equal(has(role,permission),allowed===permission);
    for (const invalid of ["owner",["platform_owner"],"constructor"]) assert.equal(has(invalid,permission),false);
  }
  await assert.rejects(load("../platform-admin/auth").requirePlatformAdmin(),/ADMIN_DISABLED/);
});

test("aggregate analytics refuse exact amounts, individual fields and malformed bands", () => {
  const normalize = load("../platform-admin/analytics-normalize").normalizeAnalyticsPublications;
  const row = {period_month:"2024-02-01",cohort_code:"commercial",
    metric_code:"active_book_band",value_band:"30-49",published_at:stamp};
  assert.equal(normalize([row]).length,1);
  for (const patch of [{user_id:employeeId},{revenue:1},{value_band:["30-49"]},
    {metric_code:["active_book_band"]},{value_band:"1-5"},{published_at:"2023-02-29T00:00:00Z"}]) {
    assert.throws(()=>normalize([{...row,...patch}]));
  }
});

test("security events restrict payloads, chronology, duplicates and enum types", () => {
  const prepare = load("../platform-admin/security-event-validation").prepareSecurityEvent;
  const list = items=>load("../platform-admin/security-event-normalize").normalizeSecurityEventList({items});
  const event = prepare("session_invalid",requestId);
  assert.throws(()=>prepare("unknown",requestId));
  assert.throws(()=>prepare("session_invalid","arbitrary text"));
  const row = {...event,id:claimId,status:"open",created_at:stamp,last_seen_at:stamp,
    resolved_at:null,occurrence_count:1};
  assert.equal(list([row])[0].occurrenceCount,1);
  assert.throws(()=>list([row,{...row,id:claimId.toUpperCase()}]));
  for (const patch of [{severity:["warning"]},{source:["authentication"]},{status:["open"]},
    {status:"resolved",resolved_at:"2023-01-01T00:00:00Z"}]) assert.throws(()=>list([{...row,...patch}]));
});

test("security health never passes empty coverage, public buckets or missing RLS", () => {
  const check = load("../platform-admin/security-health").normalizePlatformSecurityHealth;
  const database = {checked_tables:1,missing_tables:0,rls_violations:0,anon_grant_violations:0,
    authenticated_grant_violations:0};
  const storage = {checked_buckets:1,missing_buckets:0,public_buckets:0,storage_rls_enabled:true};
  const run = patch=>check({database,storage:{...storage,...patch},checked_at:stamp});
  assert.equal(run({}).passed,true);
  for (const patch of [{checked_buckets:0},{public_buckets:1},{storage_rls_enabled:false}]) {
    assert.equal(run(patch).passed,false);
  }
  assert.throws(()=>run({missing_buckets:Number.MAX_SAFE_INTEGER,public_buckets:1}));
  const summary = load("../platform-admin/security-summary").normalizePlatformSecuritySummary;
  assert.throws(()=>summary({open:Number.MAX_SAFE_INTEGER,investigating:1,critical:0,high:0,last_24_hours:0}));
});

test("PIN password fallback rejects switched identities, MFA and unavailable assurance", async () => {
  let factors = [], nextLevel = "aal1";
  mocks["@/lib/supabase/server"] = {createClient:async()=>({auth:{
    getUser:async()=>({data:{user:{id:employeeId,email:"test@example.invalid"}}}),
    mfa:{listFactors:async()=>({data:{all:factors}}),
      getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:"aal1",nextLevel}})}
  }})};
  const check = load("../account-books/pin-reauth-security").canUsePasswordPinReauth;
  assert.equal(await check(employeeId),true);
  assert.equal(await check(requestId),false);
  factors = [{status:"verified"}];
  assert.equal(await check(employeeId),false);
  factors = [];
  nextLevel = "aal2";
  assert.equal(await check(employeeId),false);
});

test("invitation hash uses canonical random input and rejects malformed codes", async () => {
  mocks["node:crypto"] = await import("node:crypto");
  const api = load("invitation-token");
  const first = api.createClaimInvitationToken();
  assert.ok(api.hashClaimInvitationToken(first.token)===first.tokenHash);
  assert.ok(first.tokenHash!==api.createClaimInvitationToken().tokenHash);
  for (const value of ["","a".repeat(63),"G".repeat(64)]) assert.throws(()=>api.hashClaimInvitationToken(value));
});

const entry = {book_id:bookId,id:claimId,created_by:employeeId,fund_account_id:companyId,
  title:"sale",notes:"",category:"sales",amount:0.29,transaction_type:"income",
  transaction_date:day,is_deleted:false,created_at:stamp,updated_at:stamp};
test("transaction RPC mock separates write acknowledgement from row reads", async () => {
  const client = mocks["@/lib/supabase/client"].createClient();
  const calls = [];
  transactionRpcReply = (name, args) => {
    calls.push([name, args]);
    return {data:claimId};
  };
  try {
    reply = () => ({data:entry});
    const result = await client.rpc("mobile_create_transaction", {
      p_book_id:bookId,
      p_request_id:requestId
    });
    assert.equal(result.data,claimId);
    assert.equal(calls.length,1);
    assert.equal(calls[0][1].p_request_id,requestId);
    assert.equal((await client.from("account_transactions").single()).data.id,claimId);
  } finally {
    transactionRpcReply = undefined;
  }
});

test("transaction reads and writes verify amount, identity, account, version and date", async () => {
    notificationUser = {id:employeeId};
  const rpcCalls = [];
  transactionRpcReply = (name,args) => {
    assert.equal(name,"mobile_create_transaction");
    assert.equal(args.p_book_id,bookId);
    assert.equal(args.p_request_id,requestId);
    rpcCalls.push(args);
    return {data:claimId};
  };
  try {

const api = load("../transactions/api");
  reply = ()=>({data:{...entry,amount:"0.29"}});
  assert.equal((await api.createTransaction(entry, requestId)).amount,0.29);
  const update = version=>api.updateTransaction(bookId,claimId,{amount:0.29},version);
  assert.equal((await update(stamp)).id,claimId);
  await assert.rejects(update("2023-02-29T00:00:00Z"));
  for (const patch of [{book_id:claimId},{is_deleted:true},{amount:[0.29]},
    {amount:"29e-2"},{updated_at:"invalid"},{transaction_date:"2024-03-01"},
    {fund_account_id:requestId},{transaction_type:"expense"}]) {
    reply = ()=>({data:{...entry,...patch}});
    await assert.rejects(api.createTransaction(entry, requestId));
  }
  reply = ()=>({data:{...entry,id:employeeId}});
  await assert.rejects(update(stamp));
  for (const data of [null,[entry,entry],[{...entry,fund_account_id:"bad"}]]) {
    reply = ()=>({data});
    await assert.rejects(api.getTransactions(bookId,day));
  }
  reply = ()=>({error:{message:"ACCOUNTING_DATE_SETTLED"}});
  await assert.rejects(update(stamp),/ACCOUNTING_DATE_SETTLED/);

    reply = () => ({data:entry});
    await api.createTransaction(entry, requestId);
    await api.createTransaction(entry, requestId);
    assert.deepEqual(rpcCalls.at(-1),rpcCalls.at(-2));

    transactionRpcReply = () => ({data:null});
    await assert.rejects(
      api.createTransaction(entry, requestId),
      /UNCONFIRMED/
    );

    transactionRpcReply = () => ({data:employeeId});
    await assert.rejects(
      api.createTransaction(entry, requestId)
    );

    transactionRpcReply = () => ({data:claimId});
    reply = () => ({data:{...entry,created_by:requestId}});
    await assert.rejects(
      api.createTransaction(entry, requestId)
    );

    reply = () => ({data:entry});
    await assert.rejects(
      api.createTransaction(
        {...entry,notes:"x".repeat(1001)},
        requestId
      )
    );

    await assert.rejects(
      api.createTransaction(entry,"invalid")
    );
  } finally {
    transactionRpcReply = undefined;
  }
});

test("mobile writes reject invalid encoding, NUL, oversized streams and wrong JSON shape", async () => {
  const {readMutationBody:read,requireText} = load("../mobile-api/mutation-request");
  const make = (body,length)=>new Request("https://example.invalid/",{method:"POST",body,
    headers:{"content-type":"application/json",...(length?{"content-length":length}:{})}});
  assert.deepEqual(await read(make("{}")),{});
  for (const body of [new Uint8Array([123,34,255,34,58,49,125]),"[]","null"," ".repeat(16385)]) {
    await assert.rejects(read(make(body)),/INVALID_REQUEST/);
  }
  await assert.rejects(read(make("{}","16385")));
  assert.throws(()=>requireText("a\0b",4));
});

function mobileFixture() {
  const fixture = {data:null,second:{},calls:[],role:"owner"};
  const query = {select(){return this},eq(){return this},order(){return this},
    limit:async()=>({data:fixture.data,count:fixture.data.length}),maybeSingle:async()=>({data:fixture.data})};
  let n = 0;
  const access = async()=>({role:fixture.role,userId:employeeId,sessionId:claimId,
    supabase:{from:()=>query,rpc:async(name,args)=>{
      fixture.calls.push([name,args]);
      return {data:fixture.result};
    }},...(n++%2 ? fixture.second : {})});
  mocks["./book-access"] = {requireMobileBookAccess:access};
  mocks["./finance-access"] = {requireMobileFinanceAccess:access};
  return fixture;
}

test("mobile reads recheck identity, session and role before returning transactions and recovery state", async () => {
  const f = mobileFixture();
  const read = load("../mobile-api/transactions-read").readMobileTransactions;
  const tx = load("../mobile-api/transaction-request").readMobileTransactionRequest;
  const finance = load("../mobile-api/finance-request").readFinanceRequest;
  f.data = [entry];
  f.result = {bookId,requestId,status:"committed",transactionId:claimId,type:"transfer",date:day,resultId:claimId};
  assert.equal((await read({},bookId,day)).items[0].amountCents,29);
  assert.equal((await tx({},bookId,requestId)).status,"committed");
  assert.equal((await finance({},bookId,requestId,"transfer")).resultId,claimId);
  for (f.second of [{userId:bookId},{role:"staff"},{sessionId:requestId}]) {
    await assert.rejects(read({},bookId,day),/ACCESS_DENIED/);
    await assert.rejects(tx({},bookId,requestId),/ACCESS_DENIED/);
    await assert.rejects(finance({},bookId,requestId,"transfer"),/ACCESS_DENIED/);
  }
  f.second = {};
  f.role = "staff";
  for (f.data of [[entry,entry],[{...entry,created_by:requestId}],[{...entry,fund_account_id:"bad"}]]) {
    await assert.rejects(read({},bookId,day));
  }
  f.result = {bookId,requestId,status:"unconfirmed",transactionId:claimId};
  assert.deepEqual(await tx({},bookId,requestId),{bookId,requestId,status:"unconfirmed"});
});

test("mobile transfer and day settlement require correct result identity, cents and version", async () => {
  const f = mobileFixture();
  const send = load("../mobile-api/fund-transfer-write").createMobileTransfer;
  const settle = load("../mobile-api/settlement-write").settleMobileDay;
  const base = {bookId,requestId,date:day};
  const input = {...base,fromAccountId:companyId,toAccountId:claimId,amountCents:29,notes:""};
  f.result = transfer;
  assert.equal((await send({},input)).transferId,requestId);
  assert.equal(f.calls[0][1].p_request_id,requestId);
  for (const patch of [{id:"bad"},{amount:[0.29]},{amount:0.3},{book_id:claimId},{is_deleted:true}]) {
    f.result = {...transfer,...patch};
    await assert.rejects(send({},input),/UNCONFIRMED/);
  }
  await assert.rejects(send({},{...input,toAccountId:companyId.toUpperCase()}),/INVALID_REQUEST/);
  f.result = {...base,settlementId:claimId,version:1};
  assert.equal((await settle({},base)).version,1);
  for (const patch of [{requestId:companyId},{date:"2024-03-01"},{version:0},{settlementId:"bad"}]) {
    f.result = {...base,settlementId:claimId,version:1,...patch};
    await assert.rejects(settle({},base),/UNCONFIRMED/);
  }
});

test("mobile staff delete never dispatches for foreign, stale or deleted rows", async () => {
  const f = mobileFixture();
  f.role = "staff";
  f.result = true;
  const remove = load("../mobile-api/transaction-delete").deleteMobileTransaction;
  const input = {bookId,transactionId:claimId};
  for (const patch of [{created_by:companyId},{id:requestId},{book_id:claimId},{is_deleted:true}]) {
    f.data = {...entry,...patch};
    await assert.rejects(remove({},input),/ACCESS_DENIED/);
  }
  assert.equal(f.calls.length,0);
  f.data = entry;
  assert.deepEqual(await remove({},input),input);
});

test("mobile fund lists reject duplicate accounts, invalid temporary scope, and mirrored transfers", async () => {
  const f = mobileFixture();
  const accounts = load("../mobile-api/fund-accounts-read").readMobileFundAccounts;
  const transfers = load("../mobile-api/fund-transfers-read").readMobileFundTransfers;
  f.data = [account];
  assert.equal((await accounts({},bookId,day)).items[0].accountType,"cash");
  for (f.data of [[account,account],[{...account,account_scope:"temporary"}],
    [{...account,sort_order:-1}],[{...account,account_type:"other-invalid"}]]) {
    await assert.rejects(accounts({},bookId,day));
  }
  f.data = [transfer];
  assert.equal((await transfers({},bookId,day)).items[0].amountCents,29);
  for (f.data of [[transfer,transfer],[{...transfer,to_account_id:companyId.toUpperCase()}]]) {
    await assert.rejects(transfers({},bookId,day));
  }
});

test("mobile settlement checks timestamps, signed net, date and count", async () => {
  const f = mobileFixture();
  const get = load("../mobile-api/settlements-read").readMobileSettlement;
  const row = {...settlement,transaction_count:2,settled_at:stamp,updated_at:stamp};
  f.data = row;
  assert.equal((await get({},bookId,day)).settlement.netCents,-20);
  for (const patch of [{updated_at:"bad"},{net_income:0},{transaction_count:-1},
    {settlement_date:"2024-03-01"},{settled_at:"2024-02-30T00:00:00Z"}]) {
    f.data = {...row,...patch};
    await assert.rejects(get({},bookId,day));
  }
});

test("mobile finance route rejects repeated or extra parameters, sanitizes errors, and disables caching", async () => {
  mocks["next/server"] = {NextResponse:Response};
  mocks["./config"] = {isMobileApiEnabled:()=>true};
  const route = load("../mobile-api/finance-read-route").createFinanceReadRoute;
  delete mocks["./config"];
  let calls = 0;
  const get = route(async()=>{calls++; throw Error("internal detail");});
  const request = suffix=>new Request("https://example.invalid/?bookId="+bookId+"&date="+day+suffix);
  for (const extra of ["&date="+day,"&bookId="+bookId,"&userId="+employeeId]) {
    assert.equal((await get(request(extra))).status,400);
  }
  assert.equal(calls,0);
  const response = await get(request(""));
  assert.equal(response.status,503);
  assert.deepEqual(await response.json(),{success:false,code:"UNAVAILABLE"});
  assert.match(response.headers.get("cache-control"),/no-store/);
  assert.equal(response.headers.get("vary"),"Authorization");
});

test("cleartext requests never reach mobile auth and bearer grammar stays strict", async () => {
  mocks["@supabase/supabase-js"] = {createClient:()=>assert.fail("unexpected client")};
  const actor = load("../mobile-api/actor").getMobileActor;
  await assert.rejects(actor(new Request("http://example.invalid/")),/MOBILE_UNAUTHORIZED/);
  const token = load("../mobile-api/token").readMobileBearer;
  for (const invalid of [null,"Basic example","Bearer a.b","Bearer a.b.c extra","Bearer "+"x".repeat(8192)]) {
    assert.equal(token(invalid),null);
  }
});

const fileRow = {id:requestId,transaction_id:claimId,uploaded_by:employeeId,file_name:"sample.pdf",
  storage_path:[employeeId,bookId,claimId,requestId].join("/"),mime_type:"application/pdf",file_size:8,
  is_deleted:false,deleted_at:null,deleted_by:null,created_at:stamp};
test("transaction attachment lists bind uploader, book, transaction and object", async () => {
  const list = load("../attachments/api").getAttachments;
  const read = ()=>list(bookId,claimId);
  reply = ()=>({data:[fileRow]});
  assert.equal((await read()).length,1);
  await assert.rejects(list(companyId,claimId));
  for (const data of [null,[fileRow,fileRow],...[{uploaded_by:companyId},{transaction_id:companyId},
    {storage_path:"other"},{is_deleted:true},{deleted_by:employeeId},{file_name:".."},
    {file_size:0},{mime_type:"text/html"}].map(p=>[{...fileRow,...p}])]) {
    reply = ()=>({data});
    await assert.rejects(read());
  }
});

test("preview requires HTTPS and rechecks attachment visibility after signing", async () => {
  const preview = ()=>load("../attachments/api").getAttachmentPreviewUrl(bookId,claimId,requestId);
  let reads;
  let url = "https://example.invalid/private";
  reply = ()=>reads.shift();
  sign = async (path,expiry)=>{
    assert.equal(path,fileRow.storage_path);
    assert.equal(expiry,60);
    return {data:{signedUrl:url}};
  };
  reads = [{data:fileRow},{data:null}];
  await assert.rejects(preview(),/NOT_FOUND/);
  reads = [{data:fileRow},{data:fileRow}];
  assert.equal(await preview(),url);
  url = "http://example.invalid/private";
  reads = [{data:fileRow},{data:fileRow}];
  await assert.rejects(preview(),/PREVIEW_FAILED/);
});

test("upload and removal reject ambiguous acknowledgements", async () => {
  const api = load("../attachments/api");
  const upload = ()=>api.uploadAttachment(bookId,claimId,new File(["%PDF-1.4"],"sample.pdf",{type:"application/pdf"}));
  reply = {attachment:[fileRow]};
  assert.equal((await upload()).id,requestId);
  for (const attachment of [[fileRow,fileRow],{...fileRow,file_size:9},{...fileRow,transaction_id:bookId}]) {
    reply = {attachment};
    await assert.rejects(upload());
  }
  reply = {success:true,attachmentId:claimId};
  await assert.rejects(api.removeAttachment(requestId));
  reply = {success:true,attachmentId:requestId};
  await api.removeAttachment(requestId);
});

test("notification settings enforce ownership, explicit hours and exact save confirmation", async () => {
  const api = load("../notifications/api");
  notificationUser = {id:employeeId};
  reply = ()=>({data:null});
  const {owner,settings} = await api.getNotificationSettings();
  assert.equal(owner,employeeId);
  assert.equal(settings.push_enabled,false);
  for (const patch of [{user_id:bookId},{payment_reminders:0},{reminder_hour:24},
    {settlement_hour:0.5},{language:"invalid"}]) {
    reply = ()=>({data:{...settings,user_id:employeeId,...patch}});
    await assert.rejects(api.getNotificationSettings());
  }
  let dispatched = 0;
  reply = ()=>{dispatched++;return {data:settings};};
  await assert.rejects(api.saveNotificationSettings({...settings,push_enabled:true},owner),/DISABLED/);
  notificationUser = {id:requestId};
  await assert.rejects(api.saveNotificationSettings(settings,owner));
  assert.equal(dispatched,0);
  notificationUser = {id:employeeId};
  assert.deepEqual(await api.saveNotificationSettings(settings,owner),settings);
  await assert.rejects(api.saveNotificationSettings({...settings,reminder_hour:23},owner),/SAVE_FAILED/);
});

test("notification rows reject impossible read and creation dates", async () => {
  notificationUser = {id:employeeId};
  const row = {id:claimId,user_id:employeeId,notification_type:"system",book_id:null,
    source_id:null,created_at:stamp,read_at:null};
  for (const key of ["read_at","created_at"]) {
    reply = ()=>({data:[{...row,[key]:"2024-04-31T00:00:00Z"}]});
    await assert.rejects(load("../notifications/api").getNotifications(),/INVALID_NOTIFICATION_LIST/);
  }
});

test("device list projects safe fields and rejects duplicate, invalid and stale metadata", async () => {
  const api = load("../notifications/device-api");
  const row = {id:requestId,device_name:"sample",platform:"android",is_active:false,
    created_at:stamp,last_seen_at:stamp};
  reply = {data:[{...row,extra:"omit"}]};
  assert.deepEqual(await api.getNotificationDevices(),[row]);
  for (const data of [[row,row],null,...[{device_name:"a\0b"},{platform:"unknown"},
    {is_active:1},{last_seen_at:"2023-01-01T00:00:00Z"}].map(p=>[{...row,...p}])]) {
    reply = {data};
    await assert.rejects(api.getNotificationDevices());
  }
  for (const data of [null,false,[1],"1e1",-1]) {
    reply = {data};
    await assert.rejects(api.disableAllNotificationDevices());
  }
  reply = {data:"2"};
  assert.equal(await api.disableAllNotificationDevices(),2);
  await assert.rejects(api.disableNotificationDevice([requestId]));
  await assert.rejects(load("../notifications/api").markNotificationRead("invalid"));
});

test("delivery validates the entire batch before dispatch and never sends to ambiguous targets", async () => {
  let enabled = false, sent = 0, batch;
  mocks["./push-feature-server"] = {isPushDeliveryEnabled:()=>enabled};
  mocks["./push-sender"] = {sendReminderPush:async()=>{sent++;}};
  mocks["@/lib/supabase/admin"] = {createAdminClient:()=>({rpc:async name=>({
    data:name==="prepare_notification_delivery_batch"?batch:[{},{}]
  })})};
  const run = load("../notifications/delivery-batch").runNotificationDeliveryBatch;
  assert.equal((await run()).disabled,true);
  enabled = true;
  const claim = {delivery_id:claimId,delivery_claim_token:requestId};
  for (batch of [[claim,claim],[claim,null],[claim,{...claim,delivery_id:"bad"}],Array(21).fill(claim)]) {
    await assert.rejects(run());
  }
  batch = [claim];
  assert.equal((await run()).failed,1);
  assert.equal(sent,0);
  enabled = false;
});

test("preview matches the prepared payment without rounding away the final cent", () => {
  const {previewClaimPayment:preview} = load("payment-validation");
  for (const [amount,total] of [["0.01",2],["12.05",1205],["999999999.98",99999999999]]) {
    const result = preview(amount,total);
    assert.equal(result.error,null);
    assert.equal(result.remainingCents,total-prepare({...payment,amount}).p_amount_cents);
  }
  assert.equal(preview("0.02",1).error,"exceeds");
  for (const value of ["","0","1.001","-1","1e2","1,00"]) assert.equal(preview(value,100).error,"format");
});

test("company-facing claim list requires a real submission timestamp and never returns drafts", () => {
  const list = load("claim-list-normalize").normalizeClaimList;
  const row = {id:claimId,company_id:companyId,employee_id:employeeId,expense_date:day,
    category:"food",purpose:"meal",requested_cents:100,approved_cents:0,paid_cents:0,
    approval_status:"submitted",payment_status:"not_payable",created_at:stamp,updated_at:stamp,
    submitted_at:stamp,decision_reason:null};
  const check = patch=>list({company_id:companyId,items:[{...row,...patch}],limit:20,offset:0},
    {companyId,limit:20,offset:0});
  assert.equal(check({})[0].submittedAt,stamp);
  for (const patch of [{approval_status:"draft"},{submitted_at:null},{company_id:bookId},
    {submitted_at:"2024-02-30T00:00:00Z"}]) assert.throws(()=>check(patch));
});
