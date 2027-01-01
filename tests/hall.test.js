#!/usr/bin/env node
// The hall (8.31.0): the washing machine, the glass doors, the network, the switchboard and the lock on the photo
// (src/core/89-washer.js, 89-hall.js), and the panel of arrivals (79-arrivals.js), worked out from the states.
// Usage: node tests/hall.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs'),path=require('path');
let JSDOM;try{({JSDOM}=require('jsdom'));}catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const FILE=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),SRC=!/dist/.test(FILE);
let bad=0;const t=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok||x===undefined?'':' — '+JSON.stringify(x)));if(!ok)bad++;};
const dom=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://ha.test/'}),w=dom.window;
w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));
w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
w.HTMLCanvasElement.prototype.getContext=()=>null;
w.eval(fs.readFileSync(FILE,'utf8'));
const NOW=new Date(2027,0,1,20).getTime(),MIN=6e4,DAY=864e5,st=(s,a,ago)=>({state:String(s),attributes:a||{},last_changed:new Date(NOW-(ago||0)).toISOString()}),iso=ago=>new Date(NOW-ago).toISOString();
if(SRC){
  const ph=w.eval('rocWaPhase');
  for(const [s,x] of [['BSH.Common.Enum.ProcessPhase.Spinning','spin'],['rinse','rinse'],['Rinsing','rinse'],['anti_crease','wash'],['washing','wash'],['main wash','wash'],['Drying','dry'],['final_spin','spin'],['weighing','tumble'],['run','wash'],['','wash'],['spin_rinse','spin']])t('the word '+JSON.stringify(s)+' is '+x,ph(s,false)===x,ph(s,false));
  t('a dryer dries whatever it says, but a spin',ph('run',true)==='dry'&&ph('cooling down',true)==='dry'&&ph('spinning',true)==='spin');
  const WC={state:'s.o',phase:'s.ph',remaining:'s.r',progress:'s.p',planned:'i.p'},WS=(o,p,r,g)=>({'s.o':st(o),'s.ph':st(p||'washing'),'s.r':st(r===undefined?90:r,{unit_of_measurement:'min'}),'s.p':st(g===undefined?40:g,{unit_of_measurement:'%'})});
  const W=(S,c,l)=>w.eval('rocWaModel')(Object.assign({},WC,c||{}),S,l||'cs',NOW,'°C');
  let m=W(WS('run','spinning'));t('it spins, is at 40 %, and says when it ends',m.st==='spin'&&m.p===.4&&m.txt==='do 21:30'&&m.say==='ždímá, do 21:30',m);
  m=W(WS('ready'));t('off: the photo stays alone',m.na&&m.st==='off'&&m.txt==='',m);m=W({});t('no answer: nothing',m.na,m);
  m=W(WS('finished','','0',100));t('finished: done, the whole circle',m.st==='fin'&&m.p===1&&m.txt==='hotovo',m);
  m=W(Object.assign(WS('ready'),{'i.l':st('on')}),{done:{entity:'i.l',state:'on'}},'en');t('it turned itself off and the laundry is still in it',m.st==='fin'&&m.txt==='done',m);
  m=W(Object.assign(WS('run'),{'i.l':st('on')}),{done:{entity:'i.l',state:'on'}});t('…which does not matter while it runs',m.st==='wash',m);
  m=W(WS('pause'));t('paused',m.st==='pause'&&m.txt==='pauza',m);m=W(WS('error'));t('a fault',m.st==='err'&&m.txt==='porucha',m);
  m=W(WS('run','unavailable'),{phase:'s.ph'});t('a phase that is not known: it washes',m.st==='wash',m);m=w.eval('rocWaModel')({state:'x'},{},'en',NOW,'°C',true);t('the studio shows it at work without any states',!m.na&&m.until>NOW,m);
  // the laundry: what is in the drum stays in the drum, and lies at its bottom when it stands
  const sim=w.eval('rocWaSim')(11),step=w.eval('rocWaStep'),mean=k=>sim.b.reduce((s,b)=>s+b[k],0)/sim.b.length;t('the laundry lies at the bottom',mean('y')>.25,mean('y'));
  let out=0,top=0;for(let i=0;i<400;i++){step(sim,.04,3.9);sim.b.forEach(b=>{if(!(Math.hypot(b.x,b.y)<=1))out++;if(b.y<-.3)top++;});}t('it tumbles: pieces get up high and none leaves the drum',out===0&&top>50,[out,top]);
  for(let i=0;i<150;i++)step(sim,.04,58);const edge=sim.b.reduce((s,b)=>s+Math.hypot(b.x,b.y)+b.r*.8,0)/sim.b.length;t('the spin presses it to the wall',edge>.75&&sim.b.every(b=>isFinite(b.x)),edge);

  const CFG={rooms:[{id:'hall',name:'Chodba'},{id:'kitchen',name:'Kuchyň',light_controls:{entities:['light.k1',{entity:'switch.k2'},{entity:'fan.k'}]}}]},D=(c,S,l)=>w.eval('rocGdModel')(c,S,l||'cs',NOW,'°C',false,CFG);
  t('the lights behind a door are those of the room it leads to',w.eval('rocGdLights')(CFG,'kitchen').join()==='light.k1,switch.k2'&&w.eval('rocGdLights')(CFG,'attic').length===0&&w.eval('rocGdLights')(null,'kitchen').length===0);
  m=D({room:'kitchen'},{'light.k1':st('off'),'switch.k2':st('on')});t('one of them is on: it is lit there',m.on&&m.a>.5&&m.say==='Kuchyň: svítí se',m);
  const d1=D({room:'kitchen'},{'light.k1':st('on',{brightness:255,rgb_color:[80,120,255]})}),d2=D({room:'kitchen'},{'light.k1':st('on',{brightness:10,rgb_color:[80,120,255]})});t('a dim light shines less',d1.a>d2.a+.2,[d1.a,d2.a]);t('its colour comes through the glass',d1.c[2]>m.c[2]+40,[d1.c,m.c]);
  m=D({room:'kitchen'},{'light.k1':st('off')});t('dark there: dark glass',!m.on&&m.a===0&&m.say==='Kuchyň: tma',m);m=D({when:{entity:'binary_sensor.m',state:'on'}},{'binary_sensor.m':st('on')});t('a condition instead of a room',m.on);m=D({lights:'light.x'},{'light.x':st('on',{brightness:128})});t('lights of its own',m.on);
  const B=w.eval('rocGdBars');t('panes: a number, widths, nonsense',B(3,2).length===3&&Math.abs(B([54,46],2)[0]-.54)<1e-9&&B('x',2).length===2&&B(99,2).length===24);
  const Z=w.eval('rocGdZones'),el=(c,x)=>Object.assign({id:'d',top:'10%',left:'3%',width:'7%',height:'50%',card:Object.assign({type:'custom:room-glass-door',room:'kitchen'},c)},x);
  const z=Z({elements:[el(),el({tap:false}),el({room:''}),{id:'x',card:{type:'custom:room-light'}},el({},{left:undefined})]},'landscape');t('a door is a zone to its room, unless it should not be',z.length===1&&z[0].tap_action.action==='switch-room'&&z[0].tap_action.room==='kitchen'&&z[0].left==='3%',z);

  const N=(c,S)=>w.eval('rocNwModel')(c,S,'cs',NOW,'',false),nc={online:'b.i',traffic:['s.d','s.u']},M=(v,u)=>st(v,{unit_of_measurement:u});
  m=N(nc,{'b.i':st('on'),'s.d':M(0,'Mbit/s')});t('a quiet network still blinks a little',!m.off&&m.act>0&&m.act<.1,m);const a1=N(nc,{'b.i':st('on'),'s.d':M(50,'Mbit/s')}).act;t('traffic: the more, the livelier',a1>.6&&a1<1,a1);
  t('units are understood',N(nc,{'s.d':M(50000,'kbit/s')}).act===a1&&N(nc,{'s.d':M(6.25,'MB/s')}).act===a1&&N(nc,{'s.d':M(50e6,'bit/s')}).act===a1,[N(nc,{'s.d':M(50000,'kbit/s')}).act,N(nc,{'s.d':M(6.25,'MB/s')}).act,N(nc,{'s.d':M(50e6,'bit/s')}).act,a1]);
  m=N(nc,{'b.i':st('off')});t('no internet',m.off&&m.say==='internet nejde',m);m=N(nc,{'b.i':st('unavailable')});t('a sensor that does not answer is no outage',!m.off,m);m=N({online:'b.i',problem:{entity:'b.p',state:'on'}},{'b.i':st('on'),'b.p':st('on')});t('a problem that is no outage',m.warn&&!m.off,m);

  const P=(c,S,l)=>w.eval('rocPwModel')(Object.assign({power:'s.p'},c),S,l||'cs',NOW,'',false);
  m=P({},{'s.p':M('1.243','kW')});t('kilowatts',m.num==='1,2'&&m.unit==='kW',m);m=P({},{'s.p':M('0.32','kW')});t('below one they are watts',m.num==='320'&&m.unit==='W',m);m=P({},{'s.p':M('-2400','W')},'en');t('to the grid',m.num==='-2.4'||m.num==='−2.4',m);
  const hi={high:{entity:'switch.h',state:'off'}},g=P(hi,{'s.p':M(1,'kW'),'switch.h':st('on')}).c,r=P(hi,{'s.p':M(1,'kW'),'switch.h':st('off')}).c;t('green in the cheap tariff, red in the expensive one',g[1]>g[0]&&r[0]>r[1],[g,r]);
  m=P({overload:{entity:'b.o',state:'on'}},{'s.p':M(9,'kW'),'b.o':st('on')});t('overload',m.over&&m.say==='přetížení',m);t('no meter, no number',P({},{}).na);

  const K=(S,c,l)=>w.eval('rocLkModel')(Object.assign({unlocked:['event.c','event.f'],doorbell:'event.b'},c),S,l||'cs',NOW,'',false);
  m=K({'event.c':st(iso(20000)),'event.f':st(iso(DAY))});t('just unlocked, for a minute',m.st==='open'&&m.until===NOW+40000,m);t('…and then not',K({'event.c':st(iso(61000))}).na);t('`hold` says how long',K({'event.c':st(iso(61000))},{hold:90}).st==='open');
  m=K({'event.c':st(iso(20000)),'event.b':st(iso(5000))});t('whoever rang last shows',m.st==='bell',m);t('…until somebody opens',K({'event.c':st(iso(2000)),'event.b':st(iso(5000))}).st==='open');
  t('a lock that tells its state',K({'lock.l':st('locked')},{lock:'lock.l'}).st==='lo'&&K({'lock.l':st('unlocked')},{lock:'lock.l'}).st==='un'&&K({'lock.l':st('jammed')},{lock:'lock.l'}).st==='jam'&&K({'lock.l':st('unavailable')},{lock:'lock.l'}).na);
  t('a lock that was unlocked just now',K({'lock.l':st('unlocked',{},9000)},{unlocked:'lock.l',lock:'lock.l'}).st==='open'&&K({'lock.l':st('locked',{},9000)},{unlocked:'lock.l'}).na);

  // ---- the panel ----
  const AC={count:3,log:[{entity:'event.lock_card',who:{10:'Anna',11:'Petr'}},{entity:'event.lock_finger',how:'fingerprint',who:{2:'Anna'}},{entity:'event.lock_bell'},{entity:'lock.x',how:'app'}]},ev=(ago,v,ty)=>({s:iso(ago),a:{value:v,event_type:ty},lu:(NOW-ago)/1000});
  const H={'event.lock_card':[ev(3*DAY,10),ev(DAY,11),ev(DAY-4000,11),{s:'unavailable',lu:(NOW-5e7)/1000},ev(30*MIN,10)],'event.lock_finger':[ev(2*DAY,'2.0')],'event.lock_bell':[ev(31*MIN,true)],'lock.x':[{s:'unlocked',a:{},lu:(NOW-9*DAY)/1000},{s:'locked',a:{},lu:(NOW-8*DAY)/1000},{s:'unlocked',a:{changed_by:'Eva'},lu:(NOW-7*DAY)/1000}]};
  const R=w.eval('rocArRows')(AC,H,NOW);t('what happened, the newest first; a card read twice counts once',R.map(r=>r.how).join()==='card,bell,card,fingerprint,card,app',R.map(r=>r.how+r.v));
  t('the number of a card is a person',R[0].who==='Anna'&&R[2].who==='Petr'&&R[3].who==='Anna',R);t('how a lock was before the history began is no arrival',R.filter(r=>r.how==='app').length===1);
  t('`days` cuts it',w.eval('rocArRows')(Object.assign({days:1.5},AC),H,NOW).length===3);
  const A=(c,rows,S,l)=>w.eval('rocArModel')(l||'cs',Object.assign({},AC,c),S||{},rows,NOW);
  m=A({},R);t('the head',/^Naposledy odemčeno dnes v 19:30\.$/.test(m.head),m.head);t('the last one',m.last.name==='Anna'&&m.last.text==='kartou',m.last);
  const all=m.days.flatMap(d=>d.rows);t('three unlocks, the bell does not count',all.filter(r=>r.un).length===3&&all.length===4&&m.days[0].name==='Dnes'&&m.days[1].name==='Včera',m.days.map(d=>d.name+d.rows.length));t('each was seen last…',m.who.map(x=>x.name).join()==='Anna,Petr',m.who);
  t('a card without a name',A({},w.eval('rocArRows')({log:['event.lock_card']},H,NOW)).last.name==='Karta 10');t('nothing in the history',A({},[]).head==='V poslední době nikdo neodemykal.'&&A({},null).head==='Načítám historii…');
  m=A({lock:'lock.l',battery:'s.b'},R,{'lock.l':st('unlocked'),'s.b':st('12',{unit_of_measurement:'%'})});t('the lock and its battery',m.lock.map(x=>x[1]).join()==='odemčeno,12 %'&&m.lock[1][2],m.lock);t('a lock that does not say is not shown',A({},R).lock.length===0);
  const how=w.eval('rocArHow');t('how: from the name when it is not said',how({entity:'event.x_user_card'})==='card'&&how({entity:'event.x_offline_password'})==='temporary'&&how({entity:'event.x_user_password'})==='code'&&how({entity:'event.x_doorbell'})==='bell'&&how({entity:'lock.x'})==='unlock'&&how({entity:'event.x_movement_detected'})==='alarm');
  t('an alarm says what it was',w.eval('rocArModel')('en',{},{},[{t:NOW-1000,e:'e',how:'alarm',v:'',type:'wrong_finger',who:'',un:false}],NOW).days[0].rows[0].name==='Unknown fingerprint');
}
(async()=>{
  const no=(tag,c,re,n)=>{let er='';try{w.document.createElement(tag).setConfig(c);}catch(x){er=x.message;}t(n,re.test(er),er);};
  no('room-washer',{state:'s.x',drum:[1,2]},/drum/,'a wrong drum is said');no('room-washer',{state:'s.x',display:[[0,0]]},/display/,'a wrong display is said');no('room-washer',{state:'s.x',display:false},/^$/,'no display is fine');no('room-glass-door',{room:'x',corners:[[0,0]]},/corners/,'wrong corners are said');
  for(const g of['room-washer','room-glass-door','room-network','room-power','room-lock']){const e=w.document.createElement(g);let er='';try{e.setConfig(Object.assign({type:'custom:'+g},e.constructor.getStubConfig?e.constructor.getStubConfig({states:{}}):{}));e.hass={language:'en',states:{}};w.document.body.appendChild(e);}catch(x){er=x.message;}t(g+' starts empty',!er,er);e.remove();}
  console.log(bad?bad+' HALL TEST(S) FAILED':'all hall tests passed');process.exit(bad?1:0);
})();
