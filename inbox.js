(()=>{
const P=window.PilotStore,$=id=>document.getElementById(id)
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let tab='all',before,seq=0,last,unread
const form=$('compose').querySelector('form')
function status(s){$('status').textContent=s}
function hide(text){
 seq++;$('mail').textContent='';form.reset();$('panel').hidden=$('new').hidden=$('compose').hidden=true
 $('notice').innerHTML=text
}
function guest(){hide('<article><h2>Members only</h2><p>Sign in to read your messages and notifications.</p><a href="my-hangar.html#account">Sign in to My Hangar →</a></article>')}
function count(n){
 unread=n;$('count').textContent=n+' unread';$('all').disabled=!n
 window.dispatchEvent(new CustomEvent('hp-unread',{detail:n}))
}
function compose(to=''){
 $('compose').hidden=false
 form.elements.to.value=to
 form.elements[to?'body':'to'].focus()
 $('compose').scrollIntoView({block:'nearest'})
}
$('new').onclick=()=>compose()
$('cancel').onclick=()=>{form.reset();$('compose').hidden=true}
function failure(err){
 if(err.message.includes('sign in again'))guest()
 else status(err.message)
}
form.onsubmit=async ev=>{
 ev.preventDefault();const button=form.querySelector('button');button.disabled=true
 try{
  await P.api('message',Object.fromEntries(new FormData(form)))
  $('cancel').click();tab='sent';before=undefined;await load();status('Message sent.')
 }catch(err){failure(err)}finally{button.disabled=false}
}
function row(r,blocked){
 const direct=r.kind==='direct',sent=tab==='sent'
 const heading=direct?(sent?'To @':'@')+r.pilot:({account:'My Hangar',question:'Ask a CFI',confession:'Aviation Confessions'})[r.kind]
 const item=document.createElement('article')
 item.className='letter'+(r.seen?'':' unread')
 const text=escape(r.body)
 item.innerHTML=`<button aria-expanded="false"><span class="line"><strong>${escape(heading)}</strong><time>${escape(new Date(r.created).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}))}</time></span><span class="preview">${text}</span></button><div class="full" hidden><p>${text}</p><div class="actions"></div></div>`
 const toggle=item.firstChild,full=item.lastChild
 toggle.onclick=async()=>{
  full.hidden=!full.hidden;toggle.lastChild.hidden=!full.hidden;toggle.setAttribute('aria-expanded',String(!full.hidden))
  if(!full.hidden&&!r.seen)try{
   const result=await P.api('readMail',{id:r.id});r.seen=true;item.classList.remove('unread');count(result.unread)
  }catch(err){failure(err)}
 }
 const actions=full.lastChild
 if(direct&&!blocked){
  const reply=document.createElement('button');reply.textContent=sent?'Write again':'Reply';reply.onclick=()=>compose(r.pilot);actions.append(reply)
  if(!sent)actions.append(blockButton(r.pilot,false))
 }else if(!direct){
  const a=document.createElement('a');a.href='my-hangar.html#'+r.kind;a.textContent=r.kind==='account'?'Account settings →':'Read community posts →';actions.append(a)
 }
 return item
}
function blockButton(other,undo){
 const button=document.createElement('button')
 button.textContent=undo?'Unblock @'+other:'Block pilot'
 button.onclick=async()=>{
  if(!undo&&!confirm('Block messages between you and @'+other+'?'))return
  try{await P.api('block',{other,undo});await load()}catch(err){failure(err)}
 }
 return button
}
async function load(){
 const id=++seq
 if(!P.token)return guest()
 try{
  const r=await P.api('inbox',{tab,before})
  if(id!==seq)return
  $('panel').hidden=$('new').hidden=false;$('notice').textContent='';status('')
  count(r.unread)
  $('folders').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.tab)))
  $('mail').textContent='';$('mail').append(...r.rows.map(x=>row(x,r.blocked.includes(x.pilot))))
  if(!r.rows.length)$('mail').innerHTML='<article><h2>'+({all:'Your inbox is empty',notifications:'No notifications yet',messages:'No private messages yet',sent:'No sent messages yet'})[tab]+'</h2><p>Use New message to contact another pilot by username.</p></article>'
  last=r.rows.length?r.rows[r.rows.length-1].id:undefined
  $('first').hidden=!before;$('older').hidden=!r.more
  $('blocks').hidden=!r.blocked.length
  $('blocks').querySelector('div').textContent='';$('blocks').querySelector('div').append(...r.blocked.map(x=>blockButton(x,true)))
 }catch(err){
  if(id!==seq)return
  if(err.message.includes('sign in again'))guest()
  else hide('<article>Inbox unavailable. <a href="inbox.html">Try again</a> or <a href="my-hangar.html">return to My Hangar</a>.</article>')
 }
}
$('folders').onclick=ev=>{if(ev.target.dataset.tab){tab=ev.target.dataset.tab;before=undefined;load()}}
$('all').onclick=async()=>{try{await P.api('readMail',{all:true});await load()}catch(err){failure(err)}}
$('older').onclick=()=>{before=last;load();scrollTo(0,0)}
$('first').onclick=$('refresh').onclick=()=>{before=undefined;load()}
addEventListener('pagehide',()=>hide(''))
addEventListener("pageshow",ev=>{if(ev.persisted)load()});load()
setInterval(async()=>{
 if(document.hidden||!P.token||$('panel').hidden)return
 try{const r=await P.api('badge');if(r.unread!==unread){count(r.unread);status('Inbox updated. Refresh to see changes.')}}catch(err){failure(err)}
},30000)
})()
