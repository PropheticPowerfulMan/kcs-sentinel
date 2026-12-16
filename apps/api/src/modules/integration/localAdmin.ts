import {createHash, scrypt, timingSafeEqual} from 'node:crypto'

// Single non-Orbit administrator for attendance only. No built-in username or password.
const subject='sentinel-local-administrator'
const policy={N:32768,r:8,p:3,maxmem:64*1024*1024}
let busy=false
let failures=0
let firstFailure=0
let unlock=0
function current(){
  const account=process.env.SENTINEL_LOCAL_ADMIN_EMAIL?.trim().toLowerCase()
  const record=process.env.SENTINEL_LOCAL_ADMIN_SCRYPT
  if(!account||!record||!/^[0-9a-f]{32}:[0-9a-f]{64}$/.test(record))return null
  const [salt,key]=record.split(':')
  const version=createHash('sha256').update(account+':'+record).digest('hex')
  return {account,salt:Buffer.from(salt,'hex'),key:Buffer.from(key,'hex'),version}
}
export function validLocalSession(session:{sub?:string,role?:string,localVersion?:string}){
  if(session.sub!==subject)return undefined
  const c=current()
  return !!c && session.role==='school_admin' && session.localVersion===c.version
}
export async function localAdmin(identifier:string,password:string) {
  const c=current()
  if(!c||identifier.trim().toLowerCase()!==c.account)return null
  const now=Date.now()
  if(busy||now<unlock)return {error:429} as const
  if(now-firstFailure>=900000){firstFailure=now;failures=0}
  busy=true
  try{
    const value=await new Promise<Buffer>((resolve,reject)=>{
      scrypt(password,c.salt,32,policy,(err,key)=>err?reject(err):resolve(key))
    })
    if(!timingSafeEqual(value,c.key)){
      if(++failures>=5)unlock=Date.now()+900000
      return {error:401} as const
    }
    failures=0
    return {session:{sub:subject,personId:subject,role:'school_admin',fullName:'Administration Sentinel'},version:c.version} as const
  }finally{busy=false}
}
