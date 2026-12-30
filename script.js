const email='TheHoldingPattern@Outlook.com';
const instagram='https://www.instagram.com/knotyourcfi/';
const books='https://www.faa.gov/regulations_policies/handbooks_manuals/aviation';
const acs='https://www.faa.gov/training_testing/testing/acs';
const pages={
 resources:['Aviation Knowledge','Choose a topic to study or go straight to the FAA handbook library.',{'Airspace':'#airspace','Flight planning':'#planning','Aircraft systems':'#systems','FAA aviation handbooks':books}],
 'lesson-library':['CFI Resources','Pick a lesson for a teaching prompt, a student exercise, and a reference.',{'01  Airspace':'#airspace','02  Flight planning':'#planning','03  Aircraft systems':'#systems','Instructor references':'#tools'}],
 airspace:['Airspace','Draw a route across a sectional chart. Have your student mark every airspace boundary, identify the floor and ceiling, and explain what they need before entering each area.',{'FAA aeronautical charts':'https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/vfr/','Lesson library':'#lesson-library'}],
 planning:['Flight Planning','Pick two airports. Ask your student to compare two routes, brief the weather, and explain which conditions would make them delay or divert.',{'Aviation Weather Center':'https://aviationweather.gov/','Lesson library':'#lesson-library'}],
 systems:['Aircraft Systems','Use the electrical diagram in your airplane’s operating handbook. Have the student trace the power supply to the radios and explain how they would recognize a charging problem.',{'FAA aviation handbooks':books,'Lesson library':'#lesson-library'}],
 tools:['Instructor References','Pair the teaching methods in the Aviation Instructor’s Handbook with the applicable Airman Certification Standards.',{'FAA handbook library':books,'Airman Certification Standards':acs}],
 stories:['Pilot Lifestyle','Find our short aviation stories on Instagram, or tell us about a flight that changed the way you fly.',{'Watch @KnotYourCFI':instagram,'Share your story':'#share'}],
 share:['Share Your Story','What happened, what did you learn, and what would you tell another pilot? Leave out personal details you want to keep private.',{'Email your story':'mailto:'+email+'?subject=My%20aviation%20story'}],
 about:['The Holding Pattern','Good instruction doesn’t just give someone an answer. It helps them understand how to find it. We bring pilots and instructors together through practical lessons and stories from the cockpit.',{'Explore aviation resources':'#resources','Meet the community':'#contact'}],
 contact:['Let’s Connect','Have a question, an idea, or just want to talk aviation? We’d love to hear from you.',{[email]:'mailto:'+email,'Instagram · @KnotYourCFI':instagram,'Share your story':'#share'}]
};
const modal=document.querySelector('dialog');
function display([title,description,links]){
 modal.querySelector('h2').textContent=title;
 modal.querySelector('p').textContent=description;
 const box=modal.querySelector('div');
 box.textContent='';
 for(const [label,href] of Object.entries(links)){
  const link=document.createElement('a');
  link.textContent=label;link.href=href;box.append(link);
 }
 if(!modal.open){if(modal.showModal)modal.showModal();else modal.setAttribute('open','')};
 modal.querySelector('button').focus();
}
function route(){
 const key=location.hash.slice(1);
 if(Object.prototype.hasOwnProperty.call(pages,key))display(pages[key]);
 else closePanel();
}
window.addEventListener('hashchange',route);
function closePanel(){if(modal.close)modal.close();else{modal.removeAttribute('open');modal.onclose()}}
modal.querySelector('button').onclick=closePanel;
modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))closePanel()};
modal.onclose=()=>{if(Object.prototype.hasOwnProperty.call(pages,location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)};
route();
const signup=document.querySelector('#newsletter');
if(signup.getAttribute('action')==='#'){
 signup.addEventListener('submit',event=>{
  event.preventDefault();
  display(['Newsletter signup','Online signup is coming soon. You can still connect with The Holding Pattern on Instagram or by email.',{'Contact us':'#contact','Instagram · @KnotYourCFI':instagram}]);
 });
}
