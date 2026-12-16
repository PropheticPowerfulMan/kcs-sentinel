import assert from 'node:assert/strict'
import {test} from 'node:test'
import {randomBytes,scryptSync} from 'node:crypto'
import {localAdmin,validLocalSession} from '../dist/modules/integration/localAdmin.js'

test('attendance-only manager must be configured, isolated, revocable and rate limited', async () => {
  const mail='attendance@example.test'
  const salt=randomBytes(16)
  const password=randomBytes(28).toString('hex')
  delete process.env.SENTINEL_LOCAL_ADMIN_EMAIL
  delete process.env.SENTINEL_LOCAL_ADMIN_SCRYPT
  assert.equal(await localAdmin(mail,password),null)
  assert.equal(validLocalSession({sub:'configured-superadmin'}),undefined)
  process.env.SENTINEL_LOCAL_ADMIN_EMAIL=mail
  const hash=scryptSync(password,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024})
  process.env.SENTINEL_LOCAL_ADMIN_SCRYPT=salt.toString('hex')+':'+hash.toString('hex')
  assert.equal(await localAdmin('superadmin@example.test',password),null)
  const result=await localAdmin(mail.toUpperCase(),password)
  assert.equal(result.session.role,'school_admin')
  assert.equal(validLocalSession(result.session),false)
  const token={...result.session,localVersion:result.version}
  assert.equal(validLocalSession(token),true)
  assert.equal(validLocalSession({...token,role:'super_admin'}),false)
  for(let i=0;i<5;i++)assert.equal((await localAdmin(mail,'incorrect')).error,401)
  assert.equal((await localAdmin(mail,password)).error,429)
  assert.equal(await localAdmin('other@example.test',password),null)
  delete process.env.SENTINEL_LOCAL_ADMIN_SCRYPT
  assert.equal(validLocalSession(token),false)
})
