// The Holding Pattern | fictional aircraft, SI internally, angles in radians.
function flightSchool(readBuild, freeze) {
 const $=id=>document.getElementById(id),{sin,cos,sqrt,atan2,abs,max,min,hypot,exp}=Math,
 clamp=(x,l,h)=>max(l,min(h,x)),D=Math.PI/180,K=.514444,G=9.81,
 types=['As built','Light trainer','Performance','Piston twin','Turboprop','Jet','Glider'],
 defaults={type:0,assist:0,payload:0,cg:0,trim:0,wind:0,head:0,gust:0,shear:0,da:0,ice:0,failure:0,prop:100,lesson:0},
 c={...defaults},trial={kt:75,alpha:6,flap:0,bank:0,height:100,power:75},
 lessons=[
 ['Student pilot · Lift','Hold airspeed constant. Increase angle of attack through the peak, then reduce it. Compare the lift arrows.','Does more angle of attack always increase lift?','No|Yes','Beyond the critical angle, separation reduces the lift coefficient. A stall can occur at any speed.'],
 ['Student pilot · Configuration','Compare flaps up and down at the same speed and angle. Add ice and repeat.','Which change lowers maximum lift here?','Extending flaps|Accumulating ice','Ice changes the airfoil shape and reduces stall margin. Flaps increase camber and usually increase maximum lift.'],
 ['Student pilot · Weight and balance','Add payload. Compare stall speeds, then fly with forward and aft CG using the same trim.','Which CG weakens longitudinal stability?','Aft|Forward','Moving CG aft reduces the restoring pitch moment. Forward CG generally requires more tail downforce.'],
 ['Advanced · Turning flight','Set 60° bank and compare lift needed to hold altitude with lift available. Try a level turn in flight.','In a coordinated level turn at 60°, what is the load factor?','1.4 g|2 g','Only half the lift points up. A 2 g stall occurs at about 1.41 times the 1 g stall speed.'],
 ['Advanced · Energy','Select the glider profile. Compare the marked speeds, then fly power off and review altitude and speed together.','Which speed gives the most time aloft in still air?','Minimum sink|Best glide','Minimum sink minimizes power required. Best glide maximizes lift divided by drag. Pitch trades speed for height.'],
 ['Advanced · Engine out','Build a twin. Fail one engine at altitude and compare the yaw at two speeds. Use Z/X or the rudder controls.','What changes as airspeed falls at fixed thrust?','Rudder authority increases|Rudder authority decreases','Asymmetric thrust creates yaw. VMC depends on configuration and conditions. This model cannot predict a real VMC.'],
 ['Instructor · Stall and yaw','Use Advanced. At altitude compare a coordinated stall with one entered with rudder. Review the two wings.','What allows a spin to develop?','A stall with yaw|Bank alone','Unequal separation can sustain autorotation. This simplified model illustrates entry only. Never use it to learn recovery procedures.'],
 ['Instructor · Atmosphere','Compare ground roll at sea level and high density altitude. Change headwind and crosswind separately.','At the same indicated speed, higher density altitude means…','Lower true airspeed|Higher true airspeed','Lower density requires more true speed for the same dynamic pressure. Headwind reduces required ground speed.'],
 ['Instructor · Controls','Roll with rudder neutral in Realistic. Compare adverse yaw with propeller yaw under power.','Which surface counters adverse yaw?','Rudder|Elevator','Differential drag can yaw the nose opposite the roll. Torque rolls the airplane. P-factor and spiraling slipstream can produce yaw.'],
 ['Systems · Instrument scan','Try a blocked pitot inlet and drain, then blocked static ports. Compare indications with recorded flight data.','With trapped static pressure, which indication freezes?','Heading|Altitude','The altimeter retains the trapped pressure. Airspeed is also affected because it uses static pressure.'],
 ['Systems · Engine and electrical','Compare fuel starvation, loss of electrical display power and a governor fault on a constant-speed build.','What normally varies to maintain selected propeller RPM?','Blade angle|Wing incidence','A governor changes blade pitch. The electrical failure here blanks electronic instruments while the simulated engine continues running.']
 ];
 const answers=[0,1,0,1,0,1,0,1,0,1,0];
 function model(){
  const {spec:t,parts:p}=readBuild(),j=c.type,
  [m,S,b,hp,v,vc,lag]=[ [t.mass,[13.2,16.4,19.2][p[1]],[9,10.8,12.4][p[1]],t.hp,t.stall,t.cruise,.42],
   [800,16,10,145,43,110,.45],[1220,16,10,305,57,164,.55],[1730,19,12,420,62,173,.5],
   [2600,24,14,850,72,235,1.9],[4900,30,16,2200,93,350,3.8],[440,12,18,0,38,72,.3]][j],
  mass=m+c.payload,weight=G*mass,rho=1.225*exp(-c.da/31000),ar=b*b/S,
  twin=j===3||!j&&p[0]===2,prop=j!==5&&j!==6,cs=prop&&(j===4||(!j&&p[2]>0)||j===2||j===3),
  cl0=2*m*G/(1.225*S*(v*K)**2),cd0=j===6?.012:j===5?.023:.029+(p[3]===0?.004:0)+(twin?.004:0),
  k=1/(Math.PI*ar*.82),vs=v*sqrt(mass/m),limit=j===6?5.3:j===5?2.5:3.8;
  return {m,mass,weight,S,b,hp,vc,lag,rho,ar,twin,prop,cs,cl0,cd0,k,vs,limit,p,j}
 }
 function forces(a,V,A,f,h,roll=0,yaw=0,stick=0,beta=0,gear=0){
  const crit=15-c.ice*5-f*.068,root=-2-f*.19,peak=a.cl0*(1+f*.014)*(1-.33*c.ice),
  pressure=.5*a.rho*V*V,panels=[],ground=1-1/(1+(16*(max(0,h)+1)/a.b)**2),
  parasite=pressure*a.S*(a.cd0+.000052*f*f+.031*c.ice+.16*beta*beta+gear*.009);
  let L=0,M=0,sep=0,stall=false;
  for(let i=0;i<12;i++){
   const x=(i-5.5)/6,r=x*a.b/2,u=max(1,V-r*yaw),w=sqrt(1-x*x)/9.494,
   alpha=A+atan2(roll*r,u)/D-stick*x*2.4+(.42-x*x)*1.5,
   frac=(alpha-root)/(crit-root),loss=clamp((alpha-crit)/11,0,1),
   cl=peak*clamp(frac,-.75,1)*(1-.63*loss),
   lift=.5*a.rho*u*u*a.S*w*cl;
   panels.push({x,lift,loss});L+=lift;M-=lift*r;sep+=w*loss;stall||=loss>.04
  }
  const induced=a.k*ground*L*L/max(1,pressure*a.S),drag=parasite+induced+pressure*a.S*.32*sep;
  return {L,M,drag,parasite,induced,panels,stall,crit,sep,g:L/a.weight,pressure,vs:a.vs/sqrt(peak/a.cl0)}
 }
 function thrust(a,v,power){
  if(a.j===5)return 13500*power*a.rho/1.225;
  let eff=a.cs?(.62+.38*c.prop/100)*(c.failure===7?.55:1):clamp(1-abs(v-42)*.004,.64,1);
  return power*a.hp*746*.79*eff*(a.rho/1.225)**.85/hypot(27,v)
 }
 let state,log=[],last,lock,view=false,drag=null,az=0,el=.23,ta=0,te=.23,rudder=0,paused=false;
 function reset(){
  state={u:0,w:0,v:0,r:0,p:0,q:0,l:0,right:0,t:0,dist:0,run:0,land:0,air:false,clock:0,fault:-1,approach:false,rollout:false};
  log=[];last=null;lock=null;drag=null;rudder=0;center();$('vectors').hidden=true
 }
 function step(x,dt){
  const a=model(),s=state,f=x.flaps*10,help=c.assist===0,wind=c.wind*K,
  head=c.head*K+c.shear*K*clamp((x.y-12)/45,0,1),jitter=c.gust*K*(sin(s.t*3.7)+.4*sin(s.t*7.2)),
  elevator=x.pitch,ail=x.roll,pedal=clamp(rudder+x.pedal,-1,1),
  dead=c.failure===6,lp=dead||c.failure===1?0:x.left,rp=dead||c.failure===2?0:x.right;
  s.t+=dt;
  const response=1-exp(-dt/a.lag);
  s.l+=(lp-s.l)*response;s.right+=(rp-s.right)*response;
  const power=a.twin?(s.l+s.right)/2:s.l,split=a.twin?s.l-s.right:0,
  v=max(0,s.u+(x.air?0:head)),T=thrust(a,v,power),ref=K*a.vs*sqrt(1.225/a.rho),
  authority=clamp((v/ref)**2,.02,2),cg=c.cg/100;
  let A=0,beta=0,F,climb=0,dx=0,dz=0;
  if(!x.air){
   const resistance=(x.brake?5.8:0)+(x.strip?.19:a.p[3]===2?.55:1.35);
   A=x.theta/D;F=forces(a,v,A,f,0);
   s.u=max(0,s.u+dt*((T-F.drag)/a.mass-resistance));
   x.psi+=dt*(ail*.44+pedal*.5+split*.25)*clamp(s.u/6,0,1)/(1+s.u/16);
   x.theta+=(clamp((x.auto?.14:elevator*.2)*v/ref,0,.16)-x.theta)*(1-exp(-dt*4));x.phi*=exp(-dt*6);
   dx=s.u*sin(x.psi);dz=-s.u*cos(x.psi);s.dist+=dt*s.u;
   if(s.rollout&&(elevator<.12||power>.65))s.rollout=false;
   if(!s.rollout&&!x.brake&&v>=F.vs*K*sqrt(1.225/a.rho)*1.18&&(elevator>.17||x.auto&&power>.68)){
    s.u=v;x.air=true;x.y=.24;x.theta=.146;s.w=1.6;s.v=0;s.run=s.dist;s.dist=0;s.p=s.q=s.r=0
   }
  }else{
   const V=max(4,hypot(s.u,s.w,s.v)),gamma=atan2(s.w+jitter*.23,max(3,s.u));
   A=(x.theta-gamma)/D;beta=atan2(s.v+jitter*.17,max(3,s.u));
   F=forces(a,V,A,f,x.y,s.p,s.r,ail,beta,x.gear);
   // Capture only descending approaches. Blend out for a go-around.
   if(x.y>23||s.w>1.5||power>.72)s.approach=false;
   else if(help&&s.w<-.25&&x.y<21&&!x.auto)s.approach=true;
   const L=F.L,phi=x.phi,prop=a.prop&&!a.twin?power:0,drive=x.auto?.14:elevator,
   trimAlpha=(-2+17*(ref/max(ref*1.25,V))**2)-.06*(x.theta/D-3)+c.trim*.085+cg*6,
   normalPitch=(help||x.auto)?((x.auto?.115:elevator*.28)+max(-.035,(F.vs*K/max(10,V))**2*.29-.035)+c.trim*.0015+cg*.1):
    gamma+(trimAlpha+drive*18+f*.055)*D,
   // Solve the linear lift curve for level flight, then add a shallow
   // flight path. Flare by reducing the requested sink, never by changing velocity.
   agl=max(0,x.y-.08),blend=help&&s.approach?clamp((21-agl)/12,0,1):0,
   ratio=F.vs*K*sqrt(1.225/a.rho)/V,root=-2-f*.19,
   level=(root+(F.crit-root)*min(1,ratio*ratio)-.25)*D,
   sink=.8+min(1,agl/5)*min(2.3,V*.045+f*.025),
   target=level+atan2(-sink,V)+elevator*(elevator>0?.18:.105)+c.trim*.0015,
   desired=normalPitch+blend*(target-normalPitch),
   inertia=a.mass/a.m,tail=[1,1.14,.88][a.p[4]],
   pitchMoment=(desired-x.theta)*authority*tail*(help?6:3.7)*(1-cg*2)-s.q*(help?4:2.45)-.48*F.sep;
   s.q+=dt*pitchMoment/inertia;
   const bankAssist=help?(ail*.86-phi)*4.6-s.p*2.25:0;
   s.p+=dt*(F.M/(a.mass*a.b*a.b*.105)+bankAssist+ail*authority*.85/inertia-s.p*1.4-beta*.62-phi*.21-prop*(help?.003:.021)+F.sep*beta*4);
   const turn=G*sin(phi)*F.g/max(12,V),yawMoment=split*T/max(.05,power)*a.b*.18/(a.mass*a.b*a.b*.14);
   s.r+=dt*((turn-s.r)*(help?5:1.4)+authority*(beta*2.3+pedal*.49-ail*.064)-(help?0:prop)*(.012+.07*max(0,x.theta))+yawMoment);
   x.phi=clamp(phi+s.p*dt,-1.48,1.48);x.theta=clamp(x.theta+s.q*dt,-1,1);x.psi+=s.r*dt;
   const lateral=L*sin(phi)/a.mass-s.v*.65;
   s.v=clamp(s.v+dt*(lateral-s.r*s.u),-V*.6,V*.6);
   s.u=max(3,s.u+dt*((T*cos(x.theta)-F.drag*cos(gamma)-L*cos(phi)*sin(gamma))/a.mass+s.r*s.v));
   s.w=clamp(s.w+dt*((T*sin(x.theta)+L*cos(phi)*cos(gamma)-F.drag*sin(gamma))/a.mass-G),-75,65);
   climb=s.w;x.y+=s.w*dt;
   dx=s.u*sin(x.psi)+s.v*cos(x.psi)+wind+jitter;dz=-s.u*cos(x.psi)+s.v*sin(x.psi)+head;
  }
  const kt=(x.air?hypot(s.u,s.w,s.v):max(0,s.u+head))/K,ias=max(0,kt*sqrt(a.rho/1.225)),
  alt=max(0,(x.y-.08)*3.281),over=F.g>a.limit||F.g< -1.52||ias>a.vc*1.55;
  if(s.fault!==c.failure){s.fault=c.failure;lock={ias,alt}}
  last={...F,T,A,beta:beta/D,ias,alt,kt,over,ail,elevator,pedal,split,climb,power,phi:x.phi,theta:x.theta,psi:x.psi,t:s.t,x:x.east,z:x.south,weight:a.weight,run:s.run,dx,dz};
  if((s.clock-=dt)<=0){s.clock=.25;log.push(last);if(log.length>3600)log.shift()}
  return {...x,dx,dz,climb,ias,stall:x.air&&F.stall,warn:x.air&&A>F.crit-3,split,over:over&&c.assist===2}
 }
 function landed(){state.approach=false;state.rollout=true;state.p=state.q=state.r=0;state.w=state.v=state.dist=0;state.u=max(0,state.u-c.head*K)}
 function center(){az=ta=0;el=te=.23}
 const flight=$('flight'),canvas=$('vectors'),ctx=canvas.getContext('2d'),panel=$('school');
 flight.addEventListener('pointerdown',ev=>{
  if(ev.button||drag||!$('modal').hidden||ev.target.closest('button,[role],input,select,#radar,#modal'))return;
  drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY};flight.setPointerCapture(drag.id)
 });
 flight.addEventListener('pointermove',ev=>{
  if(drag?.id!==ev.pointerId||!$('modal').hidden||panel.open)return;
  ta-=(ev.clientX-drag.x)*6.28/max(320,flight.clientWidth);te=clamp(te+(ev.clientY-drag.y)*.008,-1.18,1.45);
  drag.x=ev.clientX;drag.y=ev.clientY
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])flight.addEventListener(k,e=>{if(drag?.id===e.pointerId)drag=null});
 for(const [id,dir] of [['yawL',-1],['yawR',1]]){
  $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);rudder=dir};
  $(id).onlostpointercapture=()=>rudder=0
 }
 $('chase').onclick=center;
 function camera(dt){
  const w=1-exp(-dt*13);az+=(ta-az)*w;el+=(te-el)*w;return [az,el]
 }
 function arrow(g,x,y,u,v,col){
  const len=hypot(u,v);if(len<1)return;
  g.save();g.translate(x,y);g.rotate(atan2(v,u));g.fillStyle=g.strokeStyle=col;g.lineWidth=2;
  g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.stroke();g.beginPath();g.moveTo(len+3,0);g.lineTo(len-4,-4);g.lineTo(len-4,4);g.fill();g.restore()
 }
 function engine(k){return state&&c.type!==6?(k?state.right:state.l):0}
 function draw(project){
  if(!last)return;
  const l=last;
  if(c.failure===3)$('speed').textContent=Math.round(sqrt(max(0,lock.ias**2+18*(l.alt-lock.alt))));
  if(c.failure===4){$('alt').textContent=Math.round(lock.alt);$('speed').textContent=Math.round(sqrt(max(0,l.ias**2-18*(l.alt-lock.alt))))}
  if(c.failure===5)for(const id of ['speed','alt','hdg'])$(id).textContent='—';
  canvas.hidden=!view;if(!view)return;
  const w=flight.clientWidth,h=flight.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.clearRect(0,0,w,h);
  const point=(...args)=>{const p=project(...args);return [(p.x+1)*w/2,(1-p.y)*h/2]};
  for(const a of l.panels){
   let [x,y]=point(a.x,0,0),[u,v]=point(a.x,clamp(a.lift*30/l.weight,-4,5),0);
   arrow(ctx,x,y,u-x,v-y,a.loss?'#ff685d':'#60ffce')
  }
  // Schematic trailing vortices, drawn from the aircraft tips.
  for(const sign of [-1,1]){
   ctx.beginPath();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(180,229,255,'+min(.85,abs(l.g)*.6)+')';
   for(let n=0;n<=80;n++){
    const r=.04+n*.001,ang=n*.29;
    const [u,v]=point(sign*(1+r*cos(ang)),r*4*sin(ang)-.009*n,.12*n);
    ctx.lineTo(u,v)
   }
   ctx.stroke()
  }
  const [x,y]=point(0,0,0);
  for(const [num,z,col] of [[l.T,-1,'#62ceff'],[l.drag,1,'#ffad65']]){
   const [u,v]=point(0,0,z*min(8,num/l.weight*22));arrow(ctx,x,y,u-x,v-y,col)
  }
  arrow(ctx,x,y,0,44,'#ff729e');
  ctx.font='bold 12px monospace';ctx.fillStyle='#06121fea';ctx.fillRect(9,flight.clientHeight<470?104:180,186,39);
  ctx.fillStyle='#fff';ctx.fillText('AoA '+l.A.toFixed(1)+'°   '+l.g.toFixed(2)+' g',16,flight.clientHeight<470?119:195);
  ctx.fillText('Slip '+l.beta.toFixed(1)+'° • '+Math.round(l.climb*197)+' fpm',16,flight.clientHeight<470?135:211)
 }
 const select=(key,label,options)=>'<label>'+label+'<select id="s_'+key+'">'+options.map((o,i)=>'<option value="'+i+'" '+(c[key]===i?'selected':'')+'>'+o+'</option>').join('')+'</select></label>';
 const range=(key,label,lo,hi,step=1)=>'<label>'+label+' <output id="v_'+key+'">'+(trial[key]??c[key])+'</output><input id="s_'+key+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+(trial[key]??c[key])+'"></label>';
 function lab(){
  const a=model(),v=trial.kt*K,F=forces(a,v,trial.alpha,trial.flap,trial.height),T=thrust(a,v,trial.power/100),
  load=1/cos(trial.bank*D),best=sqrt(2*a.weight/(a.S*a.rho*sqrt(a.cd0/a.k)))/K,
  roll=1.18*F.vs*sqrt(1.225/a.rho),acc=(thrust(a,roll*K*.7,1)-forces(a,roll*K*.7,0,trial.flap,0).drag)/a.mass-.19,
  distance=acc>0?Math.round((max(0,roll-c.head)*K)**2/(2*acc)):'—',stop=Math.round((max(0,roll*1.1-c.head)*K)**2/10);
  $('summaryLab').innerHTML='<strong>'+[F.stall?'Separated flow':'Pre-stall',F.g.toFixed(2)+' g',Math.round(F.L)+' N lift',Math.round(F.drag)+' N drag'].join(' · ')+'</strong><p>For level flight at this bank you need '+Math.round(a.weight*load)+' N. Estimated stall speed '+Math.round(F.vs*sqrt(load))+' KIAS. Mass '+a.mass+' kg.</p>';
  let g=$('foil').getContext('2d');g.clearRect(0,0,600,246);g.font='16px monospace';
  g.save();g.translate(147,105);g.rotate(-trial.alpha*D);
  g.fillStyle='#b4cee4';g.beginPath();g.moveTo(-98,0);g.bezierCurveTo(-105,-36,35,-17,103,trial.flap*.45);g.quadraticCurveTo(-87,14,-98,0);g.fill();g.restore();
  g.strokeStyle='#74c5fe';g.lineWidth=2;
  for(let i=-2;i<=2;i++){
   g.beginPath();g.moveTo(6,102+i*19);g.bezierCurveTo(90,110+i*18,80,(i<=0?61:125)+i*18,151,(i<=0?76:115)+i*18);
   if(F.stall&&i<=0)g.bezierCurveTo(220,5,246,96,286,34+i*13);else g.lineTo(288,103+i*20);g.stroke()
  }
  g.fillStyle='#8cacc2';g.fillRect(331,125,242,9);
  for(const p of F.panels)arrow(g,452+119*p.x,123,0,-clamp(p.lift*610/a.weight,-38,108),p.loss?'#ff7264':'#66f5bf');
  g.fillStyle='#fff';g.fillText('Airflow • schematic',12,189);g.fillText('Spanwise lift',355,189);
  g.fillStyle='#66f5bf';g.fillText('Lift '+Math.round(F.L)+' N',12,222);g.fillStyle='#ff729e';g.fillText('Weight '+Math.round(a.weight),161,222);
  g.fillStyle='#62ceff';g.fillText('Thrust '+Math.round(T),316,222);g.fillStyle='#ffad65';g.fillText('Drag '+Math.round(F.drag),470,222);
  const polar=$('polar').getContext('2d');polar.clearRect(0,0,600,184);
  const speeds=Array.from({length:101},(_,i)=>max(1,F.vs*sqrt(1.225/a.rho))*(1+i*.025)*K);
  const curves=speeds.map(u=>{let q=.5*a.rho*u*u*a.S,di=a.k*a.weight*a.weight/q,dp=q*a.cd0;return [di,dp,di+dp]});
  const ymax=max(...curves.map(d=>d[2]));
  for(let r=0;r<3;r++){
   polar.strokeStyle=['#7fc9ff','#ffaf69','#64eec1'][r];polar.lineWidth=2;polar.beginPath();
   curves.forEach((arr,i)=>polar.lineTo(20+5.5*i,148-arr[r]*112/ymax));polar.stroke();
   polar.font='16px monospace';polar.fillStyle=polar.strokeStyle;polar.fillText(['Induced','Parasite','Total drag'][r],20+r*190,19)
  }
  polar.fillStyle='#fff';polar.fillText(Math.round(speeds[0]/K)+' kt                 Clean • level                  '+Math.round(speeds[100]/K)+' kt',18,175);
  const vn=$('envelopePlot').getContext('2d');vn.clearRect(0,0,600,210);
  const xmax=1.7*a.vc;
  vn.strokeStyle='#3f5970';vn.beginPath();vn.moveTo(44,10);vn.lineTo(44,180);vn.moveTo(44,141);vn.lineTo(590,141);vn.stroke();
  for(const sign of [1,-1]){
   vn.strokeStyle=sign>0?'#68e4c0':'#f79c76';vn.beginPath();
   for(let i=0;i<=540;i++){let k=i*xmax/540;vn.lineTo(44+i,141-24*sign*min(sign>0?a.limit:1.52,(k/F.vs)**2*(sign>0?1:.75)))}
   vn.stroke()
  }
  vn.fillStyle='#fff';vn.font='15px monospace';vn.fillText('g',10,22);vn.fillText('0',14,145);vn.fillText('+'+a.limit,2,141-24*a.limit);vn.fillText('0                Airspeed (KIAS)                   '+Math.round(xmax),40,203);
  vn.fillStyle='#fb5160';vn.beginPath();vn.arc(44+540*trial.kt*sqrt(a.rho/1.225)/xmax,141-24*F.g,6,0,7);vn.fill();
  $('analysisLab').innerHTML='Induced '+Math.round(F.induced)+' N · Parasite '+Math.round(F.parasite)+' N · Separation '+Math.round(F.drag-F.induced-F.parasite)+' N. Near the ground, weaker downwash reduces induced drag. Tip vortices form as air curls around the tips from below.<p>Clean polar estimates · Best glide '+Math.round(best)+' KTAS · Minimum sink '+Math.round(best/Math.pow(3,.25))+' KTAS. Only valid above stall.</p><p>Approximate ground runs · Takeoff '+distance+' m · Braking '+stop+' m. Level dry surface, constant average acceleration, no obstacles or flare.</p><p>V–n envelope · Red dot shows the selected lift load. Positive limit intersects the stall curve near '+Math.round(F.vs*sqrt(a.limit))+' KIAS. Outside the chart the dot may be clipped.</p>'
 }
 function replay(){
  if(!log.length)return;
  let i=+$('scrub').value,l=log[i],g=$('trace').getContext('2d'),key=$('measure').value,values=log.map(x=>x[key]),low=min(...values),high=max(...values);
  g.clearRect(0,0,600,180);g.strokeStyle='#6cf3ce';g.lineWidth=2;g.beginPath();
  values.forEach((v,j)=>g.lineTo(j*590/max(1,log.length-1)+5,150-125*(v-low)/max(.001,high-low)));g.stroke();
  g.strokeStyle='#fff';g.beginPath();let x=i*590/max(1,log.length-1)+5;g.moveTo(x,0);g.lineTo(x,172);g.stroke();
  const map=$('track').getContext('2d'),east=log.map(v=>v.x),south=log.map(v=>v.z),x0=min(...east),z0=min(...south),scale=min(530/max(1,max(...east)-x0),205/max(1,max(...south)-z0));
  map.clearRect(0,0,600,260);map.strokeStyle='#56758c';map.lineWidth=2;map.beginPath();
  log.forEach(v=>map.lineTo(35+(v.x-x0)*scale,25+(v.z-z0)*scale));map.stroke();
  map.fillStyle='#c1ddeb';map.font='15px monospace';map.fillText('Ground track • runway ahead ↑',282,22);
  map.save();map.translate(35+(l.x-x0)*scale,25+(l.z-z0)*scale);map.rotate(l.psi);map.fillStyle='#ff5663';
  map.beginPath();map.moveTo(0,-15);map.lineTo(9,10);map.lineTo(0,6);map.lineTo(-9,10);map.fill();map.restore();
  g.save();g.translate(494,51);g.rotate(l.phi);g.fillStyle='#ff5663';g.fillRect(-42,-2,84,4);g.fillRect(-2,-15,4,25);g.restore();
  $('replayData').textContent=l.t.toFixed(1)+' s · '+l[key].toFixed(2)+' ('+low.toFixed(1)+' to '+high.toFixed(1)+') · '+Math.round(l.ias)+' KIAS · '+Math.round(l.alt)+' ft · '+l.A.toFixed(1)+'° AoA · '+l.g.toFixed(2)+' g';
 }
 let timer;
 function open(){
  drag=null;paused=freeze(true);panel.showModal();panel.scrollTop=0;render()
 }
 function render(){
  const [,task,q,opts,why]=lessons[c.lesson],events=log.filter((v,i)=>v.stall&&!log[i-1]?.stall);
  $('lessonBody').innerHTML='<div class="duo">'+select('lesson','Guided lesson',lessons.map(l=>l[0]))+select('assist','Realism',['Beginner • assisted','Realistic','Advanced • structural limits'])+'</div><p>'+task+'</p><details><summary>Knowledge check</summary><p>'+q+'</p>'+opts.split('|').map((v,i)=>'<button data-answer="'+i+'">'+v+'</button>').join(' ')+'<p id="solution"></p></details>'+
  '<h3>Aerodynamics Lab</h3><div class="duo">'+select('type','Flight model',types)+select('failure','System scenario',['Normal','Engine out • left / single','Right engine out • twin','Pitot sealed','Static blocked','Electrical display lost','Fuel starvation','Governor fault • constant speed'])+'</div><p>Select a profile in the hangar. As built uses your actual component choices. The twin profile also enables independent throttles. The visual airframe follows your build. Glider uses a simulated tow launch.</p>'+
  '<canvas width="600" height="246" id="foil"></canvas><div id="summaryLab"></div><div class="duo">'+range('kt','True airspeed · kt',15,250)+range('alpha','Angle of attack · °',-5,26,.5)+range('flap','Flaps · °',0,30,10)+range('bank','Bank · °',0,75,5)+range('height','Height · m',0,100)+range('power','Power · %',0,100)+'</div><p>These six controls affect the paused experiment only. Green shows lift, red marks separation.</p><h3>Apply to flight and lab</h3><div class="duo">'+
  range('payload','Payload · kg',0,300,10)+range('cg','CG shift · % chord',-12,12)+range('da','Density altitude · ft',0,12000,500)+range('ice','Ice severity',0,1,.1)+range('head','Headwind · kt',-12,30)+range('wind','Crosswind · kt',-25,25)+range('gust','Gusts · kt',0,20)+range('shear','Wind change · kt',-25,25)+range('trim','Pitch trim',-40,40)+range('prop','Prop RPM setting · %',55,100)+'</div><canvas id="polar" width="600" height="184"></canvas><div id="analysisLab"></div><canvas id="envelopePlot" width="600" height="210"></canvas>'+
  '<h3>Flight replay · instrument history</h3>'+(log.length?'<select id="measure">'+Object.entries({alt:'Altitude (ft)',ias:'Airspeed (KIAS)',A:'Angle of attack (°)',g:'Load factor (g)',L:'Lift (N)',drag:'Drag (N)',climb:'Vertical speed (m/s)',ail:'Aileron',elevator:'Elevator',pedal:'Rudder',power:'Power fraction',beta:'Sideslip (°)'}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><canvas id="track" width="600" height="260"></canvas><canvas id="trace" width="600" height="180"></canvas><input type="range" id="scrub" min="0" max="'+(log.length-1)+'" value="'+(log.length-1)+'"><div id="replayData"></div><button id="playLog">Play / pause</button><p>Last 15 minutes at most · '+events.length+' stall entries. '+(events.length?'First at '+events[0].t.toFixed(1)+' s. Check back pressure, yaw and angle of attack before the break. ':'')+(log.some(x=>x.over)?'Envelope exceeded. Compare speed and g with the V–n chart. ':'')+(log.some(x=>abs(x.beta)>10)?'Large sideslip. Review rudder inputs and asymmetric power. ':'')+'Last takeoff roll '+Math.round(last.run)+' m.</p>':'Launch a flight to record data. Open Lab before restarting to review it.')+
  '<p>Fictional, simplified dynamics. No training credit or real flight planning. No POH validation. Use the applicable aircraft manual for real limitations and procedures.</p><a target="_blank" rel="noopener" href="https://www.faa.gov/sites/faa.gov/files/07_phak_ch5_0.pdf">FAA • Aerodynamics of Flight ↗</a> · <a target="_blank" rel="noopener" href="https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/06_afh_ch5.pdf">Energy Management ↗</a>';
  $('s_type').disabled=paused||!flight.hidden;
  panel.querySelectorAll('[id^=s_]').forEach(el=>el.oninput=()=>{
   const k=el.id.slice(2);(k in trial?trial:c)[k]=+el.value;if($('v_'+k))$('v_'+k).textContent=el.value;
   if(k==='lesson'){clearInterval(timer);timer=null;render()}else lab()
  });
  panel.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>$('solution').textContent=(+b.dataset.answer===answers[c.lesson]?'Correct. ':'Review this. ')+why);
  if(log.length){
   $('scrub').oninput=$('measure').onchange=replay;replay();
   $('playLog').onclick=()=>{if(timer){clearInterval(timer);timer=null;return}const el=$('scrub');if(+el.value>=log.length-1)el.value=0;timer=setInterval(()=>{el.value=+el.value+1;replay();if(+el.value>=log.length-1){clearInterval(timer);timer=null}},250)}
  }
  lab()
 }
 for(const id of ['openLab','inLab'])$(id).onclick=open;
 $('schoolExit').onclick=()=>panel.close();
 $('normal').onclick=()=>{let type=c.type;Object.assign(c,defaults);if(!flight.hidden)c.type=type;clearInterval(timer);timer=null;render()};
 $('showFlow').onchange=e=>view=e.target.checked;
 panel.onclose=()=>{clearInterval(timer);timer=null;if(paused)freeze(false)};
 return {engine,controls:()=>last,tow(){state.u=34;state.w=-1},step,model,forces,draw,camera,reset,open,landed,settings:c}
}
