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
const menu=document.querySelector('#menu'),toggle=document.querySelector('.toggle'),modal=document.querySelector('dialog');
const groups=[...menu.querySelectorAll('details')];
function resetMenu(){
 groups.forEach(group=>group.open=false);
 menu.classList.remove('open');
 toggle.setAttribute('aria-expanded','false');
}
toggle.onclick=()=>toggle.setAttribute('aria-expanded',menu.classList.toggle('open'));
document.addEventListener('click',e=>{
 if(!e.target.closest('header')||e.target.closest('a'))resetMenu();
 else groups.forEach(group=>{if(!group.contains(e.target))group.open=false});
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')resetMenu()});
function display([title,description,links]){
 modal.querySelector('h2').textContent=title;
 modal.querySelector('p').textContent=description;
 const box=modal.querySelector('div');
 box.replaceChildren();
 for(const [label,href] of Object.entries(links)){
  const link=document.createElement('a');
  link.textContent=label;link.href=href;box.append(link);
 }
 if(!modal.open)modal.showModal();
 modal.querySelector('button').focus();
}
function route(){
 const key=location.hash.slice(1);
 if(Object.hasOwn(pages,key))display(pages[key]);
 else modal.close();
}
window.addEventListener('hashchange',route);
modal.querySelector('button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))modal.close()};
modal.onclose=()=>{if(Object.hasOwn(pages,location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)};
route();
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const address=e.target.querySelector('input').value.trim();
 const body=encodeURIComponent('Please subscribe '+address+' to The Holding Pattern newsletter.');
 display(['Request a subscription','Send the prepared message in your email app to request updates. If you use webmail, send your request to '+email+'.',{'Open email app':'mailto:'+email+'?subject=Newsletter%20signup&body='+body}]);
};
