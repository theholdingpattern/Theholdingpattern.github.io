const email='TheHoldingPattern@Outlook.com';
const instagram='https://www.instagram.com/knotyourcfi/';
const youtube='https://www.youtube.com/@TheHoldingPatternAviation';
const tiktok='https://www.tiktok.com/@theholdingpattern';
const discordInvite = 'https://discord.gg/aWuzemV4cB';
const books='https://www.faa.gov/regulations_policies/handbooks_manuals/aviation';
const acs='https://www.faa.gov/training_testing/testing/acs';
const pages={
 resources:['Aviation Knowledge','Try a flight scenario, practice a checkride or open the pilot tools.',{'My Hangar':'my-hangar.html','Flight School Finder':'my-hangar.html#schools','Accident Investigation Lab':'my-hangar.html#lab','Digital Kneeboard':'my-hangar.html#board','Aviation Job Board':'my-hangar.html#jobs','Ask a CFI':'my-hangar.html#question','Anonymous Aviation Confessions':'my-hangar.html#confession','Scholarship Radar':'scholarships.html','Would You Fly?':'#would-you-fly','Aviation Acronyms':'acronyms.html','Pilot Toolbox':'training.html#toolbox','Mock Checkride':'training.html#checkride','CFI Resources':'#lesson-library','Airspace':'#airspace','Flight planning':'#planning','Aircraft systems':'#systems','FAA aviation handbooks':books}],
 'lesson-library':['CFI Resources','Find an endorsement, troubleshoot a student error or run a practice oral.',{'Aviation Acronyms':'acronyms.html','Endorsement Finder':'cfi.html#endorsements','Common Student Errors':'cfi.html#errors','Mock Orals • Private, Commercial & Instrument':'cfi.html#orals','01  Airspace':'#airspace','02  Flight planning':'#planning','03  Aircraft systems':'#systems','Instructor references':'#tools'}],
 airspace:['Airspace','Draw a route across a sectional chart. Have your student mark every airspace boundary, identify the floor and ceiling, and explain what they need before entering each area.',{'FAA aeronautical charts':'https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/vfr/','Lesson library':'#lesson-library'}],
 planning:['Flight Planning','Pick two airports. Ask your student to compare two routes, brief the weather, and explain which conditions would make them delay or divert.',{'Aviation Weather Center':'https://aviationweather.gov/','Lesson library':'#lesson-library'}],
 systems:['Aircraft Systems','Use the electrical diagram in your airplane’s operating handbook. Have the student trace the power supply to the radios and explain how they would recognize a charging problem.',{'FAA aviation handbooks':books,'Lesson library':'#lesson-library'}],
 tools:['Instructor References','Pair the teaching methods in the Aviation Instructor’s Handbook with the applicable Airman Certification Standards.',{'FAA handbook library':books,'Airman Certification Standards':acs}],
 stories:['Pilot Lifestyle','Find our short aviation stories on YouTube, Instagram, and TikTok, or tell us about a flight that changed the way you fly.',{'Anonymous Aviation Confessions':'my-hangar.html#confession','Accident Investigation Lab':'my-hangar.html#lab','Aviation Shorts':instagram,'TikTok':tiktok,'YouTube':youtube,'Share your story':'#share','Discord':discordInvite}],
 share:['Share Your Story','What happened, what did you learn, and what would you tell another pilot? Leave out personal details you want to keep private.',{'Email your story':'mailto:'+email+'?subject=My%20aviation%20story'}],
 about:['The Holding Pattern','Good instruction doesn’t just give someone an answer. It helps them understand how to find it. We bring pilots and instructors together through practical lessons and stories from the cockpit.',{'Explore aviation resources':'resources.html','Meet the community':'#community'}],
 contact:['Let’s Connect','Have a question, an idea, or just want to talk aviation? We’d love to hear from you.',{'Ask a CFI':'my-hangar.html#question','My Hangar':'my-hangar.html','Email':'mailto:'+email,'Instagram':instagram,'TikTok':tiktok,'YouTube':youtube,'Share your story':'#share','Discord':discordInvite}]
};

pages.community = pages.contact;

const panel = document.querySelector('dialog');
const closeButton = panel.querySelector('button');

function display([title, description, links]) {
  panel.querySelector('h2').textContent = title;
  panel.querySelector('p').textContent = description;
  const box = panel.querySelector('div');
  box.className = '';
  panel.querySelector('p').hidden=false;
  box.textContent = '';
  for (const [label, href] of Object.entries(links)) {
    const link = document.createElement('a');
    link.textContent = label;
    if (href) link.href = href;
    else {
      link.setAttribute('aria-disabled', 'true');
      link.title = 'Coming soon';
      link.style.color = '#bababa';
      link.style.cursor = 'default';
    }
    box.appendChild(link);
  }
  if (!panel.hasAttribute('open')) {
    if (panel.showModal) panel.showModal();
    else panel.setAttribute('open', '');
  }
  panel.scrollTop = 0;
  closeButton.focus();
}

function closePanel() {
  if (!panel.hasAttribute('open')) return;
  if (panel.close) panel.close();
  else panel.removeAttribute('open');
}

function isPage(key) {
  return Object.prototype.hasOwnProperty.call(pages, key);
}

function dismiss() {
  if (isPage(location.hash.slice(1))) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  closePanel();
}

// Would You Fly? Each case has four choices with individual debriefs.
const cases = [
 ['The last daylight','Weather','You’re a VFR-only pilot. Home is 45 minutes away. Ceilings ahead are falling below your personal minimum over rising terrain. A suitable airport ten minutes behind you is still clear, with a clear route back and ample fuel. Your passenger needs to get home tonight.',1,
 ['Continue for ten more minutes','Divert to the clear airport now','Descend to stay under the clouds','Orbit here and wait for an improvement'],
 ['Those minutes reduce your distance from the terrain and your time to turn around.','You still have a clear escape route and a suitable landing option. Recheck conditions, advise ATC if applicable and arrange ground transportation.','Lowering your altitude over rising ground erodes obstacle clearance and maneuvering room.','Waiting uses daylight and fuel while the weather may close the route back.'],
 'What weather trend would trigger your diversion before you reached this point?','2'],
 ['The dinner flight','Fuel','You’re planning a night VFR flight in a single-engine airplane. After accounting for the forecast wind and all trip fuel, you expect 5 usable gallons left at destination. Normal cruise burns 8 gallons per hour. Fuel is available before departure.',2,
 ['Depart with the daytime reserve','Count on a lighter headwind','Refuel and recheck weight and balance','Count unusable fuel as backup'],
 ['The daytime minimum does not cover this night flight.','An optimistic wind change is a poor way to close an existing fuel deficit.','Five gallons gives 37½ minutes. The night VFR minimum is 45 minutes, or 6 gallons here. Add a practical buffer beyond that and verify loading.','Unusable fuel cannot be counted on to feed the engine.'],
 'Where could you stop for fuel if you cannot carry enough with this load?','91.151'],
 ['A short runway on a hot day','Performance','You’re at a mountain airport in the afternoon. The only departure runway has 3,100 ft available with a 50 ft obstacle at the end. Using today’s conditions and weight, your flight manual gives 3,350 ft to clear 50 ft.',0,
 ['Wait or reduce weight and recalculate','Use the shorter ground roll figure','Depart using sea-level chart numbers','Start the roll and judge by feel'],
 ['The charted distance exceeds what you have by 250 ft. Reassess after conditions or loading change and allow a safety margin.','Ground roll ends at liftoff. You still have an obstacle to clear.','Sea-level figures do not represent the air density at this airport.','An improvised acceleration check cannot make up for a known performance shortfall.'],
 'Which performance chart inputs change if you wait until morning?','11'],
 ['The extra bag','Loading','A passenger adds a 25 lb bag to the rear compartment. You’re still 40 lb under maximum takeoff weight, but the calculated center of gravity is now aft of the approved limit.',3,
 ['Depart because total weight is legal','Fly until fuel burn corrects it','Ask the passenger to hold the bag','Repack or offload and verify the envelope'],
 ['Total weight is only one limit. The CG is already outside the approved envelope.','You must meet limits at departure. Fuel burn can also move the CG farther aft.','An unsecured bag creates a cabin hazard and the new loading still needs verification.','Secure the new load, check station limits and calculate CG for departure and landing, accounting for fuel burn.'],
 'How would this airplane’s CG move as fuel burns?','91.9'],
 ['The gust that matters','Wind','Runway heading is 180°. Wind is from 240° at 10 kt gusting 20, on the same north reference. Your personal crosswind limit is 12 kt including gusts. You’re still parked and have time to wait.',1,
 ['Use only the steady wind','Wait for winds within your limits','Assume half the gust is crosswind','Let the passenger decide'],
 ['The steady component is about 9 kt, but your limit includes the gusts.','At 60° off the runway, the gust crosswind is about 17 kt. Wait and recheck or evaluate another suitable runway.','Half the speed is the headwind component at this angle. The crosswind is about 87 percent.','The passenger can help adjust travel plans. The flight decision belongs to the PIC.'],
 'Can you reproduce both components in Pilot Toolbox?','11'],
 ['A stain under the wing','Airworthiness','On preflight, a fresh blue stain below a fuel tank is wet and you smell avgas. You have not identified the source. The airplane is booked solid tomorrow.',2,
 ['Wipe it off and start up','Fly a short local circuit to test it','Keep the engine off and request maintenance','Top off the tank and check after landing'],
 ['Cleaning the surface cannot establish that a possible leak has stopped.','A suspected leak needs evaluation before flight. A test circuit exposes you to fuel loss and fire risk.','Treat it as a possible fuel leak. Keep ignition sources away and have qualified maintenance evaluate it before considering flight.','More fuel does not resolve a potential leak or establish airworthiness.'],
 'What information would you give maintenance about where and when you found the stain?','91.7'],
 ['Two miles at the tower','Airspace','An operating Class D airport reports 2 statute miles visibility with a 2,500 ft ceiling. You’re on the ramp planning a basic VFR departure. No special VFR clearance is in effect.',0,
 ['Wait for basic VFR conditions and reassess','Go because the ceiling is high enough','Depart if another pilot just did','Use a taxi clearance as permission to depart'],
 ['Basic VFR departure here requires at least 3 SM reported ground visibility. Recheck weather along the route and your personal limits too.','The ceiling alone does not satisfy the visibility requirement.','You do not know the other flight’s clearance or operating rules.','Taxi instructions do not authorize takeoff or change weather requirements.'],
 'What else would you check if visibility improved to exactly 3 SM?','91.155'],
 ['A passenger after dark','Currency','A friend asks for a flight two hours after sunset. You’re a private pilot flying a single-engine land trainer under Part 91. In the past 90 days you logged only daytime takeoffs and landings. No exception applies.',3,
 ['Go because your day currency is current','Have your friend watch for traffic','Make three landings with your friend aboard','Reschedule the passenger flight for daytime'],
 ['Day currency alone does not qualify you to carry this passenger at this time.','An extra lookout cannot satisfy the pilot’s experience requirement.','Your friend would already be aboard before you regained currency.','Verify day currency and all other requirements first. For night passengers, ordinarily you need three takeoffs and three full-stop landings as sole manipulator in the preceding 90 days, in the applicable category, class and type if required, during the period from one hour after sunset to one hour before sunrise.'],
 'How does the passenger currency window differ from the time used for logging night flight?','61.57']
];
const flightStyle=document.createElement('style');
flightStyle.textContent=`
dialog .fly {display:grid;gap:10px;min-width:0}
dialog .fly button {position:static;display:flex;align-items:center;gap:12px;padding:12px 14px;min-height:48px;border:1px solid #604044;border-radius:12px;background:#1c1718;color:white;font:700 16px/1.3 Barlow,Arial;text-align:left}
dialog .fly button:hover{border-color:#fc5759;background:#301719}
dialog .fly button b{color:#ff787a;font:700 17px Barlow,Arial}
dialog .fly .next{background:#c50710;border-color:#fb4247;justify-content:center}
dialog .fly h3{font:700 24px/1.15 Barlow,Arial}
dialog .fly p{margin:0 0 6px}
dialog .fly .tag{font:700 12px/1.5 Barlow,Arial;letter-spacing:1.2px;color:#ff8787;text-transform:uppercase}
dialog .fly section{border-left:3px solid #f42b32;background:#ffffff08;padding:12px;overflow-wrap:anywhere}
dialog .fly section strong{display:block;margin-bottom:6px;color:white}
dialog .fly small{font-size:13px;color:#cfc5c5}
dialog .fly a{padding:10px 0}
dialog .fly a:after{content:none}
@media(max-width:500px){dialog:has(.fly){padding:22px 18px;max-height:88dvh}}
`;
document.head.appendChild(flightStyle);
pages['would-you-fly']=['Would You Fly?', 'You’re the pilot in command. Pick your next move.', {}];
function weeklyIndex(date){
 const monday=Date.UTC(2026,11,28);
 const localDay=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
 return ((Math.floor((localDay-monday)/604800000)%cases.length)+cases.length)%cases.length;
}
function flyCase(i=weeklyIndex(new Date()),pick=null){
 const [name,topic,scenario,best,options,notes,reflection,source]=cases[i];
 const area=panel.querySelector('div');
 area.className='fly';
 area.textContent='';
 const answered=pick!==null;
 panel.querySelector('p').hidden=answered;
 function add(tag,label,cls='',parent=area){
  const el=document.createElement(tag);
  el.className=cls;el.textContent=label;parent.appendChild(el);return el;
 }
 function link(label,href){
  const el=add('a',label);el.href=href;
  if(href.startsWith('https://')){el.target='_blank';el.rel='noopener'}
 }
 function action(label,handler,cls=''){
  const el=add('button',label,cls);el.type='button';el.onclick=handler;return el;
 }
 const weekly=i===weeklyIndex(new Date());
 add('span',(weekly?'This week':'Practice')+'  •  '+topic+'  /  '+(i+1)+' of '+cases.length,'tag');
 const heading=add('h3',name);heading.tabIndex=-1;
 if(!answered){
  add('p',scenario);
  options.forEach((option,n)=>{
   const button=action('',()=>flyCase(i,n));
   add('b','ABCD'[n],'',button);add('span',option,'',button);
  });
  add('small','A new featured scenario every Monday. Your choice stays private.');
 }else{
  add('small','You chose “'+options[pick]+'”');
  const result=add('section','');
  add('strong',pick===best?'Best fit for these conditions':'Consider the risk','',result);
  add('p',notes[pick],'',result);
  if(pick!==best){
   add('strong','Recommended • '+options[best],'',result);
   add('p',notes[best],'',result)
  }
  add('p',reflection);
  action('Next scenario →',()=>flyCase((i+1)%cases.length),'next');
  action('Try this scenario again',()=>flyCase(i));
  if(source.includes('.'))link('14 CFR § '+source+' ↗','https://www.law.cornell.edu/cfr/text/14/'+source);
  else link('FAA Pilot’s Handbook • Chapter '+source+' ↗','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak');
  if(topic==='Wind'||topic==='Fuel')link('Open Pilot Toolbox →','training.html#toolbox');
  if(discordInvite)link('Discuss on Discord →',discordInvite);
 }
 add('small','U.S. Part 91 airplane training exercise. Use current conditions and aircraft guidance for real flights.');
 link('‹ Back to Resources','#resources');
 heading.focus({preventScroll:true});panel.scrollTop=0;
}

// Section links are real pages. Keep older bookmarks and activity back links working.
const sections = ['resources', 'stories', 'about', 'contact'];
const section = document.body.dataset.section;
if (sections.includes(section)) {
  const [, description, links] = pages[section];
  document.querySelector('.lead p').textContent = description;
  const grid = document.querySelector('.grid');
  for (const [label, href] of Object.entries(links)) {
    const card = document.createElement('a');
    card.href = href;
    card.className = 'tile';
    const title = document.createElement('h2');
    title.textContent = label;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = (section === 'contact' || section === 'stories' || href.startsWith('https:')) ? '↗' : '→';
    card.append(title, arrow);
    grid.append(card);
  }
}

function route() {
  const key = location.hash.slice(1);
  if (sections.includes(key)) {
    if (section !== key) {
      location.replace(key + '.html');
      return;
    }
    dismiss();
    return;
  }
  if (isPage(key)) {
    display(pages[key]);
    if(key==='would-you-fly') flyCase();
  }
  else closePanel();
}

window.addEventListener('hashchange', route);
closeButton.addEventListener('click', dismiss);
panel.addEventListener('cancel', event => {
  event.preventDefault();
  dismiss();
});
panel.addEventListener('click', event => {
  if (event.target !== panel) return;
  const rect = panel.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
});
route();

