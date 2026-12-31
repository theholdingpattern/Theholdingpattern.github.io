'use strict';
const by=id=>document.getElementById(id),app=by('app'),ac='https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_61-65K.pdf',current='https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.current/documentNumber/61-65';
const ref=n=>'<a target="_blank" rel="noopener" href="https://www.ecfr.gov/current/title-14/section-'+n+'">§ '+n+' ↗</a>';
const samples=labels=>labels.split(', ').map(label=>{
 const page=40+[3,10,15,20,25,31,36,41,47,52,57,61,67,72,78,84,89,94,96].findIndex(end=>end>=Number(label.slice(2)));
 return '<a href="'+ac+'#page='+page+'" target="_blank" rel="noopener">FAA sample '+label+'</a>';
}).join('');
const finder=[
 ['Solo','First student solo','A.3, A.4, A.6','61.87','Review the pre-solo written test and errors, flight training and proficiency, then the initial make-and-model authorization. Check limitations and dates.'],
 ['Solo','Additional 90-day period','A.7','61.87','Check the specific make and model, recent training, current proficiency and dates. Do not extend an old entry by changing its date.'],
 ['Solo','Student solo at night','A.5','61.87','Check night training, airport-specific preparation and the underlying solo authorization.'],
 ['Solo','Practice at another airport within 25 NM','A.8','61.93','Review route and destination training, purpose and every condition in paragraph (b)(1).'],
 ['Solo','Solo cross-country • XC','A.9, A.10','61.93','Separate cross-country proficiency and aircraft authorization from review of the individual flight plan. Check current solo privileges and any exception.'],
 ['Solo','Repeated solo cross-country • XC up to 50 NM','A.11','61.93','Use paragraph (b)(2) to check the specific route, airports, training and conditions.'],
 ['Solo','Class B airspace or airport','A.12, A.13','61.95 91.131','Match the airspace or airport to the training. Check dates and prohibited locations. An endorsement does not replace ATC clearance.'],
 ['Tests','Practical test prerequisites','A.1, A.2','61.39','Check recent preparation, readiness, and knowledge-test deficiency review where applicable. Also consult the rating-specific sample.'],
 ['Tests','Private pilot • PPL','A.36, A.37','61.103 61.105 61.107 61.109 61.39','A.36 covers knowledge. A.37 covers proficiency. Check A.1 and A.2 for practical test prerequisites.'],
 ['Tests','Commercial pilot • CPL','A.38, A.39','61.123 61.125 61.127 61.129 61.39','Match the knowledge or practical test to the applicable path. Check A.1 and A.2 before recommending the applicant.'],
 ['Tests','Instrument rating • IFR','A.42, A.43, A.44','61.65 61.39','Check knowledge, proficiency and instrument practical test prerequisites separately. Review logged preparation and missed knowledge areas.'],
 ['Tests','CFI initial • airplane','A.45, A.46, A.47','61.183 61.185 61.187 61.195','Check instructor qualifications, FOI applicability, flight instructor knowledge and practical requirements. Review spin training and separate prerequisites.'],
 ['Tests','Retest after a failure','A.77','61.49','Review the notice of disapproval, additional training, instructor recommendation and any instructor-test exceptions.'],
 ['Tests','Home study knowledge review','A.86','61.35','Match the home-study review to the test and verify acceptable evidence of preparation.'],
 ['Reviews','Flight review','A.69','61.56','Review applicable exceptions and required content. Completion depends on satisfactory performance.'],
 ['Reviews','Instrument proficiency check • IPC','A.71','61.57','Verify instructor qualifications and the applicable IPC task table. Distinguish an IPC from ordinary currency practice.'],
 ['Aircraft','Complex airplane','A.72','61.31','Check the aircraft definition, ground and flight training, and exceptions under paragraph (e).'],
 ['Aircraft','High-performance airplane','A.73','61.31','Check the power of an individual engine and applicable exceptions under paragraph (f).'],
 ['Aircraft','High-altitude pressurized aircraft','A.74','61.31','Review the altitude criteria and separate ground and flight training in paragraph (g).'],
 ['Aircraft','Tailwheel airplane','A.75','61.31','Review proficiency items and any prior experience exception under paragraph (i).']
];
const errors=[
 ['Preflight','Loses their place after an interruption','A fuel check gets skipped when a passenger asks a question.','The student is following a memorized flow without a restart point.','Pause and mark the last confirmed item. Resume from a known point using the aircraft checklist.','On the ground, interrupt a practice walkaround and ask the student to demonstrate a safe restart.'],
 ['Ground','Eyes stay inside during taxi','The pilot studies the diagram while rolling toward an intersection.','Trying to solve the whole route while moving.','Stop somewhere safe and clear, then confirm the route. Ask ATC if uncertain.','Trace the next two turns on an airport diagram and point out every hold line.'],
 ['Takeoff','Drifts off the centerline','The student notices lateral movement only after it grows.','Near-field fixation or delayed directional corrections.','Ask where the far end of the centerline sits in the windshield. Separate drift control from nose alignment.','Rehearse control roles and an instructor takeover point before the next takeoff.'],
 ['Maneuvers','Chases altitude in turns','Altitude oscillates and bank varies with every correction.','Too much attention on one instrument.','Establish the sight picture, cross-check, then make one small correction and allow time to see its effect.','In a trainer or simulator, have the student verbalize the change in bank before correcting altitude.'],
 ['Maneuvers','Trims before stabilizing','Student uses trim to chase the target and continues to oscillate.','Trim is being used as the primary pitch control.','Establish the desired attitude and power, stabilize, then trim to relieve sustained control pressure.','Practice one level-flight speed change at a time. Ask what pressure remains before trimming.'],
 ['Maneuvers','Treats a stall as a fixed speed','The student only watches the airspeed tape.','Confusing a published speed with critical angle of attack.','Ask what happens to required lift in a level turn. Connect load factor to the stall indications.','Compare two instructor-led simulator demonstrations and identify the earliest cues.'],
 ['Landing','Overshoots the base-to-final turn','The student tries to hurry the nose around with rudder.','Late turn planning and pressure to salvage the approach.','Discuss the skid hazard and prioritize a go-around over forcing alignment.','Use a ground diagram with different winds and brief a go-around trigger.'],
 ['Landing','Rounds out too high','The student starts the transition early and loses the height picture.','Looking too close to the nose or misreading runway width.','Demonstrate the sight picture and shift visual attention farther down the runway. Go around if unstable.','Compare cockpit views on wide and narrow runways in a simulator.'],
 ['Landing','Drifts sideways in the flare','The nose points straight but the runway centerline slides sideways.','Confusing heading alignment with drift correction.','Ask which cue shows sideways motion and which shows alignment. Follow the aircraft-specific crosswind technique.','Pause a replay just before touchdown and identify both cues.'],
 ['Landing','Tries to force down a bounce','A second impact follows a large forward input.','Fixating on finishing the landing.','Brief when a go-around is needed and review the manufacturer’s bounced landing guidance.','Talk through a severe bounce on the ground and identify the go-around decision.'],
 ['Instrument','Fixates on the localizer','Heading corrections grow while glideslope and airspeed drift.','A narrow scan and late corrections.','Return to attitude and power, then check the trend before adding a correction.','Replay a simulated intercept. Name the two indications that stopped getting attention.'],
 ['Instrument','Starts an approach with the wrong source','The needles look plausible but the selected navigation source is wrong.','The briefing omitted a mode and source check.','Have the student point to the active source, mode annunciations and expected indications.','Practice an approach change in the simulator and verify setup against the new procedure.']
];
const tracks={
 private:['Private Pilot','FAA-S-ACS-6C',[
 ['Passenger currency','A friend wants to fly two hours after sunset. You flew three daytime touch-and-goes last week. Is that enough?','It does not establish night passenger currency. Check the preceding 90 days for three takeoffs and full-stop landings during the required night window, as sole manipulator, in the proper category, class and type if required.','Which definition of night applies here?','One hour after sunset through one hour before sunrise for this passenger rule.','61.57'],
 ['Sharing expenses','A stranger offers to pay for your rental if you fly them to a meeting. What concerns you?','Identify compensation and the lack of a shared purpose. The ordinary expense-sharing exception requires a genuine common purpose and the pilot paying at least a pro rata share of eligible costs.','Which costs are eligible for sharing under this exception?','Fuel, oil, airport expenditures and rental fees.','61.113'],
 ['Fuel','Your day VFR airplane trip leaves 35 minutes of fuel at normal cruise. What if you must plan it as a night flight?','Account for forecast weather and winds to the first intended landing. The airplane minimum after that is 30 minutes by day or 45 minutes at night at normal cruising speed. The proposed night plan falls short.','What would make you plan more?','Explain uncertainty in winds, routing, traffic or diversion options and set a personal margin.','91.151'],
 ['Airworthiness','A landing light is inoperative. Does a daylight departure settle the question?','No. Determine the applicable MEL or other legal path. For an eligible aircraft without an MEL, review type-design requirements, equipment lists, operating rules and ADs.','If the item can be deferred, what remains?','Check removal or deactivation, placarding, applicable maintenance records and a determination that the item is not hazardous.','91.213'],
 ['Performance','The departure field is high and hot. Which chart will you start with?','Use the airplane’s performance data with actual weight, pressure altitude, temperature, wind, runway condition and configuration. Compare ground roll and obstacle distance separately.','What else matters after liftoff?','Check climb performance, obstacles and terrain, and explain the margin or departure alternative.','91.103'],
 ['Weather','Your destination stays VFR, but ceilings lower along the route. How do you decide?','Evaluate the whole route, terrain, airspace, visibility, trends, fuel and alternatives. Establish a diversion decision before options narrow.','If the ceiling drops below your personal minimum?','Use the planned alternative early. Explain how you will remain clear of hazards and comply with applicable weather minima.','91.155'],
 ['Weight and balance','The airplane is below maximum weight. Can the loading still be unsafe?','Yes. Calculate moment and center of gravity using the aircraft-specific data. Compare weight and CG with the envelope throughout the flight.','What changes after fuel burn?','Recompute the landing condition using the actual fuel arm. Do not assume the CG always moves the same way.','91.9'],
 ['Navigation','Your predicted groundspeed is 110 knots. You actually cover 45 NM in 30 minutes. What changes?','Actual groundspeed is 90 knots. Recalculate remaining time, fuel use, reserve and diversion options.','At 9 gallons per hour, what does another 90 NM require at that speed?','One hour and 9 gallons for that leg alone. Add other applicable fuel needs and reserves.','91.103']
 ]],
 commercial:['Commercial Pilot','FAA-S-ACS-7B',[
 ['Holding out','You offer the public on-demand trips in an airplane you supply. Does your commercial certificate cover the operation?','Pilot privileges alone do not authorize the operation. Identify compensation, transportation, holding out, operational control and the applicable operator certification requirements.','Would advertising on social media matter?','It can be evidence of holding out. The full facts and any applicable exception still matter.','119.1'],
 ['Privileges','A commercial airplane pilot without an instrument rating wants a paid passenger trip at night. What do you check?','Review the certificate limitations. The standard airplane limitation bars carrying passengers for hire at night or on cross-country flights beyond 50 NM without the applicable instrument qualification.','Does staying within 50 NM fix the night restriction?','No. Night is a separate limitation. Operator authority must also be established.','61.133'],
 ['Inspections','A school supplies the airplane for paid instruction. The 100-hour inspection is due. Can you teach for ten extra hours?','No general grace period. For an operation subject to this rule the overrun is limited to reaching a place where the inspection can be done, with a maximum of ten hours.','How does an allowed overrun affect the next interval?','It counts toward the next 100 hours. Check applicability, records and exceptions.','91.409'],
 ['Operational control','A customer calls a contract a dry lease, but the provider picks the crew and controls the trips. What matters?','Examine who actually exercises authority over initiating, conducting and terminating each flight. A contract label alone does not determine the operating rules.','What would you ask to see?','The lease, crew arrangements, payment flow, maintenance responsibilities and evidence of who makes operational decisions.','1.1'],
 ['High performance','A twin has two 180 hp engines. Does their combined power alone trigger the high-performance endorsement?','No. The test is an engine of more than 200 horsepower. Consider the other ratings, training and endorsements independently.','What if a single engine is rated at exactly 200 hp?','Exactly 200 does not exceed 200. Check all other requirements.','61.31'],
 ['Load factor','In a steady coordinated level turn at 60 degrees of bank, what changes?','Load factor is about 2 G. At unchanged weight and configuration, stall speed becomes roughly 1.41 times the wings-level 1 G value.','If the reference value was 50 knots?','About 71 knots under those assumptions. Explain why this is not an aircraft limitation or a target speed.','91.9'],
 ['Power-off accuracy','You are high on a simulated power-off accuracy approach. How do you manage the remaining energy?','Discuss wind, speed, geometry, configuration and permitted drag devices. Use aircraft limitations and a safe escape plan.','What if meeting the target would require an unsafe maneuver?','Prioritize safety and discontinue as appropriate. Discuss the task-specific evaluation consequences separately.','91.9'],
 ['Client pressure','A client will miss a meeting if you wait for a storm to move. Walk through your decision.','Identify external pressure, weather trends, fuel, escape routes and applicable operating rules. Offer a delay, diversion or ground alternative.','Who has final authority over operation of the aircraft as PIC?','The pilot in command. Also respect any applicable operational control or dispatch requirements.','91.3']
 ]],
 instrument:['Instrument Rating','FAA-S-ACS-8C',[
 ['Recent experience','You logged six approaches but no holding in the relevant period. Are the approaches alone enough?','No. For the usual airplane currency route, check six approaches, holding procedures and tasks, plus intercepting and tracking courses using navigational electronic systems within the six calendar months preceding the flight month. Verify conditions, equipment and logging.','When does an IPC become necessary under the usual rule?','After failing to meet the experience requirements for more than six calendar months, subject to the regulation’s exceptions.','61.57'],
 ['Alternate','Your airplane destination has an applicable standard approach. The forecast is 1,800 feet and 5 SM throughout the ETA window. File an alternate?','Yes. The usual exception requires at least 2,000 feet above airport elevation and 3 SM throughout one hour before to one hour after ETA, with a qualifying procedure.','Are those the alternate airport’s planning minima?','No. Evaluate alternate eligibility, published restrictions, applicable minima and equipment separately.','91.169'],
 ['Fuel','A required alternate adds 25 minutes after a 90-minute destination leg. What time remains to budget?','For this airplane example include the destination, the alternate and another 45 minutes at normal cruising speed. The simplified total is 160 minutes.','Can you multiply all 160 minutes by one generic fuel flow?','Use phase-specific performance and forecast conditions, including approach, missed approach, routing and margins.','91.167'],
 ['Minimums','At DA only the approach light system is visible. Can you continue all the way to touchdown?','Lights alone do not authorize touchdown. Confirm required flight visibility and normal landing position. With approach lights alone do not descend below 100 feet above TDZE unless the specified red terminating bars or red side row bars are distinctly visible and identifiable.','What if the required conditions are absent at DA?','Immediately execute the appropriate missed approach.','91.175'],
 ['Lost communications','In IFR flight you lose radios and encounter VFR conditions. What is the first branch of the rule?','Continue under VFR and land as soon as practicable. Explain terrain, weather and airport selection.','If the VFR provision cannot apply, what else must you resolve?','Use the rule’s route, altitude and clearance-limit provisions, including vector and expected-clearance details.','91.185'],
 ['VOR check','Your IFR route relies on VOR equipment. What record would you verify?','Check an applicable approved maintenance route or an operational check within the preceding 30 days. Identify the check method and its tolerance.','What do you record for the operational check?','Date, place, bearing error and signature in the appropriate record.','91.171'],
 ['Approach briefing','ATC changes your approach just before the final segment. What do you verify?','Confirm the clearance and correct procedure, navigation source, fixes, course, constraints, minimums, missed approach and current notices. Ask for time or vectors if needed.','Where would you verify an equipment outage?','Review current NOTAMs and procedure notes and reassess equipment eligibility and minima before proceeding.','91.103'],
 ['In-flight malfunction','In controlled airspace under IFR, a required navigation receiver fails. What information should ATC get?','Report the malfunction as soon as practical. Include identification, affected equipment, impairment to IFR operation and the help you want.','What does that change in your plan?','Reassess capability for the route, destination, approach and alternate and request a suitable amended clearance.','91.187']
 ]]
};
function catalog(isFinder){
 const rows=isFinder?finder:errors;
 app.innerHTML=(isFinder?'<div class="note">Selected Part 61 airplane situations • FAA AC 61-65K, Appendix A. These are starting points, not a complete sign-off checklist. Verify instructor authority, applicant records, aircraft, timing, exceptions and current wording before signing.<div class="actions"><a href="'+current+'">Check current revision</a><a href="'+ac+'#page=34">FAA sample endorsements</a></div></div>':'')+'<div class="filters"><input id="search" type="search" placeholder="'+(isFinder?'Search solo, A.37, 61.39, IPC…':'Search flare, taxi, localizer…')+'" aria-label="Search entries"><select id="group" aria-label="Filter by topic"><option value="">All topics</option>'+[...new Set(rows.map(r=>r[0]))].map(x=>'<option>'+x+'</option>').join('')+'</select></div><p class="muted" id="count" aria-live="polite"></p><div class="stack" id="cards"></div>';
 function show(){
  let text=by('search').value.toLowerCase().trim(),group=by('group').value;
  const result=rows.filter(r=>(!group||r[0]===group)&&r.join(' ').toLowerCase().includes(text));
  by('count').textContent=result.length+' matches'+(result.length?' • Tap a topic to expand':' • Try a shorter search');
  by('cards').innerHTML=result.map(([topic,n,a,b,c,d])=>'<details class="panel"><summary><small>'+topic+'</small> &nbsp; '+n+(isFinder?' • '+a:'')+'</summary>'+(isFinder?'<p>'+c+'</p><div class="actions">'+b.split(' ').map(ref).join('')+samples(a)+'</div>':[['What you see',a],['Possible cause',b],['Coaching cue',c],['Practice',d]].map(([t,p])=>'<b>'+t+'</b><p>'+p+'</p>').join(''))+'</details>').join('')
 }
 by('search').oninput=by('group').onchange=show;show()
}
const button=(label,cmd,primary=false)=>'<button '+(primary?'class="primary" ':'')+'data-act="'+cmd+'">'+label+'</button>';
let list,index,review,track;
function oralMenu(){
 app.innerHTML='<div class="tiles">'+Object.entries(tracks).map(([id,[title,acs,qs]])=>'<div class="card"><small>'+acs+'</small><h2>'+title+'</h2><p>'+qs.length+' scenarios • Follow-up questions • Self-assessment</p><a class="btn primary" href="#'+id+'">Start oral ›</a></div>').join('')+'</div>'
}
function start(qs){
 index=0;review=[];list=qs.slice();for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}ask()
}
function ask(){
 let [topic,question,answer,follow,detail,rule]=list[index];
 app.innerHTML='<div class="read panel"><div class="row"><small>'+topic+'</small><span>'+(index+1)+' / '+list.length+'</span></div><progress aria-label="Progress" value="'+(index+1)+'" max="'+list.length+'"></progress><h2>'+question+'</h2><p>Answer aloud. Explain your reasoning and where you would verify it.</p>'+button('Examiner follow-up','follow',true)+'<div id="follow" hidden><div class="note"><b>Follow-up</b><p>'+follow+'</p></div>'+button('Show discussion points','show',true)+'</div><div id="guide" hidden><h3>Listen for</h3><p>'+answer+'</p><h3>Follow-up discussion</h3><p>'+detail+'</p><div class="actions">'+ref(rule)+'<a href="https://www.faa.gov/training_testing/testing/acs">'+tracks[track][1]+' ↗</a></div><p>How did your response compare?</p><div class="actions">'+button('Review again','review')+button('Covered it','got',true)+'</div></div></div>';
 window.scrollTo(0,0)
}
app.onclick=e=>{
 const cmd=e.target.dataset.act;if(!cmd)return;
 if(cmd==='follow'||cmd==='show'){
  const part=by(cmd==='follow'?'follow':'guide');part.hidden=false;e.target.hidden=true;part.querySelector('button').focus({preventScroll:true});part.scrollIntoView({block:'nearest'});return
 }
 if(cmd==='retry')return start(review);
 if(cmd==='restart')return start(tracks[track][2]);
 if(cmd==='review')review.push(list[index]);
 if(++index<list.length)return ask();
 app.innerHTML='<div class="panel read"><small>Self-assessment</small><h2>'+ (list.length-review.length)+' of '+list.length+' covered</h2><p>'+(review.length?'Review these topics before the next round.':'Try a new order or switch certificates.')+'</p>'+review.map(([t,q,a,f,d,r])=>'<details><summary>'+t+'</summary><b>'+q+'</b><p>'+a+'</p><b>'+f+'</b><p>'+d+'</p>'+ref(r)+'</details>').join('')+'<div class="actions">'+(review.length?button('Retry flagged items','retry',true):'')+button('New round','restart')+'<a href="#orals">Choose oral</a></div></div>';window.scrollTo(0,0)
};
function route(){
 let k=location.hash.slice(1)||'endorsements';
 if(!['endorsements','errors','orals'].includes(k)&&!Object.hasOwn(tracks,k))k='orals';
 track=Object.hasOwn(tracks,k)?k:null;
 const page=track?'orals':k;
 const [title,intro]=track?[tracks[k][0]+' Mock Oral',tracks[k][1]+' • Answer in your own words. No microphone or recording.']:{
 endorsements:['Endorsement Finder','Search by training milestone, regulation or FAA sample number.'],
 errors:['Common Student Errors','Use an observation as a starting point. Test the possible cause with the student before changing your coaching.'],
 orals:['Mock Checkride Orals','Practice an examiner conversation with a partner or on your own. Each scenario includes a follow-up and a debrief.']
 }[k];
 by('title').textContent=title;document.title=title+' • The Holding Pattern';by('intro').textContent=intro;
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',String(a.hash==='#'+page)));
 if(track)start(tracks[k][2]);else if(page==='orals')oralMenu();else catalog(page==='endorsements');
 window.scrollTo(0,0)
}
window.onhashchange=route;route()
