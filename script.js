const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
if(menuButton&&nav){menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}))}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
document.querySelectorAll('[data-placeholder-link]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();alert('Add your channel URL in index.html before publishing this link.')}));
const form=document.getElementById('newsletter-form');if(form)form.addEventListener('submit',e=>{e.preventDefault();document.getElementById('newsletter-message').textContent='Thanks for your interest! Email signup is not connected yet.';});
