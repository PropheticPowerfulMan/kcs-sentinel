import test from "node:test";
import assert from "node:assert/strict";
import { verifyPunch } from "./staff-proof.js";
const person = {id:"fixture",kind:"TEACHER" as const,email:"teacher@example.test",fullName:"Teacher"};
const input={person,people:[person],nexus:"https://school.example.test",password:"fixture-only"};
test("staff must supply their own credential", async()=>{
  for(const kind of ["TEACHER","STAFF"] as const) {
    assert.equal(await verifyPunch({...input,person:{...person,kind},password:""}),"password");
  }
});
test("non-staff movement remains separate",async()=>{
  for (const kind of ["PARENT","STUDENT"] as const)
    assert.equal(await verifyPunch({...input,person:{...person,kind},password:""}),"not_required");
});
test("ambiguous directory fails before authentication",async()=>{
  assert.equal(await verifyPunch({...input,people:[person,{...person,id:"other"}]}),"unlinked");
});
test("only explicit verification for the directory identity is accepted", async()=>{
  let calls=0;
  assert.equal(await verifyPunch(input,async (url,init)=>{
    calls++;
    const body=JSON.parse(String(init?.body));
    assert.equal(body.identifier,person.email);
    assert.equal(body.personId,person.id);
    assert.equal(body.purpose,"STAFF_MOVEMENT");
    assert.equal(new Headers(init?.headers).has("authorization"),false);
    return Response.json({data:{verified:true}});
  }),"verified");
  assert.equal(calls,1);
  assert.equal(await verifyPunch(input,async()=>Response.json({data:{user:{}}})),"unavailable");
});
test("decline, MFA, throttling and network failures never verify",async()=>{
  for (const [status,expected] of [[401,"password"],[403,"password"],[428,"factor"],[429,"limited"],[503,"unavailable"]] as const)
    assert.equal(await verifyPunch(input,async()=>new Response("",{status})),expected);
  assert.equal(await verifyPunch(input,async()=>{throw new Error("offline")}),"unavailable");
});
