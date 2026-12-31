'use strict';
const oralSource={
 PHAK:['Pilot’s Handbook','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak'],
 AFH:['Airplane Flying Handbook','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook'],
 AIM:['FAA AIM','https://www.faa.gov/air_traffic/publications/atpubs/aim_html/'],
 IFH:['Instrument Flying Handbook','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation'],
 IPH:['Instrument Procedures Handbook','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/instrument_procedures_handbook'],
 WX:['Aviation Weather Handbook','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation'],
 CHART:['FAA Chart User’s Guide','https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/'],
 SEA:['Seaplane Handbook','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/seaplane_handbook'],
 BASIC:['FAA BasicMed','https://www.faa.gov/licenses_certificates/airmen_certification/basic_med'],
 AC120:['FAA AC 120-12A','https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentid/22647']
};
const oralACS={
 private:'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf',
 commercial:'https://www.faa.gov/training_testing/testing/acs/commercial_airplane_acs_7.pdf',
 instrument:'https://www.faa.gov/training_testing/testing/acs/instrument_rating_airplane_acs_8.pdf'
};
const originalTopics={
 private:['Pilot qualifications','Pilot qualifications','Flight planning','Airworthiness and maintenance','Aircraft performance and aerodynamics','Weather','Aircraft performance and aerodynamics','Navigation and diversion'],
 commercial:['Commercial qualifications and operations','Commercial qualifications and operations','Airworthiness and maintenance','Commercial qualifications and operations','Commercial qualifications and operations','Advanced performance and systems','Commercial maneuvers','Commercial decision making'],
 instrument:['IFR qualifications and currency','IFR flight planning','IFR flight planning','Approach procedures and minimums','Missed approach and emergencies','IFR systems and equipment','Approach procedures and minimums','Missed approach and emergencies']
};
const escOral=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let oralRows, oralById, oralStats, oralSession, oralChoice, oralMode;
const oralPrefixes=['private','commercial','instrument'];
const oralBaseGroups=new Set(['Pilot qualifications','Airworthiness and maintenance','Weather','Aircraft systems','Human factors and risk management','Emergencies']);
const oralTopicOrder={
 private:['Pilot qualifications','Airworthiness and maintenance','Weather','Flight planning','Airspace','Aircraft performance and aerodynamics','Aircraft systems','Human factors and risk management','Preflight and airport operations','Takeoffs and landings','Maneuvers and stalls','Navigation and diversion','Basic instrument flight','Emergencies','Night operations','Postflight','Multiengine supplement','Seaplane supplement'],
 commercial:['Commercial qualifications and operations','Pilot qualifications','Airworthiness and maintenance','Weather','Flight planning','Airspace','Aircraft performance and aerodynamics','Advanced performance and systems','Aircraft systems','Human factors and risk management','Commercial decision making','Preflight and airport operations','Takeoffs and landings','Commercial maneuvers','Maneuvers and stalls','Navigation and diversion','High altitude and pressurization','Emergencies','Postflight','Multiengine supplement','Seaplane supplement'],
 instrument:['IFR qualifications and currency','Pilot qualifications','Weather','IFR weather and judgment','IFR flight planning','Airworthiness and maintenance','IFR systems and equipment','Aircraft systems','Human factors and risk management','ATC clearances and departures','Holding procedures','Instrument control and navigation','Approach procedures and minimums','Missed approach and emergencies','Emergencies','IFR postflight','Multiengine supplement']
};
function allOralRows(id){
 const originals=tracks[id][2].map(([old,q,a,f,d,refs],i)=>['original-'+id+'-'+i,originalTopics[id][i]||old,q,a,f,d,refs]);
 const foundation=id==='instrument'?oralCore.filter(r=>oralBaseGroups.has(r[1])):oralCore;
 const extra=id==='instrument'?oralInstrument:oralSpecialties[id];
 const rows=[...originals,...foundation,...extra,...oralSpecialties.multi,...(id==='instrument'?[]:oralSpecialties.sea)];
 return [...new Map(rows.map(r=>[r[0],r])).values()];
}
function oralLinks(row,id=track){
 const links=row[6].split(/\s+/).map(s=>oralSource[s]?'<a target="_blank" rel="noopener" href="'+oralSource[s][1]+'">'+oralSource[s][0]+' ↗</a>':ref(s));
 return '<div class="actions oral-refs">'+links.join('')+'<a target="_blank" rel="noopener" href="'+oralACS[id]+'">'+tracks[id][1]+' ↗</a></div>';
}
function storedOral(key,fallback){try{const v=localStorage.getItem('thp-orals-v2:'+key);return v?JSON.parse(v):fallback}catch{return fallback}}
function saveOral(key,value){try{localStorage.setItem('thp-orals-v2:'+key,JSON.stringify(value));return true}catch{return false}}
function statsFor(id,rows){const raw=storedOral(id+':stats',{}),out={};for(const r of rows){if(raw?.[r[0]]==='got'||raw?.[r[0]]==='review')out[r[0]]=raw[r[0]];}return out}
function countStats(rows,stats){return {covered:rows.filter(r=>stats[r[0]]==='got').length,flagged:rows.filter(r=>stats[r[0]]==='review').length}}
function oralMenu(){
 oralMode='menu'; app.onclick=null;
 app.innerHTML='<div class="note">Practice original FAA ACS-aligned questions at your own pace. Each has an examiner follow-up, suggested answer and references. Progress is saved on this device. Choose a certificate or rating and work through its full bank or targeted topics.</div><div class="tiles oral-menu">'+oralPrefixes.map(id=>{
  const rows=allOralRows(id),s=countStats(rows,statsFor(id,rows));return '<div class="card"><small>'+tracks[id][1]+'</small><h2>'+tracks[id][0]+'</h2><p><b>'+rows.length+' scenarios</b> · '+(rows.length*2)+' question prompts</p><p class="muted">'+s.covered+' covered · '+s.flagged+' flagged for review</p><progress aria-label="Covered questions" value="'+s.covered+'" max="'+rows.length+'"></progress><a class="btn primary" href="#'+id+'">Practice ›</a></div>';
 }).join('')+'</div>';
}
function oralReadSession(){
 const s=storedOral(track+':session',null);
 if(!s||!Array.isArray(s.ids)||!Number.isInteger(s.index)||s.index<0||s.index>=s.ids.length||!s.ids.every(id=>oralById.has(id)))return null;
 if(!s.results||typeof s.results!=='object')return null;
 s.stage=Math.max(0,Math.min(2,Number(s.stage)||0));return s;
}
function saveSession(){saveOral(track+':session',oralSession)}
function setupOral(){
 oralRows=allOralRows(track);oralById=new Map(oralRows.map(r=>[r[0],r]));oralStats=statsFor(track,oralRows);oralSession=oralReadSession();
 oralChoice={topic:'core',pool:'all',size:'25',shuffle:true};
 oralSetup();
}
function oralTopicOptions(){return '<option value="">All topics (including supplements)</option><option value="core">Core topics (exclude class supplements)</option>'+oralTopicOrder[track].filter(t=>oralRows.some(r=>r[1]===t)).map(t=>'<option value="'+escOral(t)+'">'+escOral(t)+' ('+oralRows.filter(r=>r[1]===t).length+')</option>').join('')}
function selectedTopic(r,t){return !t||(t==='core'?!r[1].endsWith(' supplement'):r[1]===t)}
function eligibleOral(){
 return oralRows.filter(r=>selectedTopic(r,oralChoice.topic)&&(oralChoice.pool==='all'||(oralChoice.pool==='unseen'?!oralStats[r[0]]:oralStats[r[0]]==='review')));
}
function oralSetup(){
 oralMode='setup';
 const s=countStats(oralRows,oralStats);
 const resume=oralSession&&oralSession.index<oralSession.ids.length;
 app.innerHTML='<div class="panel oral-dashboard"><div class="row"><div><small>Question bank</small><h2>'+oralRows.length+' scenarios · '+2*oralRows.length+' prompts</h2></div><a href="#orals">‹ All orals</a></div><div class="oral-metrics"><div><b>'+s.covered+'</b><span>Covered</span></div><div><b>'+s.flagged+'</b><span>Review</span></div><div><b>'+(oralRows.length-s.covered-s.flagged)+'</b><span>Not rated</span></div></div><progress aria-label="Bank coverage" value="'+s.covered+'" max="'+oralRows.length+'"></progress><p class="muted">Self-assessed progress. No microphone required. Class supplements are optional, and aircraft-specific procedures must be studied with the actual POH/AFM and instructor.</p>'+
 (resume?'<div class="note oral-resume"><b>Saved round</b><p>Continue at scenario '+(oralSession.index+1)+' of '+oralSession.ids.length+'.</p><button class="primary" data-oral="resume">Resume round</button></div>':'')+
 '<div class="oral-controls"><label for="oral-topic">Topic<select id="oral-topic">'+oralTopicOptions()+'</select></label><label for="oral-pool">Question source<select id="oral-pool"><option value="all">All questions</option><option value="unseen">Not rated yet</option><option value="review">Flagged for review</option></select></label><label for="oral-size">Round length<select id="oral-size"><option value="10">10 scenarios</option><option value="25">25 scenarios</option><option value="50">50 scenarios</option><option value="100">100 scenarios</option><option value="all">Entire selection</option></select></label><label class="oral-check"><input type="checkbox" id="oral-shuffle"> Shuffle question order</label></div><p id="oral-eligible" class="muted" aria-live="polite"></p><div class="actions"><button class="primary" data-oral="start" id="oral-start">'+(resume?'Start new round':'Start mock oral')+'</button><button data-oral="browse">Browse question bank</button><a target="_blank" rel="noopener" href="'+oralACS[track]+'">Open FAA ACS ↗</a></div></div>'+
 '<div class="panel oral-topics"><h2>Study by topic</h2><p class="muted">Select an area to practice its questions.</p><div class="oral-topic-grid">'+oralTopicOrder[track].filter(t=>oralRows.some(r=>r[1]===t)).map(t=>{const rows=oralRows.filter(r=>r[1]===t),c=countStats(rows,oralStats);return '<button class="oral-topic-button" data-oral="pick" data-topic="'+escOral(t)+'"><span>'+escOral(t)+'</span><small>'+c.covered+'/'+rows.length+' covered</small></button>'}).join('')+'</div></div>';
 by('oral-topic').value=oralChoice.topic;by('oral-pool').value=oralChoice.pool;by('oral-size').value=oralChoice.size;by('oral-shuffle').checked=oralChoice.shuffle;
 const change=()=>{oralChoice={topic:by('oral-topic').value,pool:by('oral-pool').value,size:by('oral-size').value,shuffle:by('oral-shuffle').checked};const n=eligibleOral().length,k=oralChoice.size==='all'?n:Math.min(n,Number(oralChoice.size));by('oral-eligible').textContent=n+' eligible scenarios · '+k+' in this round';by('oral-start').disabled=!n};
 for(const k of ['oral-topic','oral-pool','oral-size','oral-shuffle'])by(k).onchange=change;change();
 app.onclick=oralAction;
}
function oralBrowse(){
 oralMode='browse';
 app.innerHTML='<div class="panel"><div class="row"><h2>Question library</h2><button data-oral="setup">‹ Practice setup</button></div><p>Search questions, explanations, follow-ups and references. Expand a question to study the complete answer.</p><div class="filters"><input id="oral-search" type="search" placeholder="Search weather, VOR, 61.57…" aria-label="Search question bank"><select id="oral-browse-topic" aria-label="Filter questions by topic">'+oralTopicOptions()+'</select><select id="oral-browse-pool" aria-label="Filter by progress"><option value="all">All questions</option><option value="review">Flagged</option><option value="unseen">Not rated</option><option value="got">Covered</option></select></div><p id="oral-match" class="muted" aria-live="polite"></p><div id="oral-browse-list"></div></div>';
 by('oral-browse-topic').value=oralChoice.topic;
 let limit=40;
 const show=(reset=false)=>{if(reset)limit=40;const q=by('oral-search').value.toLowerCase().trim(),t=by('oral-browse-topic').value,p=by('oral-browse-pool').value;
 const rows=oralRows.filter(r=>selectedTopic(r,t)&&(p==='all'||(p==='unseen'?!oralStats[r[0]]:oralStats[r[0]]===p))&&r.slice(1).join(' ').toLowerCase().includes(q));
 by('oral-match').textContent=rows.length+' matches · showing '+Math.min(rows.length,limit);
 by('oral-browse-list').innerHTML=rows.slice(0,limit).map(r=>'<details class="oral-library-item"><summary><small>'+escOral(r[1])+'</small><span>'+escOral(r[2])+'</span></summary><h3>Suggested answer</h3><p>'+escOral(r[3])+'</p><h3>Follow-up</h3><p>'+escOral(r[4])+'</p><h3>Discussion</h3><p>'+escOral(r[5])+'</p>'+oralLinks(r)+'</details>').join('')+(limit<rows.length?'<button id="oral-more">Show 40 more</button>':'');
 if(by('oral-more'))by('oral-more').onclick=()=>{limit+=40;show(false)};
 };
 by('oral-search').oninput=()=>show(true);by('oral-browse-topic').onchange=by('oral-browse-pool').onchange=()=>show(true);show(true);app.onclick=oralAction;
}
function oralStart(rows){
 if(!rows.length)return;
 let ids=rows.map(r=>r[0]);
 if(oralChoice.shuffle){for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}}
 if(oralChoice.size!=='all')ids=ids.slice(0,Number(oralChoice.size));
 oralSession={ids,index:0,stage:0,results:{}};saveSession();oralAsk();
}
function oralAsk(scroll=true){
 oralMode='ask';
 const r=oralById.get(oralSession.ids[oralSession.index]),n=oralSession.index+1,total=oralSession.ids.length,stage=oralSession.stage;
 app.innerHTML='<div class="panel read oral-question"><div class="row"><small>'+escOral(r[1])+'</small><span class="muted">Scenario '+n+' / '+total+'</span></div><progress aria-label="Round progress" value="'+(n-1)+'" max="'+total+'"></progress><h2 id="oral-question-title" tabindex="-1">'+escOral(r[2])+'</h2><p>Answer aloud, including your reasoning.</p>'+
 (stage===0?'<button class="primary" data-oral="follow">Examiner follow-up</button>':'<div class="note" id="oral-follow"><b>Examiner follow-up</b><p>'+escOral(r[4])+'</p></div>')+
 (stage===1?'<button class="primary" data-oral="reveal">Show answers &amp; discussion</button>':'')+
 (stage===2?'<div id="oral-answers"><h3>Suggested answer</h3><p>'+escOral(r[3])+'</p><h3>Follow-up discussion</h3><p>'+escOral(r[5])+'</p>'+oralLinks(r)+'<p>How did your response compare?</p><div class="actions"><button data-oral="review">Needs review</button><button class="primary" data-oral="got">Covered it</button></div></div>':'')+
 '<div class="actions oral-question-tools"><button data-oral="skip">Skip for now</button><button data-oral="setup">Save &amp; exit</button></div></div>';
 app.onclick=oralAction;
 if(scroll){window.scrollTo(0,0);by('oral-question-title').focus({preventScroll:true})}
}
function oralDone(){
 oralMode='done';
 const results=oralSession.results,ids=oralSession.ids,got=ids.filter(i=>results[i]==='got').length,review=ids.filter(i=>results[i]==='review'),skipped=ids.filter(i=>!['got','review'].includes(results[i]));
 saveOral(track+':session',null);
 app.innerHTML='<div class="panel read"><small>Round complete</small><h2>'+got+' of '+ids.length+' covered</h2><div class="oral-metrics"><div><b>'+got+'</b><span>Covered</span></div><div><b>'+review.length+'</b><span>Review</span></div><div><b>'+skipped.length+'</b><span>Skipped</span></div></div><p>Review any uncertain answers with your instructor. Your overall question-bank progress is saved on this device.</p>'+
 (review.length?'<h3>Flagged questions</h3>'+review.map(id=>{const r=oralById.get(id);return '<details><summary>'+escOral(r[2])+'</summary><p>'+escOral(r[3])+'</p><b>'+escOral(r[4])+'</b><p>'+escOral(r[5])+'</p>'+oralLinks(r)+'</details>'}).join(''):'')+
 '<div class="actions">'+(review.length||skipped.length?'<button class="primary" data-oral="retry">Retry review &amp; skipped</button>':'')+'<button data-oral="setup">Practice setup</button><a href="#orals">Choose another oral</a></div></div>';window.scrollTo(0,0);app.onclick=oralAction;
}
function oralAction(e){
 const b=e.target.closest('[data-oral]');if(!b||!app.contains(b))return;const a=b.dataset.oral;
 if(a==='setup'){if(oralMode==='done')oralSession=null;oralSetup();window.scrollTo(0,0);return}
 if(a==='browse'){oralBrowse();return}
 if(a==='pick'){oralChoice.topic=b.dataset.topic;oralChoice.pool='all';oralSetup();by('oral-topic').focus();window.scrollTo(0,0);return}
 if(a==='start'){oralStart(eligibleOral());return}
 if(a==='resume'){oralAsk();return}
 if(a==='retry'){const rows=oralSession.ids.filter(i=>oralSession.results[i]!=='got').map(i=>oralById.get(i));oralChoice.size='all';oralStart(rows);return}
 if(!oralSession||oralMode!=='ask')return;
 if(a==='follow'||a==='reveal'){oralSession.stage=a==='follow'?1:2;saveSession();oralAsk(false);by(a==='follow'?'oral-follow':'oral-answers').scrollIntoView({block:'nearest'});return}
 if(!['got','review','skip'].includes(a))return;
 const id=oralSession.ids[oralSession.index];
 if(a!=='skip'){oralSession.results[id]=a;oralStats[id]=a;saveOral(track+':stats',oralStats)}else oralSession.results[id]='skip';
 oralSession.index++;oralSession.stage=0;saveSession();
 if(oralSession.index>=oralSession.ids.length)oralDone();else oralAsk();
}
