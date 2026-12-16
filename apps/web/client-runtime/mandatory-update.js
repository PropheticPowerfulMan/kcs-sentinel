(()=>{
'use strict';
const script=document.currentScript;if(!script)return;
const app=script.dataset.kcsUpdateApp,version=script.dataset.kcsUpdateVersion;
const scope=new URL(script.dataset.kcsUpdateScope||'./',script.src);
if(!app||!version||scope.origin!==location.origin||!location.pathname.startsWith(scope.pathname))return;
const key='__kcsMandatoryUpdate_'+app;if(window[key])return;
let available=false,busy=0,dirty=false,revision=0,grace=null,overlay=null,notice=null,ack=null,message=null,update=null,lastCheck=0,checking=false,updating=false;
const originals=new Map();const nativeFetch=window.fetch?.bind(window);
const language=()=>document.documentElement.lang.toLowerCase().startsWith('fr')?'fr':'en';
const tr=(fr,en)=>language()==='fr'?fr:en;
const queueCount=()=>{if(app!=='KCS_EDUPAY')return 0;try{return JSON.parse(localStorage.getItem('edupay_offline_mutation_queue_v1')||'[]').length||0}catch{return 0}};
const pending=()=>busy;
function restore(){for(const [node,inert]of originals)if(node.isConnected)node.inert=inert;originals.clear()}
function blocked(){if(!overlay)return;for(const node of document.body.children)if(node!==overlay&&node!==notice&&!['SCRIPT','STYLE'].includes(node.tagName)){if(!originals.has(node))originals.set(node,Boolean(node.inert));node.inert=true}}
function render(){if(!overlay)return;overlay.querySelector('h2').textContent=tr('Mise à jour obligatoire','Update required');ack.parentElement.querySelector('span').textContent=tr('J’ai enregistré mes modifications ou protégé mon brouillon.','I have saved my changes or protected my draft.');overlay.querySelector('[data-protect-work]').textContent=tr('Enregistrer mon travail d’abord','Save my work first');message.textContent=pending()?tr('Une opération ou une synchronisation est en cours. Elle doit se terminer avant la mise à jour.','An operation or synchronization is in progress. It must finish before updating.'):queueCount()?tr('Des opérations hors connexion sont déjà conservées sur cet appareil. Vérifiez leur protection avant la mise à jour. Elles ne seront pas supprimées.','Offline operations are already stored on this device. Check that they are protected before updating; they will not be deleted.'):dirty?tr('Des modifications sont en cours. Enregistrez-les ou protégez votre brouillon avant de confirmer la mise à jour.','There are changes in progress. Save them or protect your draft before confirming the update.'):tr('Cette version doit être actualisée pour continuer à utiliser votre application. Vos données enregistrées restent conservées.','Update this version to continue using your application. Your saved data is preserved.');ack.parentElement.hidden=!(dirty||queueCount());update.disabled=Boolean(pending())||updating||((dirty||queueCount())&&!ack.checked)||!navigator.onLine;update.textContent=updating?tr('Mise à jour…','Updating…'):tr('Mettre à jour maintenant','Update now');overlay.querySelector('[data-protect-work]').hidden=!(dirty||queueCount())||updating;}
function closeForSaving(){clearTimeout(grace);restore();if(overlay.open){if(typeof overlay.close==='function')overlay.close();else overlay.removeAttribute('open')}overlay.hidden=true;notice.hidden=false;notice.querySelector('span').textContent=tr('Mise à jour obligatoire · enregistrez votre travail puis actualisez.','Update required · save your work, then update.');grace=setTimeout(show,60000)}
function show(){
 if(!available||!overlay||!document.body)return
 clearTimeout(grace);grace=null
 if(!overlay.isConnected)document.body.append(overlay)
 if(!notice.isConnected)document.body.append(notice)
 notice.hidden=true;overlay.hidden=false
 if(!overlay.open){
  if(typeof overlay.showModal==='function')overlay.showModal()
  else overlay.setAttribute('open','')
 }
 blocked();render()
 if(!overlay.contains(document.activeElement))update.focus({preventScroll:true})
}
async function withDeadline(promise,ms){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('TIMEOUT')),ms)})])}finally{clearTimeout(timer)}}
async function apply(){if(pending()||updating||!navigator.onLine||((dirty||queueCount())&&!ack.checked))return;updating=true;render();try{
 const before=new CustomEvent('kcs:before-update',{cancelable:true,detail:{app,scope:scope.pathname}});if(!dispatchEvent(before)){updating=false;closeForSaving();return}
 if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.getRegistration(scope.href);if(reg&&reg.scope===scope.href){await withDeadline(reg.update(),15000);const worker=reg.installing;if(worker&&!['installed','activated','redundant'].includes(worker.state))await withDeadline(new Promise(resolve=>{worker.addEventListener('statechange',()=>{if(['installed','activated','redundant'].includes(worker.state))resolve()})}),20000);if(reg.waiting){const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));for(const type of ['SKIP_WAITING','ACTIVATE_JURY_UPDATE','ACTIVATE_UPDATE'])reg.waiting.postMessage({type});await withDeadline(changed,10000)}}}
 if(pending())throw Error('PENDING_OPERATION');location.reload();
 }catch{updating=false;render();message.textContent=tr('La mise à jour n’a pas abouti. Vérifiez la connexion puis réessayez. Vos opérations en cours ne sont pas supprimées.','The update did not complete. Check the connection and retry. Pending work has not been deleted.')}}
function mount(){
 const style=document.createElement('style');style.textContent=`.kcs-required-update[hidden],.kcs-required-banner[hidden]{display:none!important}.kcs-required-update{position:fixed!important;inset:0!important;margin:0!important;border:0!important;width:100vw!important;max-width:100vw!important;height:100vh!important;height:100dvh!important;max-height:100dvh!important;z-index:2147483600!important;display:grid!important;place-items:center!important;padding:max(16px,env(safe-area-inset-top)) 16px;background:#081b31c9;backdrop-filter:blur(9px);font-family:system-ui,sans-serif;color:#183d54;box-sizing:border-box}.kcs-required-card{box-sizing:border-box;width:min(520px,100%);max-height:88vh;max-height:88dvh;overflow:auto;background:#e7edef;border:1px solid #aabfcb;border-top:5px solid #b9a06a;border-radius:25px;padding:30px;box-shadow:0 25px 100px #0007;text-align:center}.kcs-required-mark{width:60px;height:60px;display:grid;place-items:center;margin:0 auto 17px;background:#d3e4e8;border:1px solid #98b9c7;border-radius:19px;font-size:29px;color:#20556d}.kcs-required-card h2{font-size:24px;font-weight:800;line-height:1.25;margin:0 0 13px;color:inherit}.kcs-required-card p{font-size:14px;line-height:1.7;margin:12px 0;color:inherit}.kcs-required-card small{font-size:10px;font-weight:750;letter-spacing:.12em;display:block;margin-bottom:9px}.kcs-required-card label{display:flex;align-items:flex-start;gap:9px;text-align:left;font-size:12px;line-height:1.6;margin:18px 0}.kcs-required-card label[hidden]{display:none!important}.kcs-required-card input{width:18px;height:18px;flex-shrink:0;margin:2px 0;accent-color:#24546b}.kcs-required-card button,.kcs-required-banner button{border:1px solid #53788c;border-radius:12px;min-height:46px;padding:12px 16px;font-size:13px;font-weight:800;cursor:pointer;background:#1d465d;color:#f3f8fa}.kcs-required-card button{width:100%;margin-top:9px}.kcs-required-card button[data-protect-work]{background:transparent;color:inherit}.kcs-required-card button:disabled{opacity:.5;cursor:wait}.kcs-required-card button:focus-visible,.kcs-required-banner button:focus-visible{outline:3px solid #b79b57;outline-offset:3px}.kcs-required-banner{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483599;display:flex;align-items:center;justify-content:center;gap:12px;padding:12px;background:#183c52;color:#f1f7f9;border:1px solid #b9a06a;border-radius:16px;box-shadow:0 8px 40px #0005;font:12px/1.5 system-ui}.dark .kcs-required-card,[data-theme=dark] .kcs-required-card,body.dark .kcs-required-card{background:#17364c;color:#e0edf6;border-color:#466a81;border-top-color:#c6ae76}.dark .kcs-required-mark,[data-theme=dark] .kcs-required-mark{background:#234a60;color:#c7e1ed;border-color:#527489}@media(max-width:480px){.kcs-required-card{padding:23px 19px;border-radius:21px}.kcs-required-card h2{font-size:21px}.kcs-required-card p{font-size:13px}.kcs-required-banner{flex-wrap:wrap;gap:7px;padding:10px}}`;
 document.head.append(style);overlay=document.createElement('dialog');overlay.className='kcs-required-update';overlay.setAttribute('aria-labelledby','kcs-required-title');overlay.setAttribute('aria-describedby','kcs-required-description');overlay.setAttribute('aria-modal','true');overlay.dataset.nexusDialogPreserve='true';overlay.dataset.siteExclude='true';overlay.addEventListener('cancel',event=>event.preventDefault());overlay.hidden=true;overlay.innerHTML='<section class="kcs-required-card" tabindex="-1"><div class="kcs-required-mark" aria-hidden="true">&#x21bb;</div><small>KCS ORBIT ECOSYSTEM</small><h2 id="kcs-required-title"></h2><p id="kcs-required-description"></p><label hidden><input type="checkbox"><span></span></label><button type="button" data-kcs-no-processing="true" data-apply-update></button><button type="button" data-kcs-no-processing="true" data-protect-work></button></section>';
 overlay.querySelector('h2').textContent=tr('Mise à jour obligatoire','Update required');ack=overlay.querySelector('input');ack.parentElement.querySelector('span').textContent=tr('J’ai enregistré mes modifications ou protégé mon brouillon.','I have saved my changes or protected my draft.');message=overlay.querySelector('p');update=overlay.querySelector('[data-apply-update]');update.addEventListener('click',()=>void apply());ack.addEventListener('change',render);const protect=overlay.querySelector('[data-protect-work]');protect.textContent=tr('Enregistrer mon travail d’abord','Save my work first');protect.addEventListener('click',closeForSaving);
 notice=document.createElement('div');notice.className='kcs-required-banner';notice.hidden=true;notice.innerHTML='<span role="status"></span><button type="button" data-kcs-no-processing="true"></button>';notice.querySelector('button').textContent=tr('Mettre à jour','Update');notice.querySelector('button').onclick=show;document.body.append(overlay,notice);
 overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation()}if(event.key==='Tab'){const all=[...overlay.querySelectorAll('button:not(:disabled),input')].filter(node=>!node.closest('[hidden]'));if(!all.length){event.preventDefault();return}const first=all[0],last=all[all.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
 const trackInput=event=>{const node=event.target;if(!(node instanceof Element)||node.closest('.kcs-required-update,.kcs-required-banner')||node.matches('input[type=password],input[type=search],[autocomplete=one-time-code]'))return;if(!node.matches('input,textarea,select,[contenteditable=true]')&&!node.closest('form,table,[data-gradebook-grid],[contenteditable=true]'))return;dirty=true;revision++;ack.checked=false;render()};document.addEventListener('input',trackInput,true);document.addEventListener('change',trackInput,true);
 document.addEventListener('click',event=>{if(!available||!overlay.hidden)return;const target=event.target;if(!(target instanceof Element)||target.closest('.kcs-required-banner'))return;const control=target.closest('a,nav button,aside button');if(control&&!/save|enregistr|submit|soumet|cancel|annul/i.test(control.textContent||'')){event.preventDefault();event.stopImmediatePropagation();show()}},true);
 const begin=()=>{busy++;render();return revision},finish=(started,ok)=>{busy=Math.max(0,busy-1);/* A transport success alone does not prove every form field was saved. */render();if(available&&overlay.hidden&&!dirty&&!busy)show()};
 if(nativeFetch)window.fetch=(input,options)=>{const method=String(options?.method||(input instanceof Request?input.method:'GET')).toUpperCase();if(['GET','HEAD','OPTIONS'].includes(method))return nativeFetch(input,options);const started=begin();return nativeFetch(input,options).then(response=>{finish(started,response.ok);return response},error=>{finish(started,false);throw error})};
 if(window.XMLHttpRequest){const proto=XMLHttpRequest.prototype,open=proto.open,send=proto.send;proto.open=function(method,...args){this.__kcsWrite=!['GET','HEAD','OPTIONS'].includes(String(method).toUpperCase());return open.call(this,method,...args)};proto.send=function(...args){if(!this.__kcsWrite)return send.apply(this,args);const started=begin();this.addEventListener('loadend',()=>finish(started,this.status>=200&&this.status<400),{once:true});try{return send.apply(this,args)}catch(error){finish(started,false);throw error}}}
 // Some dashboards replace portals when navigating. Keep the update gate above them.
 const recover=()=>{
  if(!available||grace||updating||document.visibilityState==='hidden')return
  if(!overlay.isConnected||!overlay.open||overlay.hidden)show()
  else blocked()
 }
 overlay.addEventListener('close',()=>queueMicrotask(recover))
 const observer=new MutationObserver(recover)
 observer.observe(document.body,{childList:true})
 observer.observe(overlay,{attributes:true,attributeFilter:['open','hidden']})
 const resume=()=>{if(document.visibilityState!=='hidden'){recover();render();void check(true)}}
 addEventListener('online',resume);addEventListener('offline',render)
 document.addEventListener('visibilitychange',resume)
 addEventListener('pageshow',event=>{if(event.persisted)resume()})
 addEventListener('focus',()=>{recover();void check()})
 navigator.serviceWorker?.addEventListener('controllerchange',resume)
 setInterval(()=>{recover();void check()},30000)
 void check(true)
}
let recheck=false
async function check(force=false){
 if(!nativeFetch||!navigator.onLine||document.visibilityState==='hidden'||updating)return
 if(checking){if(force)recheck=true;return}
 if(!force&&Date.now()-lastCheck<3000)return
 lastCheck=Date.now();checking=true
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000)
 try{
  const url=new URL('app-version.json',scope)
  url.searchParams.set('t',String(Date.now()))
  const response=await nativeFetch(url,{cache:'no-store',credentials:'omit',signal:controller.signal})
  if(!response.ok)return
  const data=await response.json()
  if(data.app!==app||typeof data.scope!=='string'||new URL(data.scope,script.src).href!==scope.href||
      typeof data.id!=='string'||!/^[a-f0-9]{20}$/.test(data.id))return
  // A release that has been rolled back must not trap users on the version already running.
  if(data.id===version||data.mandatory===false){
   if(available){
    available=false;clearTimeout(grace);grace=null;restore()
    if(overlay.open&&typeof overlay.close==='function')overlay.close()
    overlay.removeAttribute('open');overlay.hidden=true;notice.hidden=true
   }
   return
  }
  available=true
  if(!grace&&!updating&&document.visibilityState!=='hidden')show()
 }catch{/* No verified change: leave online work and offline drafts alone. */}
 finally{
  clearTimeout(timer);checking=false
  if(recheck){recheck=false;void check(true)}
 }
}
window[key]={app,scope:scope.pathname,check:()=>check(true)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
