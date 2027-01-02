(()=>{
const P=window.PilotStore,$=id=>document.getElementById(id)
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let tab='all',before,seq=0,last,unread
const form=$('compose').querySelector('form')
const recipient=form.elements.to, choices=$('pilots')
let directory=false,recent,timer,revision=0,active=-1,blocked=new Set(),contacts=new Set()
function dismiss(){
 clearTimeout(timer);revision++;active=-1
 choices.replaceChildren();choices.hidden=true
 recipient.setAttribute('aria-expanded','false')
 recipient.removeAttribute('aria-activedescendant')
}
function choose(option){
 recipient.value=option.dataset.pilot
 dismiss();form.elements.body.focus()
}
function suggest(){
 dismiss()
 const q=recipient.value.trim().toLowerCase(),id=revision
 if(!P.token||!/^[a-z0-9_-]{1,24}$/.test(q))return
 timer=setTimeout(async()=>{
  let names
  if(directory){
   try{names=(await P.api('recipients',{q})).names}catch{}
  }else{
   recent??=Promise.allSettled(['sent','messages'].map(tab=>P.api('inbox',{tab})))
   const results=await recent
   if(id!==revision)return
   for(const result of results)for(const x of result.value?.rows||[])if(x.kind==='direct')contacts.add(x.pilot)
  }
  if(id!==revision||!P.token||document.activeElement!==recipient)return
  const matches=[...new Set(Array.isArray(names)?names:contacts)].filter(name=>
   typeof name==='string'&&/^[a-z0-9_-]{3,24}$/i.test(name)&&name.toLowerCase().startsWith(q)&&name!==P.name&&!blocked.has(name)
  ).sort((a,b)=>a.toLowerCase().localeCompare(b.toLowerCase())).slice(0,6)
  if(!matches.length)return
  matches.forEach((name,i)=>{
   const option=document.createElement('div')
   option.id='pilot-'+i;option.dataset.pilot=name;option.setAttribute('role','option')
   option.setAttribute('aria-selected','false');option.textContent='@'+name
   option.onmousedown=e=>e.preventDefault()
   option.onclick=()=>choose(option)
   choices.append(option)
  })
  choices.hidden=false;recipient.setAttribute('aria-expanded','true')
 },180)
}
recipient.addEventListener('input',suggest)
recipient.addEventListener('keydown',e=>{
 if(e.key==='Escape'){dismiss();return}
 if(choices.hidden)return
 const rows=choices.children
 if(e.key==='Enter'&&active>=0){e.preventDefault();choose(rows[active]);return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 if(active>=0)rows[active].setAttribute('aria-selected','false')
 active=(active<0?(e.key==='ArrowDown'?0:rows.length-1):(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length)
 rows[active].setAttribute('aria-selected','true')
 recipient.setAttribute('aria-activedescendant',rows[active].id)
 rows[active].scrollIntoView({block:'nearest'})
})
recipient.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==recipient)dismiss()},150))
form.addEventListener('reset',dismiss)
function status(s){$('status').textContent=s}
function hide(text){
 contacts.clear();recent=null;directory=false;seq++;$('mail').textContent='';form.reset();$('panel').hidden=$('new').hidden=$('compose').hidden=true
 $('notice').innerHTML=text
}
function guest(){hide('<article><h2>Members only</h2><p>Sign in to read your messages and notifications.</p><a href="my-hangar.html#account">Sign in to My Hangar →</a></article>')}
function count(n){
 unread=n;$('count').textContent=n+' unread';$('all').disabled=!n
 window.dispatchEvent(new CustomEvent('hp-unread',{detail:n}))
}
function compose(to=''){
 dismiss()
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
  $('cancel').click();tab='sent';before=undefined;await load();recent=null;status('Message sent.')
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
 if(direct&&!sent){const report=document.createElement('button');report.textContent='Report pilot';actions.append(report);report.onclick=()=>{let box=full.querySelector('[data-member-report]');if(box){box.remove();return}box=document.createElement('form');box.dataset.memberReport='';box.innerHTML='<label>Report reason<select name="reason" required><option value="">Choose a reason</option><option>Spam</option><option>Harassment</option><option>Inappropriate content</option><option>Private information</option><option>Other</option></select></label><label>Details (optional)<textarea name="detail" maxlength="500" rows="3" placeholder="Share only details you want moderators to review."></textarea></label><p class="muted">Your private message is not automatically included.</p><button class="primary">Send report</button><p role="status"></p>';full.append(box);box.onsubmit=async ev=>{ev.preventDefault();const send=box.querySelector('button');send.disabled=true;try{await P.api('memberReport',{kind:'member',target:r.pilot,...Object.fromEntries(new FormData(box))});box.textContent='Report sent to the moderation team.';report.disabled=true}catch(err){box.querySelector('[role=status]').textContent=err.message;send.disabled=false}}}}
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
  directory=r.recipientSearch===true
  blocked=new Set(r.blocked)
  for(const x of r.rows)if(x.kind==='direct')contacts.add(x.pilot)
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
