(()=>{
'use strict'
const stages=['Aviation enthusiast','Flight simulator pilot','Student pilot','Private pilot','Instrument student','Commercial student','Commercial pilot','CFI / CFII / MEI','ATP / airline pilot','Other']
const interests=['Study buddy','Checkride prep','Flight simulator sessions','VATSIM / IVAO','Aviation friends','Mentoring','Flying club','Safety pilot','Shared flight planning']
const fields=[['displayName','Display name',48,'Your preferred name'],['bio','Bio',500,'Tell other aviators about yourself',true],['certificates','Pilot certificates',120,'Student, Private, Commercial, ATP…'],['ratings','Ratings and endorsements',120,'Instrument, ASEL, AMEL…'],['hours','Total real-world flight hours',12,'Optional, e.g. 125.5'],['experience','Flight experience',220,'Aircraft experience, sim hours, or background',true],['goals','Aviation goals',240,'What you are working toward',true],['aircraft','Favorite or familiar aircraft',100,'e.g. C172, PA-28, A320'],['region','General region or time zone',80,'City/region or time zone (not an address)'],['availability','Availability',100,'Weekends, evenings, flexible…'],['simulator','Flight simulator / online network',100,'MSFS, X-Plane, DCS, VATSIM, IVAO…']]
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const $=id=>document.getElementById(id)
const stageLabel=x=>x==='ATP / airline pilot'?'ATP / Airline pilot':x
const select=(items,chosen,placeholder)=>'<option value="">'+escape(placeholder)+'</option>'+items.map(x=>'<option value="'+escape(x)+'"'+(x===chosen?' selected':'')+'>'+escape(stageLabel(x))+'</option>').join('')
const validPhoto=x=>typeof x==='string'&&x.length<=40000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(x)
function avatar(p){
 return validPhoto(p.photo)?'<img class="crew-avatar" src="'+escape(p.photo)+'" alt="Profile picture">':'<span class="crew-avatar avatar-placeholder" aria-label="No profile picture">'+escape((p.displayName||p.name||'P').slice(0,2).toUpperCase())+'</span>'
}
function details(p){
 const list=[['Training stage',stageLabel(p.stage)],['Certificates',p.certificates],['Ratings',p.ratings],['Real-world hours',p.hours],['Experience',p.experience],['Goals',p.goals],['Aircraft',p.aircraft],['Region / time zone',p.region],['Availability',p.availability],['Simulator / network',p.simulator]].filter(([,v])=>v!==''&&v!=null)
 return '<div class="crew-heading">'+avatar(p)+'<div><h2>'+escape(p.displayName||p.name||'Your profile')+'</h2><p>@'+escape(p.name||'')+(p.verifiedPilot?' · <strong title="Community-reviewed badge; not FAA certification">✓ '+escape(window.PilotVerification.label(p.verifiedCertificate))+'</strong>':'')+'</p></div></div>'+(p.bio?'<p class="profile-bio">'+escape(p.bio)+'</p>':'')+(list.length?'<dl class="profile-details">'+list.map(([k,v])=>'<div><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div>').join('')+'</dl>':'')+((p.interests||[]).length?'<div class="crew-tags">'+p.interests.map(x=>'<span>'+escape(x)+'</span>').join('')+'</div>':'')
}
async function resizePhoto(file){
 if(!file||!/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type))throw Error('Choose a JPG, PNG, WebP, HEIC or AVIF image.')
 if(file.size>20*1024*1024)throw Error('Choose an image under 20 MB.')
 const url=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=url
  await img.decode()
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Could not read this image.')
  let side=Math.min(img.naturalWidth,img.naturalHeight),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  for(const size of [256,200,144,96]){
   canvas.width=canvas.height=size;ctx.fillStyle='#18171b';ctx.fillRect(0,0,size,size)
   ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size)
   for(const q of [.83,.68,.5,.35]){const data=canvas.toDataURL('image/jpeg',q);if(validPhoto(data))return data}
  }
  throw Error('Could not compress this photo. Try a smaller picture.')
 }finally{URL.revokeObjectURL(url)}
}
const guest=(main,what)=>{main.innerHTML='<article><h2>Join the community</h2><p>Sign in to '+escape(what)+'.</p><a class="btn primary" href="#account">Sign in or create an account</a></article>'}
function field([k,label,max,placeholder,area],p){
 const extra=' name="'+k+'" maxlength="'+max+'" placeholder="'+escape(placeholder)+'"'
 return '<label>'+escape(label)+(area?'<textarea'+extra+' rows="3">'+escape(p[k]||'')+'</textarea>':'<input'+extra+(k==='hours'?' inputmode="decimal" pattern="[0-9]{1,6}([.][0-9])?"':'')+' value="'+escape(p[k]||'')+'">')+'</label>'
}
async function profile(P,main,msg,active){
 if(!P.name)return guest(main,'create your pilot profile')
 main.innerHTML='<article><p>Loading your profile…</p></article>'
 let result
 try{result=await P.api('profileGet')}catch(err){if(active())main.innerHTML='<article><p class="error">'+escape(err.message)+'</p><a href="#home">Return to My Hangar</a></article>';return}
 if(!active())return
 let saved=result.profile||{interests:[]},photo=validPhoto(saved.photo)?saved.photo:'',visible=result.visible===true
 main.innerHTML='<div class="profile-layout"><article class="profile-preview"><small>Your profile</small><div id="profilePreview">'+details({...saved,name:P.name,verifiedPilot:result.verifiedPilot,verifiedCertificate:result.verifiedCertificate})+'</div><p class="muted" id="profileVisibility">'+(visible?'Visible to signed-in Crew Board members.':'Private to your account.')+'</p><div class="actions"><a href="#crew">Explore the Crew Board →</a><button type="button" id="verifyJump">Pilot verification</button></div></article><article><h2>Edit pilot profile</h2><form id="profileForm"><div class="profile-picture"><div id="photoPreview">'+avatar({...saved,name:P.name})+'</div><div><label>Profile picture<input id="profilePhoto" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"></label><button type="button" id="removePhoto">Remove picture</button><p class="muted">Your photo is cropped to a square and compressed before upload.</p></div></div>'+field(fields[0],saved)+field(fields[1],saved)+'<label>Training stage<select name="stage">'+select(stages,saved.stage,'Select your stage')+'</select></label><div class="profile-fields">'+fields.slice(2).map(x=>field(x,saved)).join('')+'</div><fieldset><legend>What are you looking for?</legend><div class="crew-checks">'+interests.map(x=>'<label><input type="checkbox" name="interests" value="'+escape(x)+'"'+((saved.interests||[]).includes(x)?' checked':'')+'>'+escape(x)+'</label>').join('')+'</div></fieldset><label class="crew-toggle"><input type="checkbox" name="visible"'+(visible?' checked':'')+'><span><strong>Show my profile on the Crew Board</strong><small>Other signed-in members can see these profile fields and contact you through the inbox. Keep your address, phone number, personal email and certificate numbers private.</small></span></label><button class="primary" type="submit">Save profile</button><p class="muted" id="profileFeedback" role="status"></p></form></article></div>'
 main.insertAdjacentHTML('beforeend','<section id="pilotVerification"></section>');window.PilotVerification.member(P,$('pilotVerification'),msg,active);$('verifyJump').onclick=()=>$('pilotVerification').scrollIntoView({behavior:'smooth'})
 const f=$('profileForm'),photoInput=$('profilePhoto'),submit=f.querySelector('[type=submit]');if(result.crewRestricted){f.elements.visible.disabled=true;$('profileVisibility').textContent='Your Crew Board listing is restricted by moderation.'}
 let photoSeq=0
 photoInput.onchange=async()=>{const seq=++photoSeq;if(!photoInput.files[0])return;submit.disabled=true;$('profileFeedback').textContent='Preparing your picture…';try{const data=await resizePhoto(photoInput.files[0]);if(!active()||seq!==photoSeq)return;photo=data;$('photoPreview').innerHTML=avatar({photo,name:P.name});$('profileFeedback').textContent='Picture ready. Save your profile to apply it.'}catch(err){if(active()&&seq===photoSeq)$('profileFeedback').textContent=err.message}finally{if(active()&&seq===photoSeq)submit.disabled=false}}
 $('removePhoto').onclick=()=>{photoSeq++;photo='';photoInput.value='';submit.disabled=false;$('photoPreview').innerHTML=avatar({name:P.name});$('profileFeedback').textContent='Picture removed from draft. Save to apply.'}
 f.onsubmit=async ev=>{
  ev.preventDefault();const data=new FormData(f),next={photo,interests:data.getAll('interests')};for(const [k] of fields)next[k]=String(data.get(k)||'').trim();next.stage=String(data.get('stage')||'')
  const show=data.get('visible')==='on';if(show&&(!next.stage||!next.interests.length)){$('profileFeedback').textContent='Choose a training stage and at least one interest to join the Crew Board.';return}
  submit.disabled=true;$('profileFeedback').textContent='Saving…'
  try{const r=await P.api('profileSave',{profile:next,visible:show});if(!active())return;saved=r.profile;visible=r.visible;$('profilePreview').innerHTML=details({...saved,name:P.name,verifiedPilot:result.verifiedPilot,verifiedCertificate:result.verifiedCertificate});$('profileVisibility').textContent=visible?'Visible to signed-in Crew Board members.':'Private to your account.';$('profileFeedback').textContent='Profile saved.';msg('Pilot profile saved.')}
  catch(err){if(active())$('profileFeedback').textContent=err.message}finally{if(active())submit.disabled=false}
 }
}
function drawCrewCards(P,people,msg,active,source='crew'){
   $('crewResults').innerHTML=people.map((p,i)=>'<article class="crew-card">'+(p.matchReasons?.length?'<small>'+escape(p.matchReasons.join(' · '))+'</small>':p.match>0?'<small>Recommended match</small>':'')+details(p)+'<div class="actions"><button type="button" data-message="'+i+'">Message @'+escape(p.name)+'</button><button type="button" data-report="'+i+'">Report</button></div><div class="crew-compose" id="crewCompose'+i+'" hidden></div></article>').join('')
   $('crewResults').querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.report),p=people[i],box=$('crewCompose'+i);box.hidden=false;box.innerHTML='<form><label>Report type<select name="kind"><option value="profile">Pilot profile</option><option value="'+source+'">'+(source==='twin'?'Training Twin':'Crew Board')+'</option><option value="member">Member conduct</option></select></label><label>Reason<select name="reason" required><option value="">Choose a reason</option>'+['Spam','Harassment','Inappropriate content','Private information','Other'].map(x=>'<option>'+escape(x)+'</option>').join('')+'</select></label><label>Details (optional)<textarea name="detail" maxlength="500" rows="3"></textarea></label><div class="actions"><button class="primary">Send report</button><button type="button" data-cancel>Cancel</button></div><p role="status"></p></form>';const f=box.querySelector('form');f.querySelector('[data-cancel]').onclick=()=>{box.hidden=true;box.innerHTML=''};f.onsubmit=async ev=>{ev.preventDefault();const send=f.querySelector('.primary');send.disabled=true;try{await P.api('memberReport',{target:p.name,...Object.fromEntries(new FormData(f))});if(active()){box.innerHTML='<p>Report sent to the moderation team.</p>';b.disabled=true}}catch(err){if(active()){f.querySelector('[role=status]').textContent=err.message;send.disabled=false}}}})
   $('crewResults').querySelectorAll('[data-message]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.message),p=people[i],box=$('crewCompose'+i);box.hidden=false;box.innerHTML='<form><label>Message to @'+escape(p.name)+'<textarea required maxlength="2000" placeholder="Introduce yourself and suggest a study session or flight."></textarea></label><div class="actions"><button class="primary">Send message</button><button type="button" data-cancel>Cancel</button></div><p role="status"></p></form>';const f=box.querySelector('form');f.querySelector('[data-cancel]').onclick=()=>{box.hidden=true;box.innerHTML=''};f.onsubmit=async ev=>{ev.preventDefault();const send=f.querySelector('.primary');send.disabled=true;try{await P.api('message',{to:p.name,body:f.querySelector('textarea').value});if(active()){box.innerHTML='<p>Message sent. <a href="inbox.html">Open inbox →</a></p>';msg('Message sent to @'+p.name)}}catch(err){if(active()){f.querySelector('[role=status]').textContent=err.message;send.disabled=false}}};f.querySelector('textarea').focus()})
}
function crew(P,main,msg,active){
 if(!P.name)return guest(main,'meet other pilots and flight simulator enthusiasts')
 main.innerHTML='<article><div class="crew-intro"><div><h2>Find your crew</h2><p>Meet aviation friends at every stage, from your first lesson to the airlines, or find a partner for an online flight simulator session.</p></div><div class="actions"><a class="btn primary" href="#twin">Find my training twin</a><a class="btn" href="#profile">Edit profile</a></div></div><form id="crewFilter" class="crew-filter"><label>Search<input name="q" type="search" maxlength="100" placeholder="Name, region, simulator, interests…"></label><label>Training stage<select name="stage">'+select(stages,'','All stages')+'</select></label><label>Looking for<select name="interest">'+select(interests,'','All interests')+'</select></label><button type="submit">Find pilots</button></form><p class="muted">Matching interests and training backgrounds come first. Profiles are self-reported. Verify qualifications and suitability independently before flying together.</p></article><p id="crewStatus" role="status" class="muted"></p><div id="crewResults" class="grid crew-grid"></div><div class="actions" id="crewPaging"></div>'
 let offset=0,request=0,query={}
 const form=$('crewFilter')
 async function load(){
  const n=++request;$('crewStatus').textContent='Finding crew members…';$('crewResults').innerHTML='';$('crewPaging').innerHTML=''
  try{const r=await P.api('crew',{...query,offset});if(!active()||n!==request)return;const people=Array.isArray(r.profiles)?r.profiles:[];$('crewStatus').textContent=people.length?'Showing '+people.length+' crew members':'No crew members found. Try different filters, or join the board yourself.'
   drawCrewCards(P,people,msg,active)
   $('crewPaging').innerHTML=(offset?'<button id="crewPrev">Previous</button>':'')+(r.more?'<button id="crewNext">Next</button>':'')
   if($('crewPrev'))$('crewPrev').onclick=()=>{offset=Math.max(0,offset-12);load()};if($('crewNext'))$('crewNext').onclick=()=>{offset+=12;load()}
  }catch(err){if(active()&&n===request)$('crewStatus').textContent=err.message}
 }
 form.onsubmit=ev=>{ev.preventDefault();offset=0;query=Object.fromEntries(new FormData(form));load()};load()
}
async function twin(P,main,msg,active){
 if(!P.name)return guest(main,'find a training partner at your stage')
 main.innerHTML='<article>Loading your training stage…</article>'
 let own={},listed=false,twinRestricted=false
 try{const result=await P.api('profileGet');own=result.profile||{};listed=result.visible===true;twinRestricted=result.twinRestricted===true}catch(err){if(active())main.innerHTML='<article><p class="error">'+escape(err.message)+'</p></article>';return}
 if(!active())return
 main.innerHTML='<article class="twin-intro"><div class="crew-intro"><div><h2>Find your training twin</h2><p>Find pilots and simulator enthusiasts at the same training stage.</p></div><a class="btn" href="#profile">Update my profile</a></div><p class="panel">To find your Training Twin, enable <strong>Show my profile on the Crew Board</strong> in your Pilot Profile. This allows members at your training stage to discover and connect with you.</p><form id="twinForm" class="twin-form"><label>Training stage<select required name="stage">'+select(stages,own.stage,'Choose your training stage')+'</select></label><button class="primary">Find my training twin</button></form><p class="muted">Matches are suggestions based on self-reported profiles. Confirm goals, schedules and qualifications together before arranging a flight or training session.</p></article><p id="twinStatus" role="status" class="muted"></p><div id="crewResults" class="grid crew-grid"></div><div class="actions" id="twinMore"></div>'
 const form=$('twinForm')
 if(!listed||twinRestricted){form.elements.stage.disabled=true;form.querySelector('button').disabled=true;$('twinStatus').textContent=twinRestricted?'Training Twin access is restricted.':'Make your Crew Board profile visible to start matching.';return}
 form.elements.stage.disabled=true
 let serial=0,selected={},all=[],offset=0,more=false
 async function search(append){
  const n=++serial;const button=form.querySelector('button');button.disabled=true;$('twinStatus').textContent='Finding training partners…'
  if(!append){all=[];offset=0;$('crewResults').innerHTML=''}
  $('twinMore').innerHTML=''
  try{
   for(let i=0;i<3;i++){const r=await P.api('twin',{stage:selected.stage,offset});if(!active()||n!==serial)return;for(const p of r.profiles||[])if(!all.some(x=>x.name===p.name))all.push(p);offset+=12;more=!!r.more;if(!more)break}
   if(!active()||n!==serial)return
   const matches=all.filter(p=>p.stage===selected.stage).sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base'})).map(p=>({...p,matchReasons:['Same training stage']}));drawCrewCards(P,matches,msg,active,'twin')
   $('twinStatus').textContent=matches.length?matches.length+' matching pilots · same training stage':'No listed pilots at this stage yet. Try the Crew Board, or invite a training partner to join.'
   if(more){$('twinMore').innerHTML='<button id="twinLoad">Search more profiles</button>';$('twinLoad').onclick=()=>search(true)}
  }catch(err){if(active()&&n===serial)$('twinStatus').textContent=err.message}
  finally{if(active()&&n===serial)button.disabled=false}
 }
 form.onsubmit=ev=>{ev.preventDefault();selected={stage:form.elements.stage.value};if(selected.stage)search(false)}
 if(stages.includes(own.stage)){selected={stage:own.stage};search(false)}else {$('twinStatus').textContent='Update your profile with a training stage first.';form.querySelector('button').disabled=true}
}
window.HangarProfiles={profile,crew,twin}
})()
