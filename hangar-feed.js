(()=>{
'use strict'
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const $=id=>document.getElementById(id)
const categories=['Training update','Accomplishment','Aviation photo','Flight simulator','General aviation']
const ratings=['Sport Pilot','Recreational Pilot','Private Pilot','Instrument Rating','Commercial Pilot','Flight Instructor (CFI)','Instrument Instructor (CFII)','Multi-Engine Instructor (MEI)','Multi-Engine Add-on','Airline Transport Pilot (ATP)','Other certificate or rating']
const outcomes=['Satisfactory / passed','Unsatisfactory / retest','Discontinued','Prefer not to say']
const debriefCategory='Checkride debrief'
const starsHTML=()=>[1,2,3,4,5].map(n=>'<label><input type="radio" required name="stars" value="'+n+'" aria-label="'+n+' out of 5 stars"><span aria-hidden="true">★</span></label>').join('')
function debriefHeader(p){
 const n=Number(p.stars)
 return '<h3>DPE · <a href="'+dpeLink(p.dpe)+'">'+E(p.dpe)+'</a></h3><div class="dpe-rating"><span aria-hidden="true">'+('★'.repeat(n)+'☆'.repeat(5-n))+'</span> '+n+' / 5</div><p class="muted">'+E(p.certificate)+' · '+E(p.outcome)+'</p>'
}
const reasons=['Spam','Harassment','Inappropriate content','Private information','Other']
const options=(values,first)=>'<option value="">'+E(first)+'</option>'+values.map(v=>'<option>'+E(v)+'</option>').join('')
const validPhoto=(x,max=120000)=>typeof x==='string'&&x.length<=max&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(x)
const photo=p=>validPhoto(p)?'<img class="hangar-photo" src="'+E(p)+'" alt="Aviation photo shared by a member" loading="lazy">':''
const avatar=p=>validPhoto(p.avatar,40000)?'<img class="feed-avatar" src="'+E(p.avatar)+'" alt="">':'<span class="feed-avatar avatar-placeholder" aria-hidden="true">'+E((p.displayName||p.name||'P').slice(0,2).toUpperCase())+'</span>'
const date=x=>new Date(x).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
async function prepare(file){
 if(!file||!/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type))throw Error('Choose a JPG, PNG, WebP, HEIC or AVIF photo.')
 if(file.size>20*1024*1024)throw Error('Choose a photo under 20 MB.')
 const url=URL.createObjectURL(file)
 try{const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('Could not read the picture.')
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 for(const size of [1100,900,720,540,360,240]){
  const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
  for(const quality of [.83,.68,.52,.36]){let data=canvas.toDataURL('image/jpeg',quality);if(validPhoto(data))return data}
 }throw Error('Could not compress this photo. Try a smaller image.')
 }catch(err){throw Error(err.message||'Could not open the picture.')}finally{URL.revokeObjectURL(url)}
}
function postCard(p){
 const debrief=p.category===debriefCategory
 const label=p.category
 const body=(debrief?debriefHeader(p):'')+(p.body?'<p class="feed-body">'+E(p.body)+'</p>':'')
 const anonymous=debrief&&p.anonymous
 return '<article class="feed-post" data-post="'+Number(p.id)+'"><div class="feed-author">'+(anonymous?'':avatar(p))+'<div><strong>'+E(anonymous?'Anonymous':p.displayName||'@'+p.name)+'</strong><p>'+E(!anonymous&&p.displayName?'@'+p.name+' · ':'')+E(p.anonymous?new Date(p.created).toISOString().slice(0,10):date(p.created))+(!anonymous&&p.verifiedPilot?' · <strong title="Community-reviewed badge; not FAA certification">✓ '+E(window.PilotVerification.label(p.verifiedCertificate))+'</strong>':'')+'</p></div><span class="feed-category">'+E(label)+(p.pinned?' · Pinned':'')+(p.locked?' · Locked':'')+'</span></div>'+body+photo(p.photo)+'<div class="feed-actions"><button type="button" data-like aria-pressed="'+!!p.liked+'">'+(p.liked?'♥':'♡')+' Like · '+Number(p.likes||0)+'</button><button type="button" data-comments>Comments · '+Number(p.comments||0)+'</button>'+(p.mine?'<button type="button" data-delete>Delete post</button>':'<button type="button" data-report '+(p.reported?'disabled':'')+'>'+(p.reported?'Reported':'Report')+'</button>')+'</div><div class="feed-report" hidden></div><div class="feed-comments" hidden></div><p class="muted feed-feedback" role="status"></p></article>'
}
function start(P,main,msg,active,mode='feed'){
 const debriefs=mode==='debriefs'
 const baseFilter=()=>debriefs?{category:debriefCategory}:{}
 const guestTitle=debriefs?'Join Checkride Debriefs':'Join the conversation'
 const guestText=debriefs?'Sign in to read checkride experiences or share lessons from your own practical test.':'Sign in to see member posts or share your aviation journey.'
 if(!P.name){main.innerHTML='<article><h2>'+guestTitle+'</h2><p>'+guestText+'</p><a class="btn primary" href="#account">Sign in or create an account</a></article>';return}
 main.innerHTML=debriefs?debriefMarkup():'<div class="feed-layout"><div class="feed-column"><article class="feed-compose"><h2>Share with the Hangar</h2><p>Celebrate a milestone, share what you learned, or post an aviation photo.</p><form id="feedForm"><label>Category<select name="category">'+options(categories,'Choose a category')+'</select></label><label>Post<textarea name="body" maxlength="1200" placeholder="What’s happening in your aviation journey?" rows="4"></textarea></label><label>Attach a photo<input id="feedPhoto" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"></label><div id="feedPreview"></div><div class="actions"><button class="primary" type="submit">Publish post</button><button type="button" id="clearFeedPhoto" hidden>Remove photo</button></div><p id="feedComposeStatus" class="muted" role="status"></p></form><p class="muted">Posts are visible to signed-in members under your username. Share only photos you have permission to use; keep private information out of posts.</p></article><div class="feed-toolbar"><h2>Latest posts</h2><button id="feedRefresh">Refresh</button></div><form id="feedFilter" class="line"><label>Category<select name="category">'+options(categories,'All categories')+'</select></label><label>View<select name="mine"><option value="">Community</option><option value="1">My posts</option></select></label><button>Apply</button></form><p id="feedStatus" class="muted" role="status"></p><section id="feedPosts"></section><button id="feedMore" hidden>Load more</button></div><aside class="feed-sidebar"><article><h2>Hangar community</h2><p>Share progress, support fellow aviators, and connect with pilots and simulator enthusiasts.</p><a href="#profile">Your Pilot Profile →</a><p><a href="#crew">Find your crew →</a></p><p class="muted">Be respectful. Never share personal contact details, certificate numbers, or confidential flight information. Report inappropriate content.</p></article></aside></div>'
 let draftPhoto='',photoSeq=0,req=0,before=null,filters=baseFilter(),loading=false,canPost=true,preparing=false,posting=false
 const form=$('feedForm'),input=$('feedPhoto'),submit=form.querySelector('[type=submit]'),filter=$('feedFilter')
 let seen=new Set()
 function debriefBody(){
  const f=form.elements,items=[['Experience with the examiner',f.experience.value],['Oral discussion',f.oral.value],['Flight portion',f.flight.value],['Lessons and advice',f.advice.value]]
  return items.filter(([,v])=>v.trim()).map(([k,v])=>k+'\n'+v.trim()).join('\n\n')
 }
 function lengthHint(){
  if(!debriefs)return
  const len=debriefBody().length,score=Number(form.elements.stars.value)
  form.querySelectorAll('.rate-dpe label').forEach((label,i)=>label.classList.toggle('lit',i<score))
  $('chosenStars').textContent=score?score+' / 5':'Choose a rating'
  submit.textContent=form.elements.anonymous.checked?'Publish anonymously':'Publish under @'+P.name
  $('debriefLength').textContent=len+'/1200 characters (including headings)'
  $('debriefLength').classList.toggle('error',len>1200)
 }
 if(debriefs){try{form.elements.dpe.value=decodeURIComponent(location.hash.split('/')[1]||'').slice(0,90)}catch{}form.addEventListener('input',lengthHint);lengthHint()}
 const syncSubmit=()=>{submit.disabled=!canPost||preparing||posting}
 function preview(){$('feedPreview').innerHTML=photo(draftPhoto);$('clearFeedPhoto').hidden=!draftPhoto}
 if(input)input.onchange=async()=>{const seq=++photoSeq;if(!input.files[0]){preparing=false;syncSubmit();return}preparing=true;syncSubmit();$('feedComposeStatus').textContent='Preparing photo…';try{const p=await prepare(input.files[0]);if(active()&&seq===photoSeq){draftPhoto=p;preview();$('feedComposeStatus').textContent='Photo ready.'}}catch(err){if(active()&&seq===photoSeq)$('feedComposeStatus').textContent=err.message}finally{if(active()&&seq===photoSeq){preparing=false;syncSubmit()}}}
 if(input)$('clearFeedPhoto').onclick=()=>{photoSeq++;draftPhoto='';input.value='';preparing=false;syncSubmit();preview();$('feedComposeStatus').textContent=''}
 form.onsubmit=async ev=>{ev.preventDefault();if(preparing||posting||!canPost)return;const d=new FormData(form),body=debriefs?debriefBody():String(d.get('body')||'').trim(),category=debriefs?debriefCategory:String(d.get('category')||'');if(debriefs&&(!ratings.includes(String(d.get('rating')))||!outcomes.includes(String(d.get('outcome')))||String(d.get('experience')||'').trim().length<15||!String(d.get('dpe')||'').trim()||!d.get('stars')||body.length>1200)){$('feedComposeStatus').textContent='Complete the examiner and rating fields, describe your experience in at least 15 characters and stay within 1200 characters.';return}if(!category||(!body&&!draftPhoto)){$('feedComposeStatus').textContent='Select a category and add text or a photo.';return}posting=true;syncSubmit();$('feedComposeStatus').textContent='Publishing…'
 try{await P.api('hangarPost',{category,body,photo:draftPhoto,...(debriefs?{dpe:d.get('dpe').trim(),stars:Number(d.get('stars')),anonymous:d.has('anonymous'),certificate:d.get('rating'),outcome:d.get('outcome')}:{})});if(!active())return;photoSeq++;draftPhoto='';form.reset();if(input)preview();lengthHint();$('feedComposeStatus').textContent=debriefs?'Debrief published!':'Post published!';filter.reset();filters=baseFilter();load(false)}catch(err){if(active())$('feedComposeStatus').textContent=err.message}finally{if(active()){posting=false;syncSubmit()}}}
 async function load(append){
  if(append&&loading)return;const n=++req;loading=true;$('feedMore').disabled=true;if(!append){before=null;seen=new Set();$('feedPosts').innerHTML=''}$('feedStatus').textContent=debriefs?'Searching debriefs…':'Loading posts…'
  try{
   const r=await P.api('hangarFeed',{...filters,before})
   if(!active()||n!==req)return
   canPost=r.canPost!==false;syncSubmit()
   if(!canPost)$('feedComposeStatus').textContent='Posting is paused for your account.'
   const list=r.posts||[],prev=before
   for(const post of list){
    if(seen.has(post.id)||debriefs&&post.category!==debriefCategory)continue
    seen.add(post.id);$('feedPosts').insertAdjacentHTML('beforeend',postCard(post))
   }
   before=list.filter(p=>!p.pinned).at(-1)?.id||before
   $('feedStatus').textContent=seen.size?'':debriefs?'No matching debriefs yet. Try another examiner or change the filters.':'No posts yet. Be the first to share an aviation update!'
   $('feedMore').hidden=!r.more||before===prev
  }catch(err){if(active()&&n===req)$('feedStatus').textContent=err.message}finally{if(active()&&n===req){loading=false;$('feedMore').disabled=false}}
 }
 $('feedRefresh').onclick=()=>load(false);$('feedMore').onclick=()=>load(true)
 filter.onsubmit=ev=>{ev.preventDefault();const d=new FormData(filter);filters=debriefs?{...baseFilter(),certificate:String(d.get('rating')||''),outcome:String(d.get('outcome')||''),dpe:String(d.get('query')||'').trim(),mine:d.get('mine')==='1'}:{category:String(d.get('category')||''),mine:d.get('mine')==='1'};load(false)}
 bindPosts(P,msg,active)
 load(false)
}
function bindPosts(P,msg,active,deleted){
 $('feedPosts').onclick=async ev=>{
  const b=ev.target.closest('button'),card=b?.closest('[data-post]');if(!b||!card||b.disabled)return;const id=Number(card.dataset.post),feedback=card.querySelector('.feed-feedback')
  if(b.hasAttribute('data-like')){b.disabled=true;try{const r=await P.api('hangarLike',{id,liked:b.getAttribute('aria-pressed')!=='true'});if(active()&&card.isConnected){b.setAttribute('aria-pressed',String(r.liked));b.textContent=(r.liked?'♥':'♡')+' Like · '+r.likes}}catch(err){if(active())feedback.textContent=err.message}finally{b.disabled=false}}
  if(b.hasAttribute('data-delete')){if(!confirm('Permanently delete this post?'))return;b.disabled=true;try{await P.api('hangarDelete',{id});if(active()&&card.isConnected){card.remove();msg('Post deleted.');deleted?.()}}catch(err){if(active())feedback.textContent=err.message}finally{b.disabled=false}}
  if(b.hasAttribute('data-comments')){const box=card.querySelector('.feed-comments');if(!box.hidden){box.hidden=true;return}box.hidden=false;discussion(P,box,id,b,active)}
  if(b.hasAttribute('data-report')){const box=card.querySelector('.feed-report');box.hidden=false;box.innerHTML='<form><label>Report reason<select required>'+options(reasons,'Choose a reason')+'</select></label><div class="actions"><button class="primary">Send report</button><button type="button" data-cancel>Cancel</button></div></form>';const f=box.querySelector('form');f.querySelector('[data-cancel]').onclick=()=>{box.hidden=true;box.innerHTML=''};f.onsubmit=async ev=>{ev.preventDefault();const send=f.querySelector('.primary');send.disabled=true;try{await P.api('hangarReport',{id,reason:f.querySelector('select').value});if(active()&&card.isConnected){box.hidden=true;box.innerHTML='';b.textContent='Reported';b.disabled=true;feedback.textContent='Report sent to the moderation team.'}}catch(err){if(active())feedback.textContent=err.message;send.disabled=false}}}
 }
}
function debriefMarkup(){
 return '<div class="feed-layout"><div class="feed-column"><article class="feed-compose"><h2>Share your checkride experience</h2><p>Help the next pilot prepare. Share what was discussed, what you practiced and what you would do differently.</p><form id="feedForm"><div class="debrief-fields"><label>Certificate or rating<select required name="rating">'+options(ratings,'Select a certificate or rating')+'</select></label><label>Outcome<select required name="outcome">'+options(outcomes,'Select an outcome')+'</select></label></div><label>Designated pilot examiner (DPE)<input name="dpe" required maxlength="90" minlength="2" autocomplete="off" placeholder="Examiner’s full name"></label><fieldset class="rate-dpe"><legend>Rate your DPE</legend><div>'+starsHTML()+'<output id="chosenStars"></output></div></fieldset><label>Your experience with the DPE<textarea name="experience" required minlength="15" maxlength="1000" rows="4" placeholder="How did the examiner communicate, conduct the checkride and give feedback?"></textarea></label><label>Oral discussion <span class="muted">(optional)</span><textarea name="oral" rows="3" maxlength="600" placeholder="Topics, reasoning, scenarios or areas to review"></textarea></label><label>Flight portion <span class="muted">(optional)</span><textarea name="flight" rows="3" maxlength="600" placeholder="Maneuvers, procedures and lessons learned"></textarea></label><label>Lessons and advice (optional)<textarea maxlength="850" name="advice" rows="3" placeholder="What should the next applicant practice or understand?"></textarea></label><p class="muted" id="debriefLength" aria-live="polite"></p><label class="anon-option"><input type="checkbox" name="anonymous"> Publish anonymously</label><p class="muted">Debriefs appear here and in Hangar Feed. Anonymous posts hide your profile from members and moderators. The database retains an account link for deletion and private notices. Leave identifying details out of your story. Comments always show your username.</p><button type="submit" class="primary">Publish debrief</button><p id="feedComposeStatus" class="muted" role="status"></p></form></article><div class="feed-toolbar"><h2>Community debriefs</h2><button id="feedRefresh">Refresh</button></div><form id="feedFilter"><label>Search by DPE name<input name="query" type="search" maxlength="90" placeholder="Examiner’s first or last name"></label><div class="debrief-fields"><label>Certificate or rating<select name="rating">'+options(ratings,'All certificates and ratings')+'</select></label><label>Outcome<select name="outcome">'+options(outcomes,'All outcomes')+'</select></label><label>View<select name="mine"><option value="">Community</option><option value="1">My debriefs</option></select></label></div><button type="submit">Search</button></form><p id="feedStatus" class="muted" role="status"></p><section id="feedPosts"></section><button id="feedMore" hidden>Load more debriefs</button></div><aside class="feed-sidebar"><article><h2>Prepare together</h2><a href="#dpe">Browse the DPE Directory →</a><p>Debriefs are member-reported experiences. Describe your own experience respectfully. Include only the examiner’s professional name. Omit contact details, private information and exact test questions.</p><p class="muted">Use the current ACS, your instructor and aircraft documents to prepare. Every practical test is different. Passing a checkride or holding a profile badge does not validate the advice in a post.</p><a href="training.html#checkride">Checkride preparation resources →</a><p><a href="#feed">Back to Hangar Feed →</a></p></article></aside></div>'
}
function discussion(P,box,post,button,active){
 let before=null,seq=0
 async function load(append){let n=++seq;if(!append){before=null;box.innerHTML='<section class="comments-list"></section><div class="comments-controls"></div>'}const list=box.querySelector('.comments-list'),controls=box.querySelector('.comments-controls');controls.textContent='Loading discussion…';try{const r=await P.api('hangarComments',{id:post,before});if(!active()||!box.isConnected||n!==seq)return;const rows=r.comments||[];if(rows.length){list.insertAdjacentHTML('beforeend',rows.map(c=>'<article data-comment="'+Number(c.id)+'"><small>@'+E(c.name)+' · '+E(date(c.created))+'</small><p>'+E(c.body)+'</p><div class="actions">'+(c.mine?'<button data-comment-delete>Delete</button>':'<button data-comment-report>Report</button>')+'</div><div data-comment-report-form></div></article>').join(''));before=rows.at(-1).id}if(!list.children.length)list.innerHTML='<p class="muted">No comments yet.</p>';controls.innerHTML=(r.more?'<button data-comment-more>Load earlier comments</button>':'')+(r.locked?'<p class="muted">This discussion is locked.</p>':'<form data-comment-form><label>Comment<textarea required maxlength="600" rows="2"></textarea></label><p class="muted">Your username will appear with this comment.</p><button class="primary">Post comment</button></form>')+'<p role="status"></p>';if(controls.querySelector('[data-comment-more]'))controls.querySelector('[data-comment-more]').onclick=()=>load(true);const f=controls.querySelector('form');if(f)f.onsubmit=async ev=>{ev.preventDefault();const send=f.querySelector('button');send.disabled=true;try{await P.api('hangarComment',{id:post,body:f.querySelector('textarea').value});if(active()){button.textContent='Comments';load(false)}}catch(err){controls.querySelector('[role=status]').textContent=err.message;send.disabled=false}}
 list.querySelectorAll('[data-comment-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete your comment?'))return;b.disabled=true;try{await P.api('hangarCommentDelete',{id:post,comment:Number(b.closest('[data-comment]').dataset.comment)});if(active()){button.textContent='Comments';load(false)}}catch(err){controls.querySelector('[role=status]').textContent=err.message;b.disabled=false}})
 list.querySelectorAll('[data-comment-report]').forEach(b=>b.onclick=()=>{const card=b.closest('[data-comment]'),out=card.querySelector('[data-comment-report-form]');out.innerHTML='<form><label>Report reason<select required>'+options(reasons,'Choose a reason')+'</select></label><button class="primary">Send report</button><p role="status"></p></form>';const f=out.querySelector('form');f.onsubmit=async ev=>{ev.preventDefault();const send=f.querySelector('button');send.disabled=true;try{await P.api('memberReport',{kind:'comment',reference:Number(card.dataset.comment),reason:f.querySelector('select').value});if(active()){out.textContent='Report sent.';b.disabled=true}}catch(err){f.querySelector('[role=status]').textContent=err.message;send.disabled=false}}})
 }catch(err){if(active()&&n===seq)controls.textContent=err.message}}
 load(false)
}
async function moderation(P,root,controls,paging,key,msg,active,reset){
 controls.innerHTML='<div class="actions"><button id="reviewDpe">DPE reviews</button><button id="duplicateDpe">Duplicate listings</button></div><div id="dpeTools"></div>'
 const reviews=$('reviewDpe'),links=$('duplicateDpe'),tools=$('dpeTools')
 let generation=0
 function show(isReviews){
  const token=++generation
  reviews.setAttribute('aria-pressed',String(isReviews))
  links.setAttribute('aria-pressed',String(!isReviews))
  paging.innerHTML=''
  const render=isReviews?admin:duplicates
  return render(P,root,tools,paging,key,msg,()=>active()&&token===generation,reset,isReviews)
 }
 reviews.onclick=()=>show(true)
 links.onclick=()=>show(false)
 await show(true)
}
async function admin(P,root,controls,paging,key,msg,active,reset,dpeOnly=false){
 controls.innerHTML=dpeOnly?
 '<div class="line"><label>DPE reviews<select id="hangarAdminFilter"><option value="all">All reviews</option><option value="">Reported reviews</option><option value="hidden">Taken down</option></select></label><form id="dpeSearch" class="actions"><label>Examiner name<input type="search" maxlength="90" id="dpeQuery"></label><button>Search</button></form></div><p>Take down a review to hide it from members. You can restore it under Taken down.</p>':'<div class="line"><label>Feed moderation<select id="hangarAdminFilter"><option value="">Reported posts</option><option value="all">All posts</option><option value="hidden">Hidden posts</option></select></label></div>'
 let before=null,stack=[],seq=0
 const f=$('hangarAdminFilter')
 async function load(){reset();const n=++seq;root.innerHTML='';paging.innerHTML='';msg(dpeOnly?'Loading DPE reviews…':'Loading Hangar Feed moderation…')
 try{
  let cursor=before,more=false,rows=[]
  // Bound each search to five feed pages and continue from the last unfiltered ID.
  for(let page=0;page<5;page++){
   const r=await P.api('admin',{tab:'hangarFeed',filter:f.value,before:cursor},key)
   if(!active()||n!==seq)return
   const posts=r.posts||[]
   rows=dpeOnly?posts.filter(p=>p.dpe&&nameKey(p.dpe).includes(query)):posts
   more=!!r.more&&posts.length>0
   cursor=posts.at(-1)?.id
   if(!more||rows.length||!dpeOnly)break
  }
  msg('')
  root.innerHTML=rows.map(p=>'<article class="feed-post" data-admin-post="'+Number(p.id)+'"><small>'+E(p.category)+' · #'+Number(p.id)+(p.hidden?' · Hidden':'')+(p.pinned?' · Pinned':'')+(p.locked?' · Discussion locked':'')+'</small><h3>'+(p.anonymous?'Anonymous':'@'+E(p.name))+'</h3>'+(p.dpe?'<p>DPE · '+E(p.dpe)+' · '+Number(p.stars)+'/5</p>':'')+'<p>'+E(p.anonymous?new Date(p.created).toISOString().slice(0,10):date(p.created))+' · '+Number(p.reports)+' report(s)'+(p.reasons?' · '+E(p.reasons):'')+'</p><p class="feed-body">'+E(p.body)+'</p>'+photo(p.photo)+'<div class="actions"><button data-action="'+(p.hidden?'feedRestore':'feedHide')+'">'+(dpeOnly?(p.hidden?'Restore review':'Take down review'):(p.hidden?'Restore post':'Hide post'))+'</button>'+(p.reports?'<button data-action="feedDismiss">Dismiss reports</button>':'')+(dpeOnly?'':'<button data-action="feedPin" data-enabled="'+!p.pinned+'">'+(p.pinned?'Unpin post':'Pin post')+'</button><button data-action="feedLock" data-enabled="'+!p.locked+'">'+(p.locked?'Unlock discussion':'Lock discussion')+'</button>')+'</div></article>').join('')||(dpeOnly?'<article>'+(more?'No matching reviews in this batch. Select Next to keep searching.':'No matching reviews in this view.')+'</article>':'<article>No posts in this view.</article>')
 root.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{const id=Number(b.closest('[data-admin-post]').dataset.adminPost),action=b.dataset.action;if(!confirm(b.textContent+' #'+id+'?'))return;const reason=action!=='feedDismiss'?prompt('Optional reason shown privately to this member (500 characters maximum)') : '';if(reason===null)return;if(reason.length>500){msg('Shorten the reason to 500 characters.');return}b.disabled=true;try{await P.api('manage',{reason,action,id,enabled:b.dataset.enabled==='true'},key);if(active()&&n===seq)load()}catch(err){if(active()&&n===seq)msg(err.message);b.disabled=false}})
 paging.innerHTML=(stack.length?'<button id="hangarAdminPrev">Previous</button>':'')+(more?'<button id="hangarAdminNext">Next</button>':'');if($('hangarAdminPrev'))$('hangarAdminPrev').onclick=()=>{before=stack.pop();load()};if($('hangarAdminNext'))$('hangarAdminNext').onclick=()=>{stack.push(before);before=cursor;load()}
 }catch(err){if(active()&&n===seq)msg(err.message)}}
 let query=''
 function restart(){before=null;stack=[];query=dpeOnly?nameKey($('dpeQuery').value):'';load()}
 f.onchange=restart
 if(dpeOnly)$('dpeSearch').onsubmit=e=>{e.preventDefault();restart()}
 await load()
}
const nameKey=value=>String(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}]+/gu,' ').trim()
const dpeLink=name=>'#dpe/'+encodeURIComponent(nameKey(name))
function directory(P,main,msg,active,route){
 if(!P.name){main.innerHTML='<article><h2>Explore the DPE Directory</h2><p>Sign in to browse examiner ratings and checkride experiences.</p><a class="btn primary" href="#account">Sign in or create an account</a></article>';return}
 let key=''
 try{key=decodeURIComponent(route||'')}catch{}
 main.innerHTML='<div class="line"><a href="'+(key?'#dpe':'#debriefs')+'">'+(key?'‹ All examiners':'Checkride Debriefs →')+'</a><button id="updateDirectory">Refresh</button></div><p class="muted">Based on member debriefs. Names are entered by pilots. Examiners with the same name may share a listing, and spelling differences may create separate listings.</p><div id="dpePanel" aria-live="polite"></div>'
 const panel=$('dpePanel')
 let seq=0
 async function refresh(){
  const id=++seq
  panel.textContent='Loading examiner ratings…'
  try{
   const data=await P.api('hangarFeed',{category:debriefCategory,directory:true})
   if(!active()||seq!==id)return
   if(!Array.isArray(data.directory))throw Error('Directory unavailable. Try refreshing.')
   const groups=new Map()
   for(const r of data.directory){
    if(!groups.has(r.key))groups.set(r.key,{name:r.dpe,key:r.key,n:0,total:0,types:[]})
    const item=groups.get(r.key)
    item.n+=Number(r.n);item.total+=Number(r.total);item.types.push(r)
   }
   const summary=g=>'<div class="dpe-rating"><span aria-hidden="true">★</span> '+(g.total/g.n).toFixed(1)+' / 5 · '+g.n+' review'+(g.n===1?'':'s')+'</div>'
   const types=g=>'<div class="dpe-types">'+g.types.map(t=>'<span class="feed-category">'+E(t.certificate)+' · '+Number(t.n)+'</span>').join('')+'</div>'
   for(const {src,dst} of data.links||[]){
    const group=groups.get(dst)
    if(group)(group.aliases??=[]).push(src)
   }
   key=(data.links||[]).find(l=>l.src===key)?.dst||key
   if(key){
    const g=groups.get(key)
    if(!g){panel.innerHTML='<article>No visible reviews for this examiner. <a href="#dpe">Browse the directory</a></article>';return}
    panel.innerHTML='<article class="dpe-card"><h2>'+E(g.name)+'</h2>'+summary(g)+types(g)+'<a href="#debriefs/'+encodeURIComponent(g.name)+'">Share your experience →</a></article><div class="feed-toolbar"><h2>Checkride experiences</h2></div><p id="reviewStatus" role="status"></p><section id="feedPosts"></section><button id="olderReviews" hidden>More reviews</button>'
    const box=$('feedPosts'),more=$('olderReviews'),status=$('reviewStatus')
    bindPosts(P,msg,active,refresh)
    let before=null
    async function reviews(){
     more.disabled=true;status.textContent='Loading reviews…'
     try{
      const r=await P.api('hangarFeed',{category:debriefCategory,exact:true,dpe:key,before})
      if(!active()||seq!==id)return
      const posts=(r.posts||[]).filter(p=>p.category===debriefCategory&&nameKey(p.dpe)===key)
      box.insertAdjacentHTML('beforeend',posts.map(postCard).join(''))
      const cursor=posts.filter(p=>!p.pinned).at(-1)?.id
      more.hidden=!r.more||!cursor||before===cursor;before=cursor
      status.textContent=box.children.length?'':'No visible reviews. Refresh to update this listing.'
     }catch(err){status.textContent=err.message;more.hidden=false}
     finally{more.disabled=false}
    }
    more.onclick=reviews;reviews();return
   }
   const all=Array.from(groups.values())
   panel.innerHTML='<div class="dpe-filters"><label>Search by DPE name<input type="search" id="findDpe" placeholder="First or last name" maxlength="90"></label><label>Checkride type<select id="dpeType">'+options(ratings,'All checkrides')+'</select></label><label>Sort by<select id="dpeSort"><option value="name">Name A–Z</option><option value="count">Most reviewed</option><option value="score">Highest rated</option></select></label></div><p id="dpeCount" class="muted"></p><div class="dpe-grid" id="dpeResults"></div><button id="moreDpe" hidden>Show more examiners</button>'
   let limit=18
   function update(){
    const terms=nameKey($('findDpe').value).split(' '),type=$('dpeType').value,order=$('dpeSort').value
    const list=all.filter(g=>[g.key,...(g.aliases||[])].some(k=>terms.every(t=>k.includes(t)))&&(!type||g.types.some(r=>r.certificate===type)))
    list.sort((a,b)=>(order==='score'?b.total/b.n-a.total/a.n:0)||(order!=='name'?b.n-a.n:0)||a.name.localeCompare(b.name))
    $('dpeCount').textContent=list.length+' examiner'+(list.length===1?'':'s')+(type?' · Ratings include all checkride types':'')
    $('dpeResults').innerHTML=list.slice(0,limit).map(g=>'<article class="dpe-card"><h3>'+E(g.name)+'</h3>'+summary(g)+types(g)+'<a aria-label="Read reviews for '+E(g.name)+'" href="'+dpeLink(g.name)+'">Read reviews →</a></article>').join('')||'<article><h3>'+(all.length?'No matching examiners':'No examiner reviews yet')+'</h3><p>'+(all.length?'Try a different spelling or checkride type.':'The first checkride debrief will create a listing here.')+'</p><a href="#debriefs">Share a debrief →</a></article>'
    $('moreDpe').hidden=list.length<=limit
   }
   for(const field of ['findDpe','dpeType','dpeSort'])$(field).oninput=()=>{limit=18;update()}
   $('moreDpe').onclick=()=>{limit+=18;update()};update()
  }catch(err){if(active()&&seq===id)panel.textContent=err.message}
 }
 $('updateDirectory').onclick=refresh;refresh()
}
async function duplicates(P,root,controls,paging,key,msg,active,reset){
 controls.innerHTML='<button id="refreshDpe">Refresh listings</button>'
 const refresh=$('refreshDpe')
 async function load(note=''){
  reset();refresh.disabled=true;root.innerHTML='';msg('Loading DPE listings…')
  try{
   const {entries,links}=await P.api('admin',{tab:'dpeLinks'},key)
   if(!active())return
   msg(note)
   const choices='<option value="">Choose an examiner</option>'+entries.map((r,i)=>'<option value="'+i+'">'+E(r.name)+' · '+r.n+' review'+(r.n===1?'':'s')+'</option>').join('')
   root.innerHTML=`<article><h3>Mark as duplicate</h3>
    <p>Link two spellings only if they refer to the same examiner. Future reviews under either spelling will appear together.</p>
    ${entries.length<2?'<p>At least two examiner listings are needed to create a link.</p>':`
    <div class="dpe-filters"><label>Duplicate listing<select id="dpeFrom">${choices}</select></label>
    <label>Listing to keep<select id="dpeKeep">${choices}</select></label></div>
    <p id="dpePreview" role="status"></p><button id="linkDpe" disabled>Mark as duplicate</button>`}</article>
    <article><h3>Linked listings</h3>${links.map((l,i)=>'<p>'+E(l.original)+' → '+E(l.label)+' <button data-undo-dpe="'+i+'">Undo link</button></p>').join('')||'<p>No linked listings yet.</p>'}</article>`
   if(entries.length>=2){
    const from=$('dpeFrom'),keep=$('dpeKeep'),save=$('linkDpe'),preview=$('dpePreview')
    from.onchange=keep.onchange=()=>{
     reset()
     const a=entries[from.value],b=entries[keep.value]
     save.disabled=!a||!b||a===b
     preview.textContent=save.disabled?(a&&b?'Choose a different listing to keep.':''):`Keep ${b.name} with ${a.n+b.n} reviews and a combined rating of ${((a.total+b.total)/(a.n+b.n)).toFixed(1)} / 5.`
     save.onclick=()=>change({action:'linkDpe',source:a.key,target:b.key,fromCount:a.n,toCount:b.n,total:a.total+b.total},`Link ${a.name} to ${b.name}? ${preview.textContent}`,'Listings linked.')
    }
   }
   root.querySelectorAll('[data-undo-dpe]').forEach(btn=>btn.onclick=()=>{
    const l=links[btn.dataset.undoDpe]
    change({action:'unlinkDpe',source:l.source,target:l.target},`Separate ${l.original} from ${l.label}? Reviews will follow their original spelling and any remaining links.`,'Link removed.')
   })
  }catch(err){if(active())msg(err.message)}
  finally{refresh.disabled=false}
 }
 async function change(body,question,note){
  if(!active()||!confirm(question))return
  reset();refresh.disabled=true
  root.querySelectorAll('button,select').forEach(el=>el.disabled=true)
  try{await P.api('manage',body,key)}catch(err){note=err.message}
  if(active())await load(note)
 }
 refresh.onclick=()=>load()
 await load()
}
window.HangarFeed={start,admin,directory,duplicates,moderation}
})()
