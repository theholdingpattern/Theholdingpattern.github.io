(()=>{
'use strict'
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const $=id=>document.getElementById(id)
const categories=['Training update','Accomplishment','Aviation photo','Flight simulator','General aviation']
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
 return '<article class="feed-post" data-post="'+Number(p.id)+'"><div class="feed-author">'+avatar(p)+'<div><strong>'+E(p.displayName||'@'+p.name)+'</strong><p>'+E(p.displayName?'@'+p.name+' · ':'')+E(date(p.created))+'</p></div><span class="feed-category">'+E(p.category)+'</span></div>'+(p.body?'<p class="feed-body">'+E(p.body)+'</p>':'')+photo(p.photo)+'<div class="feed-actions"><button type="button" data-like aria-pressed="'+!!p.liked+'">'+(p.liked?'♥':'♡')+' Like · '+Number(p.likes||0)+'</button>'+(p.mine?'<button type="button" data-delete>Delete post</button>':'<button type="button" data-report '+(p.reported?'disabled':'')+'>'+(p.reported?'Reported':'Report')+'</button>')+'</div><div class="feed-report" hidden></div><p class="muted feed-feedback" role="status"></p></article>'
}
function start(P,main,msg,active){
 if(!P.name){main.innerHTML='<article><h2>Join the conversation</h2><p>Sign in to see member posts or share your aviation journey.</p><a class="btn primary" href="#account">Sign in or create an account</a></article>';return}
 main.innerHTML='<div class="feed-layout"><div class="feed-column"><article class="feed-compose"><h2>Share with the Hangar</h2><p>Celebrate a milestone, share what you learned, or post an aviation photo.</p><form id="feedForm"><label>Category<select name="category">'+options(categories,'Choose a category')+'</select></label><label>Post<textarea name="body" maxlength="1200" placeholder="What’s happening in your aviation journey?" rows="4"></textarea></label><label>Attach a photo<input id="feedPhoto" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"></label><div id="feedPreview"></div><div class="actions"><button class="primary" type="submit">Publish post</button><button type="button" id="clearFeedPhoto" hidden>Remove photo</button></div><p id="feedComposeStatus" class="muted" role="status"></p></form><p class="muted">Posts are visible to signed-in members under your username. Share only photos you have permission to use; keep private information out of posts.</p></article><div class="feed-toolbar"><h2>Latest posts</h2><button id="feedRefresh">Refresh</button></div><form id="feedFilter" class="line"><label>Category<select name="category">'+options(categories,'All categories')+'</select></label><label>View<select name="mine"><option value="">Community</option><option value="1">My posts</option></select></label><button>Apply</button></form><p id="feedStatus" class="muted" role="status"></p><section id="feedPosts"></section><button id="feedMore" hidden>Load more</button></div><aside class="feed-sidebar"><article><h2>Hangar community</h2><p>Share progress, support fellow aviators, and connect with pilots and simulator enthusiasts.</p><a href="#profile">Your Pilot Profile →</a><p><a href="#crew">Find your crew →</a></p><p class="muted">Be respectful. Never share personal contact details, certificate numbers, or confidential flight information. Report inappropriate content.</p></article></aside></div>'
 let draftPhoto='',photoSeq=0,req=0,before=null,filters={},loading=false,canPost=true,preparing=false,posting=false
 const form=$('feedForm'),input=$('feedPhoto'),submit=form.querySelector('[type=submit]'),filter=$('feedFilter')
 const syncSubmit=()=>{submit.disabled=!canPost||preparing||posting}
 function preview(){$('feedPreview').innerHTML=photo(draftPhoto);$('clearFeedPhoto').hidden=!draftPhoto}
 input.onchange=async()=>{const seq=++photoSeq;if(!input.files[0]){preparing=false;syncSubmit();return}preparing=true;syncSubmit();$('feedComposeStatus').textContent='Preparing photo…';try{const p=await prepare(input.files[0]);if(active()&&seq===photoSeq){draftPhoto=p;preview();$('feedComposeStatus').textContent='Photo ready.'}}catch(err){if(active()&&seq===photoSeq)$('feedComposeStatus').textContent=err.message}finally{if(active()&&seq===photoSeq){preparing=false;syncSubmit()}}}
 $('clearFeedPhoto').onclick=()=>{photoSeq++;draftPhoto='';input.value='';preparing=false;syncSubmit();preview();$('feedComposeStatus').textContent=''}
 form.onsubmit=async ev=>{ev.preventDefault();if(preparing||posting||!canPost)return;const d=new FormData(form),body=String(d.get('body')||'').trim(),category=String(d.get('category')||'');if(!category||(!body&&!draftPhoto)){$('feedComposeStatus').textContent='Select a category and add text or a photo.';return}posting=true;syncSubmit();$('feedComposeStatus').textContent='Publishing…'
 try{await P.api('hangarPost',{category,body,photo:draftPhoto});if(!active())return;photoSeq++;draftPhoto='';form.reset();preview();$('feedComposeStatus').textContent='Post published!';filter.reset();filters={};load(false)}catch(err){if(active())$('feedComposeStatus').textContent=err.message}finally{if(active()){posting=false;syncSubmit()}}}
 async function load(append){
  if(append&&loading)return;const n=++req;loading=true;$('feedMore').disabled=true;if(!append){before=null;$('feedPosts').innerHTML=''}$('feedStatus').textContent='Loading posts…'
  try{const r=await P.api('hangarFeed',{...filters,before});if(!active()||n!==req)return;canPost=r.canPost!==false;syncSubmit();if(!canPost)$('feedComposeStatus').textContent='Posting is paused for your account.';const list=r.posts||[];if(list.length){$('feedPosts').insertAdjacentHTML('beforeend',list.map(postCard).join(''));before=list.at(-1).id}$('feedStatus').textContent=!list.length&&!append?'No posts yet. Be the first to share an aviation update!':'';$('feedMore').hidden=!r.more
  }catch(err){if(active()&&n===req)$('feedStatus').textContent=err.message}finally{if(active()&&n===req){loading=false;$('feedMore').disabled=false}}
 }
 $('feedRefresh').onclick=()=>load(false);$('feedMore').onclick=()=>load(true)
 filter.onsubmit=ev=>{ev.preventDefault();const d=new FormData(filter);filters={category:String(d.get('category')||''),mine:d.get('mine')==='1'};load(false)}
 $('feedPosts').onclick=async ev=>{
  const b=ev.target.closest('button'),card=b?.closest('[data-post]');if(!b||!card||b.disabled)return;const id=Number(card.dataset.post),feedback=card.querySelector('.feed-feedback')
  if(b.hasAttribute('data-like')){b.disabled=true;try{const r=await P.api('hangarLike',{id,liked:b.getAttribute('aria-pressed')!=='true'});if(active()&&card.isConnected){b.setAttribute('aria-pressed',String(r.liked));b.textContent=(r.liked?'♥':'♡')+' Like · '+r.likes}}catch(err){if(active())feedback.textContent=err.message}finally{b.disabled=false}}
  if(b.hasAttribute('data-delete')){if(!confirm('Permanently delete this post?'))return;b.disabled=true;try{await P.api('hangarDelete',{id});if(active()&&card.isConnected){card.remove();msg('Post deleted.')}}catch(err){if(active())feedback.textContent=err.message}finally{b.disabled=false}}
  if(b.hasAttribute('data-report')){const box=card.querySelector('.feed-report');box.hidden=false;box.innerHTML='<form><label>Report reason<select required>'+options(reasons,'Choose a reason')+'</select></label><div class="actions"><button class="primary">Send report</button><button type="button" data-cancel>Cancel</button></div></form>';const f=box.querySelector('form');f.querySelector('[data-cancel]').onclick=()=>{box.hidden=true;box.innerHTML=''};f.onsubmit=async ev=>{ev.preventDefault();const send=f.querySelector('.primary');send.disabled=true;try{await P.api('hangarReport',{id,reason:f.querySelector('select').value});if(active()&&card.isConnected){box.hidden=true;box.innerHTML='';b.textContent='Reported';b.disabled=true;feedback.textContent='Report sent to the moderation team.'}}catch(err){if(active())feedback.textContent=err.message;send.disabled=false}}}
 }
 load(false)
}
async function admin(P,root,controls,paging,key,msg,active,reset){
 controls.innerHTML='<div class="line"><label>Feed moderation<select id="hangarAdminFilter"><option value="">Reported posts</option><option value="all">All posts</option><option value="hidden">Hidden posts</option></select></label></div>'
 let before=null,stack=[],seq=0
 const f=$('hangarAdminFilter')
 async function load(){reset();const n=++seq;root.innerHTML='';paging.innerHTML='';msg('Loading Hangar Feed moderation…')
 try{const r=await P.api('admin',{tab:'hangarFeed',filter:f.value,before},key);if(!active()||n!==seq)return;msg('');const rows=r.posts||[];root.innerHTML=rows.map(p=>'<article class="feed-post" data-admin-post="'+Number(p.id)+'"><small>'+E(p.category)+' · #'+Number(p.id)+(p.hidden?' · Hidden':'')+'</small><h3>@'+E(p.name)+'</h3><p>'+E(date(p.created))+' · '+Number(p.reports)+' report(s)'+(p.reasons?' · '+E(p.reasons):'')+'</p><p class="feed-body">'+E(p.body)+'</p>'+photo(p.photo)+'<div class="actions"><button data-action="'+(p.hidden?'feedRestore':'feedHide')+'">'+(p.hidden?'Restore post':'Hide post')+'</button>'+(p.reports?'<button data-action="feedDismiss">Dismiss reports</button>':'')+'</div></article>').join('')||'<article>No posts in this view.</article>'
 root.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{const id=Number(b.closest('[data-admin-post]').dataset.adminPost),action=b.dataset.action;if(!confirm((action==='feedHide'?'Hide post':action==='feedRestore'?'Restore post':'Dismiss reports for post')+' #'+id+'?'))return;b.disabled=true;try{await P.api('manage',{action,id},key);if(active())load()}catch(err){if(active())msg(err.message);b.disabled=false}})
 paging.innerHTML=(stack.length?'<button id="hangarAdminPrev">Previous</button>':'')+(r.more?'<button id="hangarAdminNext">Next</button>':'');if($('hangarAdminPrev'))$('hangarAdminPrev').onclick=()=>{before=stack.pop();load()};if($('hangarAdminNext'))$('hangarAdminNext').onclick=()=>{stack.push(before);before=rows.at(-1).id;load()}
 }catch(err){if(active()&&n===seq)msg(err.message)}}
 f.onchange=()=>{before=null;stack=[];load()};await load()
}
window.HangarFeed={start,admin}
})()
