// Animated figures for the HTTP/3 post. Each <figure class="h3-fig" id="h3-..."> holds an empty
// <svg>; scene() draws it at the figure's width, plays it while it is on screen, and adds Play and
// a scrubber. With reduced motion every figure shows one still frame. Colors are facet tokens,
// mapped in css/http3.css. Timings are illustrative, except the handshake's round-trip counts.
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C=['var(--h3-a)','var(--h3-b)','var(--h3-c)'],mix=(a,b,u)=>a+(b-a)*u,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=u=>u*u*(3-2*u);
const R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" fill="${f}" ${e}/>`;
const T=(x,y,s,e='')=>`<text x="${x}" y="${y}" ${e}>${s}</text>`;
const L=(a,b,c,d,s,w=2,e='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}" ${e}/>`;
const box=(x,y,s,f,n='')=>R(x,y,s,s,f,'rx="4"')+(n===''?'':T(x+s/2,y+s/2+5,n,'text-anchor="middle" style="fill:var(--h3-on);font-size:13px"'));
const seen=new Map(),io=new IntersectionObserver(es=>es.forEach(e=>seen.get(e.target)(e.isIntersecting)));
function scene(id,dur,H,draw,{start=.4,ctl=true,hold=1.6,name='Position in the animation'}={}){
  const f=$(id),svg=f.querySelector('svg');let t=start*dur,on=!still,vis=false,last=0,raf=0,go,bar;
  if(ctl){const d=document.createElement('div');d.className='h3-ctl';d.innerHTML=`<button class="f-btn" type="button"></button><input type="range" min="0" max="1000" aria-label="${name}">`;svg.after(d);go=d.firstChild;bar=d.lastChild;
    go.onclick=()=>{on=!on;if(on&&t>=dur)t=0;sync()};bar.oninput=()=>{t=bar.value/1000*dur;on=false;sync()}}
  const render=()=>{const W=svg.clientWidth;if(!W)return;const h=H(W);svg.setAttribute('viewBox',`0 0 ${W} ${h}`);svg.style.height=h+'px';svg.innerHTML=draw(Math.min(t,dur),W,h);if(bar)bar.value=t/dur*1000};
  const tick=n=>{raf=0;if(!on||!vis)return;t+=Math.min(60,n-last)/1000;last=n;if(t>dur+hold)t=0;render();raf=requestAnimationFrame(tick)};
  const sync=()=>{if(go)go.textContent=on?'Pause':'Play';render();if(on&&vis&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  seen.set(f,v=>{vis=v;sync()});io.observe(f);const ro=new ResizeObserver(render);ro.observe(svg);sync();
  return{replay(){t=0;if(!still)on=true;else t=dur*.62;sync()},render};
}

/* hero: one ordered line against three independent ones */
const lose={none:[],one:[3],two:[1,6]};let lost=lose.one;const go=2.4,again=3.15,gap=.42,F=['Style','Script','Photo'];
const arr=i=>i*gap+go+(lost.includes(i)?again:0);
const due=(i,q)=>{let m=0;for(let j=0;j<=i;j++)if(!q||j%3===i%3)m=Math.max(m,arr(j));return m};
const race=scene('h3-race',10,W=>W<520?372:400,(t,W,H)=>{
  const s=W<520?17:24,sw=4*(s+4)+52,pw=W-sw-14,lh=H/2;let o='';
  for(let q=0;q<2;q++){const y=q*lh,top=y+30,ph=lh-68,row=ph/3;let wait=0,done=0;
    o+=T(0,y+18,q?'HTTP/3 over QUIC':'HTTP/2 over TCP','style="font-size:17px;font-weight:800"')+R(0,top,pw,ph,'var(--f-bg-2)','rx="12" stroke="var(--f-line)" stroke-width="2"');
    if(q)for(const k of[1,2])o+=L(8,top+k*row,pw-8,top+k*row,'var(--f-line)',2,'stroke-dasharray="6 6"');
    for(let i=0;i<12;i++){const k=i%3,py=q?top+row*k+(row-s)/2:top+(ph-s)/2,X=u=>u*(pw-s-8)+4,u=(t-i*gap)/go,bad=lost.includes(i);
      if(bad){if(u>=0&&u<.55)o+=box(X(u),py,s,C[k],i+1);else if(u>=.55&&u<1.3){const x=X(.55)+s/2,y2=py+s/2,r=s*.55+(u-.55)*12;o+=`<g opacity="${1.35-u}">${L(x-r,y2-r,x+r,y2+r,C[k],5)}${L(x-r,y2+r,x+r,y2-r,C[k],5)}</g>`}
        const v=(t-i*gap-again)/go;if(v>=0&&v<1)o+=box(X(v),py,s,C[k],i+1)+R(X(v)-3,py-3,s+6,s+6,'none','rx="6" stroke="var(--f-fg)" stroke-width="2"')}
      else if(u>=0&&u<1)o+=box(X(u),py,s,C[k],i+1);
      const gx=pw+66+Math.floor(i/3)*(s+4),gy=top+row*k+(row-s)/2,a=arr(i),d=due(i,q);
      if(t>=d){o+=box(gx,gy,s,C[k],i+1);done++}else if(t>=a){wait++;o+=R(gx+1,gy+1,s-2,s-2,'none',`rx="4" stroke="${C[k]}" stroke-width="2.5" stroke-dasharray="4 3"`)}else o+=R(gx+1,gy+1,s-2,s-2,'none','rx="4" stroke="var(--f-line)" stroke-width="1.5"')}
    F.forEach((n,k)=>o+=T(pw+14,top+row*k+row/2+5,n));
    o+=T(0,y+lh-16,done===12?'All three files are complete':wait?`${wait} arrived ${wait>1?'packets':'packet'} waiting for the gap`:'Delivering as packets arrive','style="font-size:15px"')}
  return o},{start:.62});
document.querySelectorAll('[name=h3-loss]').forEach(e=>e.onchange=()=>{lost=lose[e.value];race.replay()});

/* evolution */
const pipe=(m)=>(t,W,H)=>{let o='';const s=18,sp=60,h=H/3;
  if(m!==1)o+=R(1,4,W-2,H-8,'var(--f-surface)','rx="14" stroke="var(--f-fg)" stroke-width="2"');
  if(m===2){const n=Math.ceil(W/30)+2,span=n*30;for(let i=0;i<n;i++){const x=(i*30+t*sp)%span-28;o+=box(x,H/2-s/2,s,C[i%3])}}
  else for(let k=0;k<3;k++){const y=h*k+h/2;
    if(m===1)o+=R(1,y-15,W-2,30,'var(--f-surface)','rx="9" stroke="var(--f-fg)" stroke-width="2"');else if(k)o+=L(8,h*k,W-8,h*k,'var(--f-line)',2,'stroke-dasharray="6 6"');
    const span=m===1?Math.max(230,W*.95):W+60;const n=m===1?3:Math.ceil(span/(44+k*9));
    for(let i=0;i<n;i++){const g=m===1?23:span/n,x=(i*g+k*71+t*sp)%span-24;o+=box(x,y-s/2,s,C[k])}}
  return `<g>${o}</g>`};
for(const m of[1,2,3])scene('h3-e'+m,600,()=>126,pipe(m),{ctl:false,start:.01});

/* layers: HTTP/2 on the left of the slider, HTTP/3 on the right */
const jobs=[['Requests, responses',0,0,0,0],['Header compression',0,1,0,1],['Streams',0,2,1,0],['Stream flow control',0,3,1,1],['Encryption (TLS)',1,0,1,2],['Reliable delivery',2,0,1,4],['Congestion control',2,1,1,3]];
scene('h3-layers',6,()=>420,(t,W)=>{
  const u=ez(cl((t-1.6)/2.8)),rh=44,pad=34,P=8,cw=(W-P*3)/2,g=8;
  const a0=0,ah0=pad+2*rh+P,b0=ah0+g,bh0=pad+rh+P,c0=b0+bh0+g,ch0=pad+rh+P,ip=420-34;
  const ah1=pad+rh+P,q1=ah1+g,qh1=pad+3*rh+P,ud=q1+qh1+g,udh=ip-g-ud;
  const ah=mix(ah0,ah1,u);let o=R(0,0,W,ah,'var(--f-accent-soft)','rx="10"')+T(12,23,u<.5?'HTTP/2':'HTTP/3','style="font-weight:800;font-size:17px"');
  o+=`<g opacity="${1-u}">`+R(0,mix(b0,q1+pad+rh,u),W,bh0,'var(--f-bg-2)','rx="10" stroke="var(--f-line)" stroke-width="2"')+T(12,mix(b0,q1+pad+rh,u)+23,'TLS','style="font-weight:800;font-size:17px"')+'</g>';
  const cy=mix(c0,q1,u),ch=mix(ch0,qh1,u);o+=R(0,cy,W,ch,'var(--f-bg-2)','rx="10" stroke="var(--f-fg)" stroke-width="2"')+T(12,cy+23,u<.5?'TCP':'QUIC','style="font-weight:800;font-size:17px"');
  o+=`<g opacity="${u}">`+R(0,ud,W,udh,'var(--f-bg-2)','rx="10" stroke="var(--f-line)" stroke-width="2"')+T(12,ud+udh/2+5,'UDP: ports only','style="font-weight:800"')+'</g>';
  o+=R(0,ip,W,34,'var(--f-line)','rx="10"')+T(12,ip+22,'IP','style="font-weight:800"');
  const pos=(l,i,v)=>{const by=v?[0,q1][l]:[a0,b0,c0][l];return[P+(i%2)*(cw+P),by+pad+Math.floor(i/2)*rh]};
  jobs.forEach(([n,l,i,l2,i2],k)=>{const p=pos(l,i,0),q=pos(l2,i2,1),x=mix(p[0],q[0],u),yy=mix(p[1],q[1],u);o+=R(x,yy,cw,rh-8,k<2?'var(--f-fg)':k<4?'var(--h3-b)':'var(--h3-a)','rx="7"')+T(x+cw/2,yy+23,n,`text-anchor="middle" style="fill:${k<2?'var(--f-bg)':'var(--h3-on)'};font-size:${W<420?13:15}px"`)});
  return o},{start:.05,hold:2.4,name:'From HTTP/2 to HTTP/3'});

/* handshakes, time measured in round trips */
const hs=[['TCP, then TLS 1.3',2,['SYN','SYN-ACK','TLS hello','TLS reply','Request','Response']],['QUIC',1,['QUIC hello','TLS reply','Request','Response']],['QUIC 0-RTT, returning visitor',0,['Request','Response']]];
const shake=scene('h3-shake',6.4,()=>396,(t,W)=>{const rtt=+$('h3-rtt').value,x0=56,pw=W-x0-14,X=u=>x0+u/3.15*pw,now=cl(t/6.4*3.2,0,3.15);let o='';
  hs.forEach(([n,k,m],r)=>{const y=r*132,c=y+50,s=y+108;o+=T(0,y+18,n,'style="font-size:17px;font-weight:800"')+T(W,y+18,k?`request leaves after ${k*rtt} ms`:'request leaves at once','text-anchor="end" style="font-size:'+(W<520?13:15)+'px"').replace(W<460?'request leaves after':'@@','starts after').replace(W<460?'request leaves at once':'@@','no wait');
    o+=T(0,c+5,'You')+T(0,s+5,'Server')+L(x0,c,W-6,c,'var(--f-line)',3)+L(x0,s,W-6,s,'var(--f-line)',3);
    m.forEach((l,i)=>{const a=i/2,v=cl((now-a)*2);if(v<=0)return;const up=i%2,f=up?s:c,e=up?c:s,big=i>=m.length-2,col=big?(up?'var(--h3-c)':'var(--h3-b)'):'var(--f-fg)',x1=X(a),x2=mix(x1,X(a+.5),v),y2=mix(f,e,v);
      o+=L(x1,f,x2,y2,col,big?6:2.5,'stroke-linecap="round"')+`<circle cx="${x2}" cy="${y2}" r="${big?7:4.5}" fill="${col}"/>`;
      if(W>=560&&v>.6)o+=T(up?X(a+.5)-6:X(a)+6,up?c+18:s-9,l,(up?'text-anchor="end" ':'')+'style="font-size:12px"')
      })});
  for(const r of[0,1,2])o+=L(X(now),r*132+42,X(now),r*132+116,'var(--f-fg)',1.5,'stroke-dasharray="3 5"');return o},{start:.75});
$('h3-rtt').oninput=e=>{$('h3-rttv').textContent=e.target.value+' ms';shake.render()};

/* 0-RTT: a ticket from the first visit lets the next one send its request at once */
const zr=[
  ['First visit: the server hands out a ticket','response after 2 round trips',[['Hello',0,0,0],['Reply',.5,1,0],['Request',1,0,1],['Response',1.5,1,1],['Ticket',1.75,1,2]]],
  ['Next visit, 0-RTT accepted','response after 1 round trip',[['',0,0,0],['Hello + request',.1,0,1],['',.5,1,0],['Reply + response',.6,1,1]]],
  ['Next visit, 0-RTT rejected','request sent again, 2 round trips',[['',0,0,0],['Hello + request',.1,0,3],['Reply',.5,1,0],['Request again',1,0,1],['Response',1.5,1,1]]]];
scene('h3-zero',6.4,()=>396,(t,W)=>{const x0=56,pw=W-x0-60,X=u=>x0+u/2.3*pw,now=cl(t/6.4*2.4,0,2.3);let o='';
  zr.forEach(([n,note,m],r)=>{const y=r*132,c=y+50,s=y+108;o+=T(0,y+18,n,'style="font-size:'+(W<520?14:17)+'px;font-weight:800"')+T(0,c+5,'You')+T(0,s+5,'Server')+L(x0,c,W-6,c,'var(--f-line)',3)+L(x0,s,W-6,s,'var(--f-line)',3);
    if(W>=520)o+=T(W,y+18,note,'text-anchor="end" style="font-size:13px"');
    m.forEach(([l,a,up,k])=>{const v=cl((now-a)*2);if(v<=0)return;const f=up?s:c,e=up?c:s,col=k===2?'var(--h3-c)':k?(up?'var(--h3-c)':'var(--h3-b)'):'var(--f-fg)',big=k===1||k===3,x1=X(a),x2=mix(x1,X(a+.5),k===3?Math.min(v,.92):v),y2=mix(f,e,k===3?Math.min(v,.92):v);
      o+=L(x1,f,x2,y2,col,big?6:2.5,'stroke-linecap="round"'+(k===2?' stroke-dasharray="2 6"':'')+(k===3&&v>=1?' opacity=".45"':''));
      if(k===3&&v>=1){const cx=x2,cy=y2;o+=L(cx-9,cy-9,cx+9,cy+9,'var(--h3-b)',4)+L(cx-9,cy+9,cx+9,cy-9,'var(--h3-b)',4)}else o+=`<circle cx="${x2}" cy="${y2}" r="${big?7:4.5}" fill="${col}"/>`;
      if(l&&W>=520&&v>.6)o+=T(X(a+.5),up?c-10:s+18,l,'text-anchor="middle" style="font-size:12px"')})});
  for(const r of[0,1,2])o+=L(X(now),r*132+42,X(now),r*132+116,'var(--f-fg)',1.5,'stroke-dasharray="3 5"');return o},{start:.95,name:'Two visits with 0-RTT'});

/* leaving home */
scene('h3-walk',10,W=>W<560?400:430,(t,W,H)=>{const g=H-150,sw=4.2,px=mix(W*.13,W*.6,ez(cl((t-1)/6.5))),home=t<sw,tw=W*.56,hx=W*.05,dw=W*.2,srv=W-dw*.62;let o='';
  o+=R(0,0,W,g,'var(--f-bg-2)','rx="10"')+`<circle cx="${W*.36}" cy="46" r="22" fill="var(--f-accent-soft)"/>`+`<path d="M0 ${g-34}Q${W*.25} ${g-84} ${W*.5} ${g-36}T${W} ${g-52}V${g}H0Z" fill="var(--f-line)"/>`+R(0,g-6,W,6,'var(--f-fg)');
  const hh=88,hw=Math.max(92,W*.2);o+=R(hx,g-6-hh,hw,hh,'var(--f-surface)')+R(hx+hw*.7,g-6-hh,hw*.3,hh,'var(--f-line)')+`<path d="M${hx-10} ${g-6-hh}L${hx+hw/2} ${g-52-hh}L${hx+hw+10} ${g-6-hh}Z" fill="var(--h3-b)"/>`+R(hx+hw*.42,g-6-hh+14,26,22,'var(--f-accent-soft)','stroke="var(--f-fg)" stroke-width="2"')+T(hx+hw/2,g-58-hh,'Wi-Fi','text-anchor="middle"');
  const ty=g-150;o+=`<path d="M${tw-22} ${g-6}L${tw} ${ty}L${tw+22} ${g-6}M${tw-15} ${g-50}L${tw+11} ${g-78}M${tw+15} ${g-50}L${tw-11} ${g-78}M${tw-15} ${g-50}H${tw+15}" fill="none" stroke="var(--f-fg)" stroke-width="4"/><circle cx="${tw}" cy="${ty}" r="7" fill="var(--h3-b)"/>`+T(tw-14,ty+2,'Mobile','text-anchor="end"');
  const sx=srv-dw*.3,sww=dw*.8;o+=R(sx,g-126,sww,120,'var(--f-fg)','rx="6"');for(let i=0;i<4;i++)o+=R(sx+8,g-116+i*27,sww-16,17,'var(--f-fg-2)','rx="3"')+`<circle cx="${sx+18}" cy="${g-107.5+i*27}" r="4" fill="${(Math.floor(t*4)+i)%3?'var(--h3-c)':'var(--f-accent-soft)'}"/>`;o+=T(sx+sww/2,g-136,'Server','text-anchor="middle"');
  const rx=home?hx+hw*.42+13:tw,ry=home?g-hh+20:ty,phy=g-62,col=home?'var(--h3-a)':'var(--h3-b)';o+=L(px+13,phy+10,rx,ry,col,3,'stroke-dasharray="7 6"')+`<path d="M${rx} ${ry}Q${(rx+sx)/2} ${ry-46} ${sx} ${g-70}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="7 6"/>`;
  for(let i=0;i<4;i++){const u=1-((t*.55+i/4)%1),bx=(1-u)**2*rx+2*(1-u)*u*(rx+sx)/2+u*u*sx,by=(1-u)**2*ry+2*(1-u)*u*(ry-46)+u*u*(g-70);o+=box(bx-7,by-7,14,col)}
  o+=R(px,phy,27,50,'var(--f-fg)','rx="6"')+R(px+3,phy+6,21,36,'var(--f-accent-soft)','rx="2"');
  const p3=cl(t<sw?t/8.4:t<sw+.35?sw/8.4:(t-.35)/8.4),p2=cl(t<sw?t/8.4:t<sw+2.6?sw/8.4:(t-2.6)/8.4),bw=W;
  [['HTTP/2',p2,t<sw?'Connected by address':t<sw+1.3?'Address changed: connection lost':t<sw+2.6?'Reconnecting: TCP, TLS, request':'New connection','var(--h3-a)'],['HTTP/3',p3,t<sw?'Connected by ID 7f3a':t<sw+.8?'Checking the new address':'Same connection, ID 7f3a','var(--h3-c)']].forEach(([n,p,s,c],i)=>{const y=g+20+i*64,bad=i===0&&t>=sw&&t<sw+2.6;o+=T(0,y+14,n,'style="font-weight:800;font-size:17px"')+T(W,y+14,s,`text-anchor="end" style="font-size:${W<420?13:15}px"`)+R(0,y+24,bw,18,'var(--f-line)','rx="9"')+R(0,y+24,bw*p,18,bad?'var(--h3-b)':c,'rx="9"')});
  return o},{start:.5});

/* streams */
const tr=[['Control stream',[['SETTINGS',0]],'var(--f-fg)'],['QPACK encoder stream',[['Table update',1.1]],'var(--f-fg)'],['QPACK decoder stream',[['Acknowledge',3.6]],'var(--f-fg)'],['Request stream 0',[['HEADERS',.7],['DATA',2],['DATA',2.9]],'var(--h3-a)'],['Request stream 4',[['HEADERS',1.6],['DATA',3.3]],'var(--h3-b)']];
scene('h3-tracks',8,()=>330,(t,W)=>{let o='';tr.forEach(([n,fs,c],i)=>{const y=i*66;o+=T(0,y+16,n,'style="font-size:15px"')+R(0,y+24,W,32,'var(--f-surface)','rx="10"');
  fs.forEach(([l,d])=>{const w=l.length*8.6+18,u=(t-d)/4.2;if(u>0)o+=R(mix(-w,W,u),y+28,w,24,c,'rx="5"')+T(mix(-w,W,u)+w/2,y+45,l,`text-anchor="middle" style="fill:${c==='var(--f-fg)'?'var(--f-bg)':'var(--h3-on)'};font-size:13px"`)})});return o},{start:.46,hold:.2});

/* QPACK */
scene('h3-qp',8.5,()=>300,(t,W)=>{const rw=Math.max(118,W*.3),pw=W-rw-14,rows=[['Table update',.2,1,'var(--f-fg)','+ user agent'],['Request A',.7,0,'var(--h3-a)','D1 D7 C1'],['Request B',1.4,0,'var(--h3-b)','D1 D7 C1 80']],got=t>=6;let o='';
  rows.forEach(([n,d,l,c,s],i)=>{const y=i*100,w=s.length*8.2+18,X=u=>mix(0,pw-w,cl(u));o+=T(0,y+18,n,'style="font-size:16px;font-weight:800"')+R(0,y+28,pw,44,'var(--f-bg-2)','rx="10"');
    const u=(t-d)/2,P=(x)=>R(x,y+36,w,28,c,'rx="5"')+T(x+w/2,y+55,s,`text-anchor="middle" style="fill:${i?'var(--h3-on)':'var(--f-bg)'};font-size:13px"`);
    if(l){if(u>0&&u<.5)o+=P(X(u));else if(u>=.5&&u<1.4){const x=X(.5)+w/2,k=y+50;o+=L(x-13,k-13,x+13,k+13,'var(--h3-b)',5)+L(x-13,k+13,x+13,k-13,'var(--h3-b)',5)+(pw>250?T(x+22,k+5,'lost'):'')}const v=(t-4)/2;if(v>0&&v<1)o+=P(X(v))}else if(u>0&&u<1)o+=P(X(u));
    const x=pw+14,arrd=t>=d+2,ok=i===0?got:i===1?arrd:arrd&&got,wt=i===2&&arrd&&!got;
    o+=R(x+1,y+28,rw-2,44,ok?c:'none',`rx="10" stroke="${wt?c:ok?c:'var(--f-line)'}" stroke-width="2.5" ${wt?'stroke-dasharray="6 5"':''}`)+T(x+rw/2,y+55,i===0?(got?'Entry 0 added':'Entry 0 empty'):ok?'Decoded':wt?'Waiting':'',`text-anchor="middle" style="${ok?`fill:${i?'var(--h3-on)':'var(--f-bg)'}`:''}"`)});
  return o},{start:.56});
