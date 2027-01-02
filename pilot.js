'use strict'
const P=window.PilotStore,$=id=>document.getElementById(id),main=document.querySelector('main')
const escapeText=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const e=escapeText, msg=t=>$('status').textContent=t, line=(url,text)=>`<a href="${e(url)}">${e(text)} →</a>`
const pages={
home:['My Hangar','Connect with fellow aviators, share your progress and manage your pilot profile.','Dashboard'],
profile:['Pilot Profile','Showcase your aviation experience, goals and interests.','Pilot Profile'],
crew:['Crew Board','Find aviation friends, study partners, mentors and online flight simulator companions.','Crew Board'],
dpe:['DPE Directory','Find a designated pilot examiner and compare ratings and checkride experiences.','DPE Directory'],
debriefs:['Checkride Debriefs','Find a DPE by name, read pilot experiences and share your own checkride rating.','Checkride Debriefs'],
feed:['Hangar Feed','Share aviation photos, training updates and accomplishments with the community.','Hangar Feed'],
twin:['Find My Training Twin','Find other pilots at the same training stage and connect for study sessions.','Training Twin'],
schools:['Flight School Finder','Search by school, location or airplane. Compare hourly costs and keep a shortlist.','Schools'],
lab:['Accident Investigation Lab','Open the evidence, make a finding and compare it with the NTSB report.','Investigations'],
board:['Digital Kneeboard','Set up your flight notes, write on the scratchpad or print a copy.','Kneeboard'],
jobs:['Aviation Job Board','Find an employer, open its hiring page and track your application.','Jobs'],
question:['Ask a CFI','Submit a flight training question for instructor review. Published answers are for study only.','Ask a CFI'],
confession:['Anonymous Aviation Confessions','Share a lesson you learned the hard way. Help the next pilot learn from it.','Confessions'],
account:['Pilot account','Sign in to sync across devices. Guest activity stays in this browser.'],
review:['Admin Dashboard','View account activity and review community submissions.'],
privacy:['Your data','Choose what to save and what to share.']}
const area=document.body.dataset.area||'hangar'
const moved={schools:'aviation-tools.html',board:'aviation-tools.html',jobs:'aviation-tools.html',lab:'investigations.html'}
const tools=area==='resources'?['schools','board','jobs']:area==='investigations'?['lab']:['home','profile','crew','feed','twin','question','debriefs','dpe','confession']
const defaultPage=area==='resources'?'schools':area==='investigations'?'lab':'home'
const schools=[
['DZ Aviation','Orlando, FL · Florida','Cessna 172',165,75,'https://www.flydz.co/rates/'],
['DZ Aviation','Orlando, FL · Florida','Piper Archer',185,75,'https://www.flydz.co/rates/'],
['Airplane Rental Ventures','Mesa, AZ · Arizona · KFFZ','Cessna 172M',160,80,'https://www.airplanerentalventures.com/rates.html'],
['Airplane Rental Ventures','Mesa, AZ · Arizona · KFFZ','Cessna 150M',135,80,'https://www.airplanerentalventures.com/rates.html'],
['NTX Aviation','McKinney, TX · Texas','Piper Cherokee 180 or Bristell NG5',null,null,'https://www.ntx-aviation.com/commercial-program-1',265],
['Anthelion Helicopters','Long Beach, CA · California','Cessna 172 · starting rate',180,90,'https://www.anthelionhelicopters.com/fixed-wing-flight-training-rates/'],
['United Flight Services','Watsonville, CA · California','Airplane rentals & instruction',null,null,'https://united-flight.com/'],
['Cascade Air','Kelso, WA · Washington · KKLS','Cessna 172M',null,58,'https://www.cascadeair-nw.com/fleet-rental'],
['Alternate Air','Auburn, WA · Washington','Cessna 172 · wet plus tax',155,null,'https://www.alternateair.net/rates-and-payments.html'],
['Costanzo Air','NJ · New Jersey','Student aircraft & instruction',null,null,'https://costanzoair.com/rates']]
const jobs=[
['SkyWest Airlines','Pilot','Airline pilot hiring and career paths','https://www.skywest.com/skywest-airline-jobs/career-guides/pilot-jobs'],
['ATP Flight School','Instructor','CFI employment and program eligibility','https://atpflightschool.com/atp-advantage/cfi-employment/'],
['FAA','Federal','Aviation safety, air traffic and technical positions','https://faa.usajobs.gov/Search/Results'],
['American Airlines','Cabin crew','Flight attendant opportunities','https://jobs.aa.com/go/Flight-Attendants/2537300/'],
['United Airlines','Maintenance','Aircraft maintenance and support','https://careers.united.com/us/en/c/aircraft-maintenance-and-support-jobs/'],
['Boeing','Engineering','Flight engineering careers','https://jobs.boeing.com/flight-engineering-careers'],
['Southwest Airlines','Ground operations','Ramp agent career information','https://careers.southwestair.com/in/en/southwest-ramp-agents']]
const cases=[
['The wrong lights','San Francisco · July 2017','Air Canada 759',[
['Airfield','One of two parallel runways was closed at night. The open runway had a parallel taxiway on its right.'],
['Crew briefing','The closure was in the notices. The crew had not built the closure into their mental picture of the approach.'],
['Final approach','The crew questioned lights on the surface ahead. Four aircraft were waiting on taxiway C. The arriving aircraft went around.']],
['A runway incursion after touchdown','The crew aligned with taxiway C instead of runway 28R','Both runways had closed'],1,'The NTSB linked the misidentification to ineffective review of the closure notice. Expectation bias, fatigue and the lack of backup lateral guidance also mattered. Which cue would have challenged the crew’s mental picture?','https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf'],
['A sudden loss of thrust','New York · January 2009','US Airways 1549',[
['Departure','An A320 departed LaGuardia bound for Charlotte. The event occurred about two minutes after takeoff.'],
['Crew account','The crew saw a flock of large birds directly ahead. Both engines lost almost all thrust within seconds.'],
['Physical evidence','Investigators identified bird remains in both engines. The aircraft ditched in the Hudson River.']],
['Large birds entered both engines','The left engine alone lost power','A common fuel supply ran dry'],0,'The NTSB found that large birds entered each engine, causing a near-total loss of thrust. Finding biological material in both engines helped distinguish a common external event from a fuel issue.','https://www.ntsb.gov/investigations/Pages/dca09ma026.aspx'],
['Three systems lost','Sioux City · July 1989','United 232',[
['Cruise','A DC-10 experienced a catastrophic failure of the tail engine.'],
['System damage','Fragments damaged all three hydraulic systems. The crew had very limited control during the attempted landing.'],
['Metallurgy','A fatigue crack had grown from a manufacturing defect in the first-stage fan disk. The crack had escaped inspection.']],
['Independent hydraulic pump failures','The crew shut down all engines','A missed crack led to disk failure and damage across systems'],2,'The NTSB traced the missed fatigue crack to inspection and quality-control procedures that did not adequately account for human limitations. Distinguish the initiating failure from its downstream effects.','https://www.ntsb.gov/investigations/pages/dca89ma063.aspx']]
let page,epoch=0
async function save(key,value){try{await P.save(key,value);msg(P.name?'Saved to your account':'Saved on this browser · Guest')}catch(err){msg('Save failed. '+err.message);throw err}}
function favorite(key){return `<button data-save="${key}" aria-pressed="${!!P.state[key]}">${P.state[key]?'★ Saved':'☆ Save'}</button>`}
main.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-save]');if(!b)return
 let k=b.dataset.save
 await save(k,P.state[k]?null:true)
 if(page==='home')home();else b.outerHTML=favorite(k)
})
function home(){
 const d=P.state
 main.innerHTML=`<div class="line"><h2>${P.name?'Welcome, '+e(P.name):'Guest pilot'}</h2>${line('#account',P.name?'Account settings':'Create an account or sign in')}</div>
 <p>${P.name?'Your community profile and saved progress sync with your pilot account.':'Sign in to connect with other aviators and sync your progress across devices.'}</p>
 <form class="line" id="goal"><input style="flex:1;min-width:160px" maxlength="140" aria-label="Next training goal" placeholder="Next goal, e.g. practice radio calls" value="${e(d['goal-next'])}"><button>Save goal</button></form>
 <div class="grid">${tools.slice(1).map(k=>`<article><h3>${pages[k][0]}</h3><p>${pages[k][1]}</p><div class="actions">${line('#'+k,'Open')}</div></article>`).join('')}</div>`
 $('goal').onsubmit=ev=>{ev.preventDefault();save('goal-next',ev.target.elements[0].value)}
}
function validEmail(value){
 const email=value.trim().toLowerCase(),[local,domain,...rest]=email.split('@')
 if(email.length>254||!domain||!domain.includes('.')||rest.length||local.length>64||!/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+$/.test(local)||/(^\.|\.\.|\.$)/.test(local)||!domain.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x)))throw Error('Enter a valid email address.')
 return email
}
const emailField='<label>Email address<input name="email" required type="email" autocomplete="email" maxlength="254" autocapitalize="none"></label>'
const newPass='<label>New password · 12 characters minimum<input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>'
function recoveryCode(r,reset=false){
 main.innerHTML=`<article><h2>Save your recovery code</h2><p>Keep this private code in your password manager. It appears only once. ${r.recovery&&reset?'Your old code no longer works.':''}</p><code style="overflow-wrap:anywhere">${e(r.recovery)}</code><p><button id="savedCode">I saved my code</button></p></article>`
 $('savedCode').onclick=()=>{if(reset){account();msg('Password changed. Sign in again.')}else location.hash='account/settings'}
}
function resetForm(code){
 history.replaceState(null,'','#account')
 main.innerHTML=`<article><h2>Reset password</h2><form id="reset">${newPass}<button class="primary">Save new password</button></form></article>`
 $('reset').onsubmit=async ev=>{
  ev.preventDefault();const f=ev.target;f.querySelector('button').disabled=true
  try{const r=await P.api('reset',{code,password:f.elements[0].value},'');P.clear();$('sign').textContent='Sign in';msg('');recoveryCode(r,true)}
  catch(err){msg(err.message);f.querySelector('button').disabled=false}
 }
}
async function emailSettings(features){
 const box=$('emailBox')
 if(!box)return
 if(!features.emailLogin){
  const saved=P.state['draft-signup-email']
  box.innerHTML='<h3>Account email</h3>'+(saved?'<p style="overflow-wrap:anywhere">'+e(saved)+'</p><p>Use your username to sign in.</p>':'<form id="saveContact">'+emailField+'<button>Save email</button></form>')
  if($('saveContact'))$('saveContact').onsubmit=async ev=>{
   ev.preventDefault()
   try{await P.save('draft-signup-email',validEmail(ev.target.elements.email.value));emailSettings(features);msg('Email saved.')}catch(err){msg(err.message)}
  }
  return
 }
 try{
  const r=await P.api('emailStatus')
  if(!box.isConnected)return
  box.innerHTML='<h3>Sign-in email</h3>'+(r.linked?`<p style="overflow-wrap:anywhere">${e(r.email)} · ${r.verified?'Verified':'Unverified'}</p>`+(r.verified?'':features.mail?`<p>Enter the code sent to your email to enable password reset links.</p><form id="verify"><label>Verification code<input name="code" autocomplete="one-time-code" required maxlength="12"></label><button>Verify email</button></form><button id="resend">Send a new code</button>`:'<p>Keep your recovery code. Email recovery is currently unavailable.</p>'):`<p>Add an email to sign in with it. Site administrators can see this address.</p><form id="addEmail">${emailField}<label>Current password<input type="password" name="password" autocomplete="current-password" required></label><button>Add email</button></form>`)
  box.querySelectorAll('form').forEach(f=>f.onsubmit=async ev=>{
   ev.preventDefault();const b=f.querySelector('button');b.disabled=true
   try{await P.api(f.id,Object.fromEntries(new FormData(f)));msg(f.id==='verify'?'Email verified.':'Email added.');emailSettings(features)}catch(err){msg(err.message);b.disabled=false}
  })
  if($('resend'))$('resend').onclick=async()=>{try{await P.api('sendCode');msg('Check your inbox for a new code.')}catch(err){msg(err.message)}}
 }catch(err){msg(err.message)}
}
async function account(mode='login',features){
 const n=epoch
 if(!features){
  main.innerHTML='<article>Loading account options…</article>'
  try{features=await P.api('features',{},'')}catch(err){features={}}
  if(epoch!==n)return
 }

 if(P.name){
 main.innerHTML=`<article><h2>${e(P.name)}</h2><p>Sign-in lasts for this tab, up to seven days. Guest data stays separate.</p><section id="emailBox"></section><button id="logout">Sign out</button></article><details><summary>Delete account</summary><p>Deletes your login and synced progress permanently. The admin username change log is retained. Anonymous submissions cannot be associated with an account.</p><form id="delete"><label>Current password<input type="password" required></label><button>Delete permanently</button></form></details>`
 emailSettings(features)
 $('logout').onclick=async()=>{try{await P.api('logout')}finally{P.clear();location.hash='home'}}
 $('delete').onsubmit=async ev=>{ev.preventDefault();if(confirm('Permanently delete your account and progress?'))try{await P.api('delete',{password:ev.target.elements[0].value});P.clear();location.hash='home'}catch(err){msg(err.message)}}
 return}
 main.innerHTML=`<article><div class="actions">${Object.entries({login:'Sign in',register:'Create account',recover:'Use recovery code'}).map(([k,v])=>`<button data-mode="${k}" aria-pressed="${mode===k}">${v}</button>`).join('')}</div><p>${mode==='register'?'Choose a username of 3–24 letters, numbers, hyphens or underscores. Usernames are case-sensitive.'+' Site administrators can see your username and email.'+(features.emailLogin?'':' Use your username to sign in until email sign-in is available.'):mode==='recover'?'Use your exact username and private recovery code.':'Usernames are case-sensitive.'}</p><form id="access"><label>${mode==='login'&&features.emailLogin?'Username or email':'Username'}<input name="name" autocomplete="username" required maxlength="${mode==='login'&&features.emailLogin?254:24}" autocapitalize="none" spellcheck="false"></label>${mode==='register'?emailField:''}${mode==='recover'?'<label>Private recovery code<input type="password" name="code" required></label>':''}<label>${mode==='recover'?'New password':'Password'} · 12 characters minimum<input name="password" autocomplete="${mode==='login'?'current-password':'new-password'}" type="password" minlength="12" maxlength="128" required></label><button class="primary">${mode==='login'?'Sign in':mode==='recover'?'Reset password':'Create account'}</button></form></article>`
 main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>account(b.dataset.mode,features))
 if(mode==='login'){
  $('access').insertAdjacentHTML('afterend','<button id="forgot">Forgot password?</button>')
  $('forgot').onclick=()=>{
   if(!features.mail){account('recover',features);msg('Email reset is currently unavailable. Use your private recovery code.');return}
   main.innerHTML=`<article><h2>Forgot password?</h2><p>Enter your verified account email. Reset links expire in 15 minutes.</p><form id="requestLink">${emailField}<button class="primary">Email reset link</button></form><button id="backup">Use recovery code</button> <button id="backLogin">Back to sign in</button></article>`
   $('backup').onclick=()=>account('recover',features)
   $('backLogin').onclick=()=>account('login',features)
   $('requestLink').onsubmit=async ev=>{
    ev.preventDefault();const f=ev.target;f.querySelector('button').disabled=true
    try{await P.api('forgot',{email:f.elements[0].value},'');f.textContent='If this email is verified for an account, check your inbox and spam folder for a reset link.'}
    catch(err){msg(err.message);f.querySelector('button').disabled=false}
   }
  }
 }
 $('access').onsubmit=async ev=>{
 ev.preventDefault();let f=ev.target;f.querySelector('button').disabled=true
 try{
 const data=Object.fromEntries(new FormData(f))
 if(mode==='register')data.email=validEmail(data.email)
 const r=await P.api(mode,data,'')
 P.start(r);$('sign').textContent=r.name;msg('')
 if(mode==='register'&&!r.emailLinked&&!features.emailLogin){
  try{await P.save('draft-signup-email',data.email)}
  catch(err){
   delete P.state['draft-signup-email']
   msg('Your account was created, but the email could not be saved. Save your recovery code, then add your email in Account settings.')
  }
 }
 if(!r.recovery){location.hash='home';return}
 recoveryCode(r)
 }catch(err){msg(err.message);f.querySelector('button').disabled=false}}
}
function directory(work){
 const data=work?jobs:schools,kind=work?'jobs':'schools',statuses=['Interested','Applied','Interview','Offer','Closed']
 const price=r=>r[6]??(r[3]&&r[4]?r[3]+r[4]:Infinity)
 main.innerHTML=`<div class="line"><input id="filter" type="search" placeholder="${work?'Employer, role or keyword':'City, state, school or airplane'}" aria-label="Search"><select id="sort" aria-label="Filter or sort"><option value="">${work?'All roles':'All schools'}</option><option value="saved">Saved only</option>${work?jobs.map(r=>`<option>${r[1]}</option>`).join(''):'<option value="price">Lowest combined rate</option>'}</select></div>
 <p class="muted">${work?'Employer hiring pages and career programs. Check current vacancies and requirements with the employer. Save or track listings here; sign in to sync your application status across devices.':'Starter directory · US dollars per flight hour. Confirm fuel, taxes and briefing charges with the school. Prices can change.'}</p>
 ${work?'':`<div class="line">${line('https://aopa.org/destinations/?t=flightschools','Nationwide AOPA directory')}<a id="maps" target="_blank" rel="noopener">Search nearby on Maps ↗</a></div><label>Dual hours to compare<input id="hours" style="width:110px" type="number" min="1" max="500" value="10"></label>`}
 <strong id="count" aria-live="polite"></strong><section id="vacancies"></section><div class="grid" id="results"></div>${work?'':`<details><summary>Compare a local quote</summary><form id="quote"><label>School and aircraft<input required maxlength="80"></label><div class="two"><label>Rental per hour ($)<input type="number" min="0" step=".01" required></label><label>Instructor per hour ($)<input type="number" min="0" step=".01" required></label></div><button>Save quote</button></form><div id="quotes"></div></details>`}`
 let vacancies=null,now=epoch
 if(work)P.api('jobs',{},'').then(list=>{if(now===epoch){vacancies=list;draw()}}).catch(()=>{if(now===epoch){vacancies=[];draw()}})
 const listLive=(q,sort)=>{
 const saved=Object.entries(P.state).filter(([k,v])=>k.startsWith('job-live-')&&v&&typeof v==='object').map(x=>x[1])
 const pool=[...new Map([...saved,...(vacancies||[])].map(j=>[j.id,j])).values()]
 const shown=pool.filter(j=>{
 const text=[j.title,j.company,j.location].join(' ').toLowerCase()
 return /^https:\/\/jobs\.lever\.co\/[a-z]+\/[a-f0-9-]{36}$/.test(j.url)&&q.split(/\s+/).every(s=>text.includes(s))&&(!sort||sort==='saved'&&P.state['job-live-'+j.id]||text.includes(sort.toLowerCase()))
 })
 $('vacancies').innerHTML='<h2>Job openings</h2><p class="muted">'+(vacancies===null?'Checking employer feeds…':vacancies.length?'From employer listings on Lever. Saved roles can remain after closing. Verify availability before applying.':'Live listings unavailable. Check employer pages below.')+'</p><div class="grid">'+shown.map((j,i)=>{
 const item=P.state['job-live-'+j.id]
 return '<article><small>'+e(j.company)+'</small><h3>'+e(j.title)+'</h3><p>'+e(j.location)+'</p><label>Track application<select data-open="'+i+'"><option value="">Untracked</option>'+statuses.map(s=>'<option '+(item?.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label><div class="actions">'+line(j.url,'View opening')+'</div></article>'
 }).join('')+'</div><h2>Employer pages</h2>'
 $('vacancies').querySelectorAll('select').forEach(s=>s.onchange=async()=>{const j=shown[+s.dataset.open];await save('job-live-'+j.id,s.value?{...j,status:s.value}:null);draw()})
 return shown.length
 }
 const draw=()=>{
 let q=$('filter').value.trim().toLowerCase(),sort=$('sort').value,h=work?0:Math.min(500,Math.max(1,+$('hours').value||1))
 let rows=data.map((r,i)=>[r,i]).filter(([r,i])=>q.split(/\s+/).every(word=>r.slice(0,3).join(' ').toLowerCase().includes(word))&&(sort==='saved'?P.state['fav-'+kind+'-'+i]:!work||!sort||sort===r[1]))
 if(sort==='price')rows.sort((a,b)=>price(a[0])-price(b[0]))
 if(!work){$('maps').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('flight schools '+(q||'near me'))
 $('quotes').innerHTML=Object.entries(P.state).filter(([k])=>k.startsWith('school-')).map(([key,r])=>`<p>${e(r.name)} · $${e(r.cost)}/hr · $${(Number(r.cost)*h).toFixed(2)} for ${h} hr <button data-remove="${e(key)}">Remove</button></p>`).join('')
 $('quotes').querySelectorAll('button').forEach(b=>b.onclick=async()=>{await save(b.dataset.remove,null);draw()})}
 $('count').textContent=(rows.length+(work?listLive(q,sort):0))+' results'
 $('results').innerHTML=rows.map(([r,i])=>`<article><small>${r[1]}</small><h3>${r[0]}</h3><p>${r[2]}</p>${work?`<label>Application status<select data-job="${i}">${statuses.map(t=>`<option ${P.state['job-'+i]===t?'selected':''}>${t}</option>`).join('')}</select></label>`:`<div class="money">${isFinite(price(r))?'$'+price(r)+'/hr':'Request quote'}</div><p>${r[6]?'Combined rate':'Rental '+(r[3]?'$'+r[3]:'TBC')+' · CFI '+(r[4]?'$'+r[4]:'TBC')}<br>${isFinite(price(r))?h+' dual hours ≈ $'+(price(r)*h).toLocaleString('en-US'):''}</p>`}<div class="actions">${favorite('fav-'+kind+'-'+i)}${line(r[work?3:5],work?'Careers':'School rates')}</div></article>`).join('')||'<p>No matches. Try a broader search or clear the filter.</p>'
 main.querySelectorAll('[data-job]').forEach(s=>s.onchange=async()=>{await save('job-'+s.dataset.job,s.value);await save('fav-jobs-'+s.dataset.job,true);draw()})
 }
 $('filter').oninput=$('sort').onchange=draw
 if(!work){$('hours').oninput=draw;$('quote').onsubmit=async ev=>{ev.preventDefault();let f=ev.target.elements;await save('school-'+Date.now(),{name:f[0].value,cost:(+f[1].value + +f[2].value).toFixed(2)});ev.target.reset();draw()}}
 draw()
}
function lab(i){
 if(!cases[i]){main.innerHTML=`<div class="grid">${cases.map(([title,loc],j)=>`<article><small>File 0${j+1} · ${P.state['case-'+j]?'Closed':'Open'}</small><h2>${title}</h2><p>${loc}</p><progress value="${P.state['case-'+j]?3:Number(P.state['draft-'+j]?.step)||0}" max="3"></progress><p>${line('#lab/'+j,P.state['case-'+j]?'Read debrief':'Examine file')}</p></article>`).join('')}</div><p>These exercises summarize NTSB investigations. Each debrief links to the original findings.</p>`;return}
 let [title,loc,flight,clues,opts,right,why,url]=cases[i],k='case-'+i,d='draft-'+i
 let done=P.state[k],step=done?3:Math.max(1,Math.min(3,+P.state[d]?.step||1))
 main.innerHTML=`${line('#lab','All cases')}<article><small>${loc}</small><h2>${title}</h2><progress value="${step}" max="3"></progress>${clues.slice(0,step).map(([a,b],j)=>`<h3>0${j+1} / ${a}</h3><p>${b}</p>`).join('')}
 ${done?`<h2>${flight} · ${done.pick===right?'Supported by evidence':'Review your finding'}</h2><p>Your finding — ${e(opts[done.pick])}</p><p>${e(done.notes)}</p><strong>${opts[right]}</strong><p>${why}</p><div class="actions">${line(url,'NTSB investigation')}<button id="retry">Try again</button></div>`:`<form id="finding"><label>Investigator notes<textarea maxlength="900" placeholder="Which evidence best supports your theory?">${e(P.state[d]?.notes)}</textarea></label>${step===3?'<h3>Which finding fits the evidence?</h3>'+opts.map((a,j)=>`<label class="question"><input type="radio" required name="pick" value="${j}">${a}</label>`).join(''):''}<button class="primary">${step===3?'Compare with the NTSB':'Open next exhibit'}</button></form>`}</article>`
 if(done)$('retry').onclick=async()=>{await save(k,null);await save(d,null);lab(i)}
 else $('finding').onsubmit=async ev=>{ev.preventDefault();let notes=ev.target.querySelector('textarea').value;if(step===3)await save(k,{pick:+ev.target.elements.pick.value,notes});else await save(d,{step:step+1,notes});lab(i);main.scrollIntoView()}
}
function board(){
 const layouts={vfr:['Aircraft / date','Departure → destination','Route & checkpoints','Weather / ATIS','Ground & tower','Approach / departure','Fuel & time notes','Alternate / reminders'],ifr:['Aircraft / date','Departure → destination','Cleared to','Route','Altitude','Frequency','Transponder','Approach / alternate']}
 let type=localStorage.getItem('hp.layout')==='ifr'?'ifr':'vfr',key='board-'+type,doc=P.state[key]||{},strokes=Array.isArray(doc.ink)?doc.ink:[]
 main.innerHTML=`<div class="actions noprint"><select style="width:auto" id="layout" aria-label="Template"><option value="vfr">VFR notes</option><option value="ifr">IFR clearance</option></select><button class="primary" id="keep">Save board</button><button id="print">Print / PDF</button><button id="clear">Clear</button></div><p class="noprint muted">Save before leaving. Each template has its own storage. Verify entries against current flight information. Avoid personal or sensitive details.</p>
 <div class="sheet"><h2>The Holding Pattern · ${type.toUpperCase()}</h2><div class="two">${layouts[type].map((f,i)=>`<label>${f}<textarea maxlength="550" rows="2" style="min-height:64px">${e(doc[i])}</textarea></label>`).join('')}</div><label>Additional notes<textarea maxlength="1800">${e(doc[8])}</textarea></label><canvas width="1200" height="400" aria-label="Handwriting scratchpad"></canvas><button class="noprint" id="undo">Undo stroke</button></div>`
 let c=main.querySelector('canvas'),ctx=c.getContext('2d'),active=false,dirty=false
 function paint(){ctx.clearRect(0,0,1200,400);ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle='#173c64';for(let path of strokes){ctx.beginPath();for(let [x,y] of path)ctx.lineTo(x,y);ctx.stroke()}}
 function mark(){dirty=true;msg('Unsaved changes · Select Save board to keep these notes')}
 function move(ev){if(!active)return;let r=c.getBoundingClientRect();let p=[Math.round((ev.clientX-r.left)*1200/r.width),Math.round((ev.clientY-r.top)*400/r.height)];if(strokes.flat().length>=8500){active=false;msg('Scratchpad full. Undo a stroke or print this board.');return}strokes[strokes.length-1].push(p);paint();mark()}
 c.onpointerdown=ev=>{c.setPointerCapture(ev.pointerId);strokes.push([]);active=true;move(ev)}
 c.onpointermove=move;c.onlostpointercapture=()=>active=false
 $('undo').onclick=()=>{strokes.pop();paint();mark()};paint()
 let fields=[...main.querySelectorAll('textarea')]
 fields.forEach(t=>{t.oninput=mark})
 $('layout').value=type;$('layout').onchange=ev=>{if(dirty&&!confirm('Discard unsaved changes?')){ev.target.value=type;return}localStorage.setItem('hp.layout',ev.target.value);board()}
 $('keep').onclick=async()=>{await save(key,{...fields.map(t=>t.value),ink:JSON.parse(JSON.stringify(strokes))});dirty=false}
 $('clear').onclick=async()=>{if(confirm('Clear this template including saved notes?')){await save(key,null);board()}}
 $('print').onclick=()=>{main.querySelectorAll('.printlabel').forEach(n=>n.remove());fields.forEach(t=>{let out=document.createElement('span');out.className='printlabel';out.textContent=t.value;t.after(out)});window.print()}
}
async function community(kind){
 if(!P.name){main.innerHTML=`<article><h2>Join the conversation</h2><p>Sign in to ${kind==='question'?'submit questions to a CFI and read instructor answers':'share an anonymous confession and read community stories'}.</p><a class="btn primary" href="#account">Sign in or create an account</a></article>`;return}
 let qa=kind==='question',current=epoch
 main.innerHTML=`<div class="two"><article><h2>${qa?'Send a training question':'Tell your story'}</h2><p>${qa?'What would you like a flight instructor to explain? Include the certificate you’re studying for if relevant.':'What happened, what surprised you, and what would you change? Remove names, dates, tail numbers and identifying details.'}</p>
 <form id="send"><label>${qa?'Your question':'Your experience'}<textarea style="min-height:165px" required minlength="15" maxlength="1600"></textarea></label><p class="muted">No account attached. A moderator may edit for clarity and privacy before publishing here. Hosting providers may keep connection logs. ${line('#privacy','Privacy')}</p><label class="question"><input type="checkbox" required> I agree to review and possible public posting.</label><button class="primary">Send for review</button><p id="sent" role="status"></p></form></article><section><h2>${qa?'Instructor answers':'Community lessons'}</h2><div id="feed">Checking for published posts…</div></section></div>
 <p class="muted">${qa?'This queue is not monitored for urgent questions. Ask your own instructor about decisions for a specific flight.':'This community page does not file a safety report or provide confidentiality protections. For formal reporting, see <a href="https://asrs.arc.nasa.gov/">NASA ASRS</a>.'}</p>`
 $('send').onsubmit=async ev=>{
 ev.preventDefault();let form=ev.target,button=form.querySelector('button'),label=$('sent')
 button.disabled=true;label.textContent='Submitting…'
 try{await P.api('submit',{kind,body:form.querySelector('textarea').value.trim()});form.reset();label.textContent='Received for review. Your submission is private until approved.'}catch(err){label.textContent=err.message}finally{button.disabled=false}}
 try{
 const list=(await P.api('feed')).filter(x=>x.kind===kind)
 if(current!==epoch)return
 $('feed').innerHTML=list.map(x=>`<article><pre>${e(x.body)}</pre>${x.answer?`<small>${qa?'Instructor response':'Moderator note'}</small><pre>${e(x.answer)}</pre>`:''}</article>`).join('')||`<article><h3>${qa?'No answers published yet':'No stories published yet'}</h3><p>${qa?'While you wait, explore the mock oral questions.':'Be the first to share a lesson that helps another pilot.'}</p>${qa?line('cfi.html#orals','Mock orals'):''}</article>`
 }catch(err){if(current===epoch)$('feed').textContent='Could not load posts. Please try again later.'}
}
let releaseAdmin=()=>{}
function moderation(){
 const current=epoch
 const drafts=new Map()
 let permissions={},owner=false,filter='',sort='',pilot=null,legacy=false,key='',tab='users',kind='',search='',offset=0,serial=0,timer
 const alive=()=>epoch===current&&page==='review'
 const date=t=>t?new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Not recorded'
 function lock(){
  clearTimeout(timer);serial++;drafts.clear()
  if(key&&!legacy)P.api('lock',{},key).catch(()=>{})
  key=''
  if(alive())login()
 }
 releaseAdmin=lock
 function reset(){clearTimeout(timer);timer=setTimeout(()=>{lock();if(alive())msg('Dashboard locked after 15 minutes.')},900000)}
 function login(){
  main.innerHTML=`<article class="adminlogin"><small>Private access</small><h2>Admin sign-in</h2><p>Owners can use the private moderator key. Appointed admins can open the dashboard with their signed-in My Hangar account.</p>${P.name?'<button id="staffOpen">Continue as @'+e(P.name)+'</button>':'<a href="#account">Sign in to My Hangar →</a>'}<p></p><form id="review"><label>Moderator key<input type="password" autocomplete="off" spellcheck="false" required></label><button class="primary">Open dashboard</button></form><p class="muted">Locks when you leave this page or after 15 minutes without a dashboard request.</p></article>`
  if($('staffOpen'))$('staffOpen').onclick=()=>openDashboard(true)
  $('review').onsubmit=ev=>{ev.preventDefault();openDashboard(false)}
  async function openDashboard(staff){
   const f=$('review'),attempt=++serial,secret=f.elements[0].value.trim()
   f.reset();f.querySelector('button').disabled=true;msg('Checking access…')
   try{
    const r=staff?await P.api('staffUnlock'):await P.api('unlock',{},secret)
    owner=r.owner===true;permissions=r.permissions||{}
    legacy=false
    if(!alive()||attempt!==serial){P.api('lock',{},r.key).catch(()=>{});return}
    pilot=null;key=r.key;tab='overview';offset=0;kind=sort=filter=search=''
    main.innerHTML='<div class="line"><h2>Community</h2><button id="reloadAdmin">Refresh</button><button id="lockAdmin">Lock dashboard</button></div><div id="numbers" class="stats"></div><div id="switcher" class="actions"></div><div id="controls"></div><section id="items"></section><div id="paging" class="line"></div>'
    $('reloadAdmin').parentElement.querySelector('h2').textContent=owner?'Head Admin Panel':'Admin dashboard'
    $('reloadAdmin').onclick=()=>load();$('lockAdmin').onclick=()=>{lock();msg('Dashboard locked.')}
    controls();load()
   }catch(err){if(alive()){msg(err.message);f.querySelector('button').disabled=false}}
  }
 }
 const metrics=entries=>entries.map(([label,n])=>`<article><small>${e(label)}</small><strong>${e(n)}</strong></article>`).join('')
 function go(to,id=null){
  tab=to;pilot=id;search=filter=kind=sort='';offset=0;controls();load()
 }
 function controls(){
  const c=$('controls')
  c.innerHTML=''
  if(tab==='history'&&pilot){
   c.innerHTML=`<div class="actions"><button>All changes</button> Account #${pilot}</div>`
   c.firstChild.firstChild.onclick=()=>go('history')
   return
  }
  const posts=['pending','published'].includes(tab)
  if(!posts&&!['history','users'].includes(tab))return
  const placeholder=posts?'Find text or post ID':'Current or previous username, or email'
  c.innerHTML=`<form class="line" id="lookup"><input type="search" aria-label="${placeholder}" placeholder="${placeholder}" maxlength="254" value="${e(search)}"><button>Search</button><button type="button" id="clearSearch">Clear</button></form><div class="line" id="filters"></div>`
  $('lookup').onsubmit=ev=>{ev.preventDefault();search=ev.target.elements[0].value.trim();offset=0;load()}
  $('clearSearch').onclick=()=>go(tab)
  function select(label,choices,apply){
   const s=document.createElement('select');s.setAttribute('aria-label',label)
   for(const [value,text] of Object.entries(choices))s.add(new Option(text,value))
   s.onchange=()=>{apply(s.value);offset=0;load()};$('filters').append(s)
  }
  if(posts){
   select('Post type',{'':'All submissions',question:'Ask a CFI',confession:'Anonymous confessions'},v=>kind=v)
   select('Post order',{'':'Newest first',old:'Oldest first'},v=>sort=v)
  }else if(tab==='users'){
   select('Member filter',{'':'All pilots',active:'Active this week',new:'Joined this week',inactive:'Inactive or unknown',verified:'Verified email',unverified:'Unverified or missing email',restricted:'Restricted',admins:'Admins',banned:'Banned accounts',suspended:'Temporarily suspended'},v=>filter=v)
   select('Member order',{'':'Recent activity',joined:'Newest accounts',name:'Username A–Z'},v=>sort=v)
  }
 }
 function legacyData(posts){
  const pending=posts.filter(p=>!p.live)
  const queue={pending:pending.length,questions:pending.filter(p=>p.kind==='question').length,posts:posts.length}
  const q=search.toLowerCase()
  const matches=posts.filter(p=>!!p.live===(tab==='published')&&(!kind||p.kind===kind)&&(!q||String(p.id)===q.replace(/^#/,'')||[p.body,p.answer].some(s=>String(s||'').toLowerCase().includes(q)))).sort((a,b)=>sort==='old'?a.id-b.id:b.id-a.id)
  return {queue,counts:{},stats:{},rows:matches.slice(offset,offset+25),total:matches.length}
 }
 async function manage(data,prompt,endpoint='manage'){
  if(!confirm(prompt))return
  const id=serial
  try{
   await P.api(endpoint,data,key)
   if(!alive()||id!==serial)return
   if(data.action==='announce')drafts.delete('notice')
   await load()
  }catch(err){if(alive()&&id===serial)msg(err.message)}
 }
 function overview(counts,q,stats){
  const entries=[['Pending questions',q.questions],['Pending confessions',q.pending-q.questions],['Published',q.posts-q.pending]]
  if(!legacy)entries.push(['Verified emails',stats.verified],['Active sessions',stats.sessions],['Restricted pilots',stats.restricted],['Username changes',stats.renames],['Database size',stats.storage+' KB'],['Email sender',stats.mail?'Configured':'Off'])
  $('items').innerHTML=`<div class="two"><article><small>Review queue</small><h3>${q.pending?q.pending+' awaiting review':'Queue clear'}</h3><p>${q.questions} instructor questions · ${q.pending-q.questions} confessions</p><div class="actions"><button class="primary" id="reviewNow">Review pending</button><button id="livePosts">Published posts</button></div></article><article><small>Activity report</small><h3>Dashboard summary</h3><p>Download counts only. No names, addresses or post text.</p><div><button id="report">Download CSV</button></div></article></div><div class="stats">${metrics(entries)}</div>`
  if(!legacy){
   entries.unshift(['Registered pilots',counts.total],['Active last 7 days',counts.active],['New last 7 days',counts.joined])
   const days=Array.from({length:14},(_,i)=>new Date(Date.now()-(13-i)*86400000).toISOString().slice(0,10))
   const values=days.map(day=>stats.daily.find(d=>d.day===day)?.n||0)
   $('items').insertAdjacentHTML('beforeend',`<article><small>New accounts · 14 days · UTC</small><div class="activitybars">${days.map((day,i)=>`<div title="${day} · ${values[i]}"><strong>${values[i]}</strong><i style="height:${2+82*values[i]/Math.max(1,...values)}px"></i>${day.slice(-2)}</div>`).join('')}</div></article>`)
   days.forEach((d,i)=>entries.push(['New accounts '+d,values[i]]))
  }
  $('reviewNow').onclick=()=>go('pending');$('livePosts').onclick=()=>go('published')
  $('report').onclick=()=>{
   const blob=new Blob([['Metric,Value',...entries.map(x=>x.join(','))].join('\r\n')],{type:'text/csv'})
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Hangar-'+(legacy?'queue-sample-':'summary-')+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
 }
 function announcements(counts,rows){
  $('items').innerHTML=`<article><h3>Send an inbox announcement</h3><p>Delivered to all ${counts.total} registered pilots. Sent announcements cannot be recalled.</p><form id="broadcast"><label>Message<textarea maxlength="800" required>${e(drafts.get('notice')||'')}</textarea></label><button class="primary">Review and send</button></form></article><h3>Sent announcements</h3>`+rows.map(x=>`<article><small>#${x.id} · ${e(date(x.created))} · ${x.recipients} pilots</small><pre>${e(x.body)}</pre></article>`).join('')
  const f=$('broadcast')
  f.oninput=()=>drafts.set('notice',f.elements[0].value)
  f.onsubmit=ev=>{ev.preventDefault();const body=f.elements[0].value.trim();if(body)manage({action:'announce',body,recipients:counts.total},'Send to all '+counts.total+' pilots? This cannot be recalled.\n\n'+body)}
 }
 function ownerTools(r){
  const rename=`<details><summary>Change username</summary><form class="line" data-rename="${r.pilot}"><label>New username (case-sensitive)<input name="next" placeholder="3–24 characters" minlength="3" maxlength="24" autocapitalize="none" required></label><button>Rename pilot</button></form></details>`
  if(!owner)return rename
  const button=(action,label,danger=false)=>`<button type="button" data-owner="${action}" data-pilot="${r.pilot}" class="${danger?'danger':''}">${label}</button>`
  return `${rename}<details class="owner-tools"><summary>Owner controls</summary>

   <div class="actions">${r.banned?'':r.staff?button('revoke','Revoke admin'):button('grant','Grant admin')}${r.banned?button('unban','Unban account'):button('ban','Ban account',true)}</div>
   <p>${r.observed?'Last IP recorded '+e(date(r.observed))+' · '+r.shared+' account(s) last seen here. Blocking a shared IP can affect other pilots.':'No IP recorded yet. Available after a sign-in or account refresh.'}</p>
   ${r.observed?button('blockIP','Ban last IP'):''}
   <details><summary>Delete account permanently</summary><p>Deletes the login, saved progress and messages on both sides. Anonymous submissions and audit history remain. This cannot be undone.</p>
   <form data-delete="${r.pilot}"><label>Type ${e(r.name)} to confirm<input name="confirmName" autocomplete="off" autocapitalize="none" required></label><button class="danger">Delete account</button></form></details></details>`
 }
 function bindOwner(rows){
  const pick=id=>rows.find(x=>x.pilot===Number(id))
  $('items').querySelectorAll('[data-owner]').forEach(b=>b.onclick=()=>{
   const r=pick(b.dataset.pilot),action=b.dataset.owner
   const warnings={grant:'Allow dashboard access using this account, including username changes, pilot emails, activity, moderation and posting controls? Only grant this to someone you trust. Current sessions will end.',revoke:'Remove dashboard privileges and sign out this user?',ban:'Ban this account, revoke any admin role and end all sessions?',unban:'Allow sign-in again? Admin access will stay off.',blockIP:'Block this last IP for everyone on it, including other people using the same Wi-Fi? The block stays in place until removed under IP bans.'}
   const reason=['ban','unban'].includes(action)?prompt('Optional reason shown privately to this member (500 characters maximum)') : '';if(reason===null)return;if(reason.length>500){msg('Shorten the reason to 500 characters.');return}manage({action,reason,name:r.name,pilot:r.pilot,observed:r.observed},'@'+r.name+' · '+warnings[action],'owner')
  })
  $('items').querySelectorAll('[data-rename],[data-delete]').forEach(f=>f.onsubmit=ev=>{
   ev.preventDefault()
   const rename=!!f.dataset.rename,r=pick(f.dataset.rename||f.dataset.delete),value=f.elements[0].value.trim()
   if(!rename&&value!==r.name){msg('Type the exact username to delete the account.');return}
   manage({action:rename?'renameUser':'deleteUser',pilot:r.pilot,name:r.name,...(rename?{next:value}:{confirm:value})},rename?'Rename @'+r.name+' to @'+value+' and record this change?':'Permanently delete @'+r.name+' and all their saved data and private messages?','owner')
  })
 }

 function members(rows){
  $('items').innerHTML=rows.map(r=>`<article><small>Account #${r.pilot}${r.staff?' · Admin':''}${r.banned?' · Banned':''} · ${r.verified?'Email verified':'Email unverified'}${r.posting?' · Posting paused':''}${r.messaging?' · Messaging paused':''}</small><h3>@${e(r.name)}</h3><p>${e(r.email||'No email added')}</p><div class="pilotrow"><div><small>Joined</small>${e(date(r.joined))}</div><div><small>Last sign-in</small>${e(date(r.signed))}</div><div><small>Last active</small>${e(date(r.seen))}</div><div><small>Training</small>${r.rounds} rounds · ${r.cases} cases</div><button data-history="${r.pilot}">${r.changes} ${r.changes===1?"change":"changes"}</button></div><details><summary>Manage access</summary><div class="actions">${['posting','messaging','signout'].map(a=>`<button data-action="${a}" data-pilot="${r.pilot}">${a==='signout'?'Sign out all sessions':(r[a]?'Restore ':'Pause ')+a}</button>`).join('')}</div></details>${window.HangarAdmin.tools(r,owner,permissions)}${ownerTools(r)}</article>`).join('')
  bindOwner(rows)
  window.HangarAdmin.bind($('items'),rows,P,key,manage,msg,alive)
  $('items').querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
   const r=rows.find(x=>x.pilot===Number(b.dataset.pilot)),action=b.dataset.action
   manage({action,pilot:r.pilot,name:r.name,pause:!r[action]},b.textContent+' for @'+r.name+'?')
  })
 }
 async function load(){
  const req=++serial
  reset();msg('Loading…');$('items').innerHTML='';$('paging').innerHTML=''
  try{
   if(!legacy){const access=await P.api('admin',{tab:'permissions'},key);if(!alive()||req!==serial)return;permissions=access.permissions||{};if((['hangarFeed','dpeLinks'].includes(tab)&&!permissions.feed&&!owner)||(tab==='reports'&&!permissions.reports&&!owner)||(tab==='verifications'&&!permissions.badges&&!owner)){tab='overview';controls();return load()}}
   if(tab==='verifications'){ $('switcher').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));await window.PilotVerification.admin(P,$('items'),$('controls'),$('paging'),key,msg,()=>alive()&&req===serial&&tab==='verifications',reset,owner);return }
   if(tab==='reports'){ $('switcher').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));await window.HangarAdmin.reports(P,$('items'),$('controls'),$('paging'),key,msg,()=>alive()&&req===serial&&tab==='reports',reset);return }
   if(tab==='hangarFeed'){ $('switcher').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));await window.HangarFeed.admin(P,$('items'),$('controls'),$('paging'),key,msg,()=>alive()&&req===serial&&tab==='hangarFeed',reset);return }
   if(tab==='dpeLinks'){ $('switcher').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));await window.HangarFeed.duplicates(P,$('items'),$('controls'),$('paging'),key,msg,()=>alive()&&req===serial&&tab==='dpeLinks',reset);return }
   const data=legacy?legacyData(await P.api('review',{},key)):await P.api('admin',{tab,kind,search,offset,pilot,filter,sort,extended:true},key)
   if(!alive()||req!==serial)return
   const {counts,queue,rows,total,stats}=data
   if(!rows.length&&offset){offset=Math.max(0,offset-25);return load()}
   msg(legacy?'Moderation mode · Counts and search cover up to 200 submissions. Account tools require the server update.':'')
   $('numbers').innerHTML=metrics(legacy?[['In queue',queue.pending],['Published',queue.posts-queue.pending],['Total loaded',queue.posts]]:[['Registered pilots',counts.total],['Active · 7 days',counts.active],['New · 7 days',counts.joined]])
   const tabs=[['overview','Overview'],['pending','Pending · '+queue.pending],['published','Published · '+(queue.posts-queue.pending)]]
   if(!legacy){if(owner||permissions.feed)tabs.push(['hangarFeed','Hangar Feed'],['dpeLinks','DPE duplicates']);if(owner||permissions.reports)tabs.push(['reports','Report Center']);if(owner||permissions.badges)tabs.push(['verifications','Verification Requests']);tabs.push(['users','Users'],['history','Username history'],['audit','Admin log'])}
   if(owner)tabs.push(['announcements','Announcements'],['networks','IP bans'])
   $('switcher').innerHTML=tabs.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${id===tab}">${label}</button>`).join('')
   $('switcher').querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.tab))
   if(tab==='overview')overview(counts,queue,stats)
   else if(tab==='announcements')announcements(counts,rows)
   else if(tab==='networks'){
    $('items').innerHTML=rows.map(r=>`<article><small>IP ban #${r.id} · ${e(date(r.created))}</small><h3>Account #${r.source}</h3><p>The IP address is stored as a private fingerprint.</p><button data-unblock="${r.id}">Unblock IP</button></article>`).join('')||'<article>No active IP bans.</article>'
    $('items').querySelectorAll('[data-unblock]').forEach(b=>b.onclick=()=>manage({action:'unblockIP',id:Number(b.dataset.unblock)},'Remove IP ban #'+b.dataset.unblock+'? Account bans will remain in place.','owner'))
   }
   else if(tab==='audit')$('items').innerHTML=rows.map(r=>`<article><small>#${r.id} · ${e(date(r.created))}</small><h3>${e(r.action)}</h3>${e(r.target)}<p><small>Performed by: ${e(r.actor||(r.target?.endsWith(" · Owner")||r.action==="Dashboard unlocked"?"Head Admin Panel":"Not recorded"))}</small></p></article>`).join('')||'<article>No recorded actions yet.</article>'
   else if(tab==='history'){
    $('items').innerHTML='<p class="muted">'+total+' '+(total===1?'change':'changes')+' · Most recent first · Local time</p>'+rows.map(r=>`<article><small>Change #${r.id} · Account #${r.pilot}</small><h3>@${e(r.previous)} → @${e(r.replacement)}</h3><p><time datetime="${new Date(r.changed).toISOString()}">${e(new Date(r.changed).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'}))}</time></p><div class="actions">${r.name?'Current username @'+e(r.name):'Deleted account'} ${pilot?'':'<button data-history="'+r.pilot+'">View full history</button>'}</div></article>`).join('')+(!total?'<article>No username changes found.</article>':'')
   }
   else if(!total)$('items').innerHTML='<article>'+ (tab==='users'?(search?'No matching pilots.':'No registered pilots yet.'):'No submissions in this view.')+'</article>'
   else if(tab==='users')members(rows)
   else submissions(rows)
   $('items').querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>{go('history',Number(b.dataset.history));$('switcher').scrollIntoView()})
   if(total>25){
    $('paging').innerHTML=`<button id="prev" ${offset?'':'disabled'}>Previous</button> ${offset+1}–${offset+rows.length} of ${total} <button id="more" ${offset+25>=total?'disabled':''}>Next</button>`
    for(const [id,delta] of [['prev',-25],['more',25]])$(id).onclick=()=>{offset+=delta;load();$('switcher').scrollIntoView()}
   }
  }catch(err){if(alive()&&req===serial){lock();msg(err.message)}}
 }
 function submissions(rows){
  $('items').innerHTML='<p class="muted">Remove identifying details and check instructor answers before publishing. Unsaved drafts last until you lock or leave this page.</p>'+rows.map(x=>`<article><small>${x.kind==='question'?'Ask a CFI':'Anonymous confession'} · #${x.id}</small><form data-id="${x.id}"><label>Post text<textarea required maxlength="1600"></textarea></label><label>${x.kind==='question'?'Verified instructor answer':'Optional moderator note'}<textarea maxlength="4000" ${x.kind==='question'?'required':''}></textarea></label><p class="reviewhint"></p><details><summary>Preview post</summary><pre></pre></details><div class="actions"><button class="primary">${x.live?'Update':'Publish'}</button><button type="button" data-reset>Undo edits</button>${x.live&&!legacy?'<button type="button" data-return>Return to pending</button>':''}<button class="danger" type="button" data-remove>Delete</button></div></form></article>`).join('')
  for(const f of $('items').querySelectorAll('form')){
   const id=Number(f.dataset.id),x=rows.find(x=>x.id===id),[body,answer]=f.querySelectorAll('textarea')
   function preview(){
    const text=[body.value,answer.value].filter(Boolean).join('\n\n')
    f.querySelector('pre').textContent=text
    f.querySelector('.reviewhint').textContent=(drafts.has(id)?'Unsaved draft · ':'')+body.value.length+'/1600 · '+answer.value.length+'/4000'+(/@|https?:|\bN\d{1,5}[a-z]{0,2}\b|\d[\d ().-]{8,}\d/i.test(text)?' · Check for personal details, links or tail numbers.':'')
   }
   function fill(){const d=drafts.get(id)||x;body.value=d.body;answer.value=d.answer||'';preview()}
   fill()
   f.oninput=()=>{drafts.set(id,{body:body.value,answer:answer.value});preview()}
   f.querySelector('[data-reset]').onclick=()=>{drafts.delete(id);fill()}
   if(f.querySelector('[data-return]'))f.querySelector('[data-return]').onclick=()=>manage({action:'unpublish',id},'Hide post #'+id+' and return it to review?')
   async function act(op){
    if(!confirm(op==='remove'?'Permanently delete submission #'+id+'?':'Publish this text to the community?\n\n'+f.querySelector('pre').textContent))return
    const req=serial
    f.querySelectorAll('button').forEach(b=>b.disabled=true)
    try{await P.api(op,{dashboard:true,id,body:body.value,answer:answer.value},key);drafts.delete(id);if(alive()&&req===serial)load()}
    catch(err){if(alive()&&req===serial){msg(err.message);f.querySelectorAll('button').forEach(b=>b.disabled=false)}}
   }
   f.onsubmit=ev=>{ev.preventDefault();act('publish')}
   f.querySelector('[data-remove]').onclick=()=>act('remove')
  }
 }
 login()
}
window.addEventListener('pagehide',()=>{releaseAdmin();msg('')})
function render(){
 window.dispatchEvent(new Event('hp-account'))
 releaseAdmin();releaseAdmin=()=>{};epoch++;msg('')
 const [k,n]=location.hash.slice(1).split('/')
 if(area==='hangar'&&Object.hasOwn(moved,k)){location.replace(moved[k]+location.hash);return}
 if(area!=='hangar'&&k&&!tools.includes(k)){location.replace((Object.hasOwn(moved,k)?moved[k]:'my-hangar.html')+location.hash);return}
 page=(tools.includes(k)||(area==='hangar'&&['account','review','privacy'].includes(k)))?k:defaultPage
 const [title,description]=pages[page]
 $('tag').textContent=area==='resources'?'Aviation Resources':area==='investigations'?'Flight Deck':'The Holding Pattern'
 $('sign').textContent=P.name||'Sign in'
 document.querySelector('h1').textContent=title;document.title=title+' • The Holding Pattern';$('intro').textContent=description
 $('tabs').innerHTML=(area==='resources'?'<a href="resources.html">‹ All resources</a>':area==='investigations'?'<a href="flight-deck.html">‹ Flight Deck</a>':'')+tools.map(t=>`<a href="#${t}" ${page===t?'aria-current="page"':''}>${pages[t][2]}</a>`).join('')
 if(page==='home')home()
 if(page==='profile'||page==='crew'||page==='twin'){const now=epoch;window.HangarProfiles[page](P,main,msg,()=>epoch===now)}
 if(page==='dpe'){const now=epoch;window.HangarFeed.directory(P,main,msg,()=>epoch===now,n)}
 if(page==='feed'||page==='debriefs'){const now=epoch;window.HangarFeed.start(P,main,msg,()=>epoch===now,page)}
 if(page==='account'){if(n==='reset')resetForm(location.hash.split('/')[2]||'');else account(n==='register'?'register':'login')}
 if(page==='schools'||page==='jobs')directory(page==='jobs')
 if(page==='lab')lab(n===undefined?NaN:Number(n))
 if(page==='board')board()
 if(page==='question'||page==='confession')community(page)
 if(page==='review')moderation()
 if(page==='privacy')main.innerHTML=`<article><h2>Accounts and notes</h2><p>Guest data stays in this browser. Signed-in goals, saved items, training results and saved kneeboard notes go to the site’s Railway database. Site administrators can see your username, email, sign-in and activity dates, and training totals. Pilot profiles and pictures are stored in the account database. Profiles are private unless you choose to list them on the Crew Board. Listed details are visible to signed-in members; you can unlist your profile at any time. Do not include private contact information or certificate numbers. Profile qualifications are self-reported. Certificate-specific Verified Pilot badges require a private request, FAA registry review and independent identity confirmation by an authorized admin. Applicants upload a redacted photo ID displaying only name, photo and document type. The image is encrypted in storage and accessible individually to authorized verification reviewers; ID viewing is audit logged. Legal names, ID photos and review codes are not public and are cleared from the active request when it is decided, withdrawn or expires; encrypted backups may persist temporarily. Certificate type, status, dates and reviewer are retained; the badge is not official FAA certification. Do not upload unredacted IDs, certificate numbers or medical information. Public profile content can be moderated. Member reports, warnings and temporary restrictions are kept for community safety and are available to authorized admins. Hangar Feed comments are visible to signed-in members, may be reported or hidden, and are deleted with the author’s account or the parent post. Hangar Feed posts, Checkride Debriefs, photos and likes are associated with the member account and visible to signed-in members; reports are available to moderators. Members can delete their own posts. Account deletion removes those posts, reactions and reports. Training Twin finds listed Crew Board profiles at your selected training stage. Email addresses are used for sign-in, verification and password recovery. When enabled, Resend handles account emails. Passwords are salted and hashed. A session token lives in this tab for up to seven days. Save your private recovery code. Account deletion removes your account and synced items. Administrators retain the username change log with your account ID, old and new usernames and timestamps, even after deletion.</p><h2>Submissions</h2><p>You must sign in to read and submit posts. The site checks your session but does not attach your username or email to a question or confession. Hangar Feed displays your username unless you publish a debrief anonymously. The site hides anonymous debrief authors from members and moderators. The database retains an account link for deletion and private notifications. People with direct database access could identify authors. Comments show your username. Private messages include the sender and recipient usernames and are stored on the server. Deleting an account removes its messages for both participants. The submission database stores the category, text, review status, ID and response. The service uses a network identifier to limit spam and keeps a keyed fingerprint of the last IP used for sign-in or account activity to enforce network bans. Active IP bans remain until lifted. Hosting providers may retain technical logs. Do not include personal information. Submissions may remain until removed by a moderator. Contact TheHoldingPattern@Outlook.com to request removal using the text or post details.</p><button id="erase">Clear guest data</button></article>`
 if($('erase'))$('erase').onclick=()=>{if(confirm('Remove guest progress and notes from this browser?')){localStorage.removeItem('hp.guest');location.reload()}}
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
P.refresh().then(render).catch(err=>{render();msg('Could not load account data. Refresh before saving. '+err.message)})
