window.PilotStore=(()=>{
const base='https://pilot-community-production.up.railway.app/'
let token=sessionStorage.getItem('hp.session')||'',name='',state={},pending=Promise.resolve()
const guest=()=>JSON.parse(localStorage.getItem('hp.guest')||'{}')
async function api(op,data={},auth=token){
 const res=await fetch(base+op,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(15000)})
 const r=await res.json()
 if(!res.ok)throw Error(r.error||'Try again later.')
 return r
}
function start(r){name=r.name;state=r.state;token=r.token||token;sessionStorage.setItem('hp.session',token)}
function clear(){token=name='';sessionStorage.removeItem('hp.session');state=guest()}
async function refresh(){if(!token){state=guest();return}
 try{start(await api('me'))}catch(e){if(e.message.includes('sign in again'))clear();else throw e}}
function save(key,value){
 const auth=token
 if(value===null)delete state[key];else state[key]=value
 if(!auth){let g=guest();if(value===null)delete g[key];else g[key]=value;localStorage.setItem('hp.guest',JSON.stringify(g));return Promise.resolve()}
 const snapshot=JSON.parse(JSON.stringify(value))
 pending=pending.catch(()=>{}).then(()=>api('save',{key,value:snapshot},auth))
 return pending
}
async function record(mode,title,score,total){
 await refresh()
 let key='round-'+mode,old=state[key]||{}
 await save(key,{title,score,total,best:Math.max(old.best||0,Math.round(score*100/total)),count:(old.count||0)+1,time:Date.now()})
}
return {api,refresh,start,clear,save,record,get state(){return state},get name(){return name},get token(){return token},get pending(){return pending}}
})()
