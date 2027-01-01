(()=>{
const header=document.querySelector('header'),row=header?.querySelector('.line')||header
if(!row)return
const style=document.createElement('style')
style.textContent=`
#hp-mail{display:grid;place-items:center;position:fixed;z-index:90;width:44px;height:44px;box-sizing:border-box;border-radius:50%;border:1px solid #ff414a;background:#100e11;color:#fff;box-shadow:0 3px 14px #0007;text-decoration:none}
#hp-mail:hover,#hp-mail:focus-visible{background:#a81524;outline:2px solid #fff;outline-offset:2px}
#hp-mail svg,#hp-mail svg *{fill:none!important}#hp-mail svg{display:block;width:24px;height:24px}
#hp-mail b{position:absolute;right:-5px;top:-5px;background:#dd1020;color:white;border:2px solid #100e11;font:700 12px/18px Arial;text-align:center;min-width:18px;border-radius:15px;padding:0 3px;box-sizing:content-box}
#hp-mail b:empty,.flying #hp-mail,body:has(dialog[open]) #hp-mail{display:none}
#hp-slot{display:block;flex:0 0 44px;width:44px;height:44px}
.hp-standard>a:nth-child(2){margin-left:auto;margin-right:8px}
header .hp-pilot.line{grid-template-columns:minmax(0,1fr) auto auto auto 44px}
@media(max-width:510px){
 .hp-standard>a:first-child{font-size:0!important;gap:0}
 .hp-standard>a:first-child span{display:none}
 header .hp-pilot.line{grid-template-columns:1fr auto 44px;gap:8px;padding:7px 0}
 header .hp-pilot.line>a[href="resources.html"]{grid-row:2;grid-column:1}header .hp-pilot.line>a[href="flight-deck.html"]{grid-row:2;grid-column:2/4;text-align:right}
 header .hp-pilot.line #sign{max-width:125px}
}
@media(min-width:800px){
 .hp-home #hp-slot{position:absolute;top:calc(2.5625rem - 22px);right:max(14px,1.05rem)}
 .hp-home .join{left:auto;right:calc(max(14px,1.05rem) + 44px + .32rem);width:5.85rem}
 .hp-home #menu{left:10.25rem;width:17.8rem}
}
@media(max-width:799px){
 .hp-home .join{margin-left:auto;margin-right:9px}
}
@media(max-width:360px){.hp-home .join svg{display:none}.hp-home .join{padding:0 9px}.hp-home .brand{width:99px}}
`
document.head.append(style)
const slot=document.createElement('i'),link=document.createElement('a')
slot.id='hp-slot';slot.setAttribute('aria-hidden','true')
link.href='inbox.html';link.id='hp-mail';link.title='Private inbox'
link.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4.5" width="20" height="15" rx="2.6"/><path d="m3 6 7.7 6.2a2.1 2.1 0 0 0 2.6 0L21 6M3 18l6.2-6.5M21 18l-6.2-6.5"/></svg><b></b>'
const cls=row!==header?'hp-pilot':header.querySelector('.join')?'hp-home':'hp-standard'
function position(){
 if(!slot.isConnected)return
 const r=slot.getBoundingClientRect()
 link.style.visibility=r.width?'visible':'hidden'
 link.style.left=Math.min(innerWidth-54,r.left)+'px'
 link.style.top=Math.max(10,r.top)+'px'
}
function clear(){link.remove();slot.remove();row.classList.remove(cls)}
function show(n){
 if(!slot.isConnected){row.classList.add(cls);row.append(slot);document.body.append(link)}
 link.lastChild.textContent=n>99?'99+':n||''
 link.setAttribute('aria-label','Private inbox'+(n?', '+n+' unread':''))
 position()
}
let request=0,restricted=false
function networkNotice(blocked){
 restricted=blocked
 const existing=document.getElementById('hp-network')
 if(!blocked||(location.pathname.endsWith('/my-hangar.html')&&location.hash==='#review')){
  existing?.remove();return
 }
 if(existing)return
 const notice=document.createElement('dialog')
 notice.id='hp-network'
 notice.style.cssText='background:#15151a;color:#fff;border:1px solid #ff666d;border-radius:18px;padding:26px;max-width:min(90vw,440px);font:16px/1.5 system-ui;margin:auto'
 notice.innerHTML='<h2>Network access restricted</h2><p>This network has been blocked. If you use shared Wi-Fi and think this is a mistake, contact The Holding Pattern.</p><a style="color:#ff989d" href="mailto:TheHoldingPattern@outlook.com">Request a review</a>'
 notice.oncancel=ev=>ev.preventDefault()
 document.body.append(notice)
 if(notice.showModal)notice.showModal()
 else notice.setAttribute('open','')
}
addEventListener('hashchange',()=>networkNotice(restricted))

async function update(){
 const version=++request,token=sessionStorage.getItem('hp.session')
 if(!token)clear()
 if(document.hidden)return
 try{
  const r=await fetch('https://pilot-community-production.up.railway.app/'+(token?'badge':'access'),{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},body:'{}',credentials:'omit',referrerPolicy:'no-referrer'})
  const data=await r.json()
  if(request!==version||token!==sessionStorage.getItem('hp.session'))return
  networkNotice(data.blocked===true)
  if(r.ok&&token)show(data.unread)
  else clear()
 }catch{}
}
new ResizeObserver(position).observe(row)
addEventListener('scroll',position,{passive:true})
addEventListener('resize',position)
addEventListener('pageshow',update)
addEventListener('hp-account',update)
addEventListener('hp-unread',ev=>{if(sessionStorage.getItem('hp.session')){request++;show(ev.detail)}})
document.addEventListener('visibilitychange',update)
setInterval(()=>{if(restricted||sessionStorage.getItem('hp.session'))update()},45000)
})()
