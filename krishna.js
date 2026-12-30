// Krishna who listens, thinks and speaks. Pure SVG, moved by one animation loop.
// mount(box) returns {mode(name), lips(fn)}; lips takes a function giving {o: 0..1 open, w: -1..1 round..wide}.
const curls=[[136,206,20],[128,238,22],[126,272,23],[130,306,22],[120,336,18],[304,206,20],[312,238,22],[314,272,23],[310,306,22],[320,336,18]];
const petals=(n,r,a,b,f,o)=>Array.from({length:n},(_,i)=>`<path transform="rotate(${i*360/n} 220 214) translate(220 ${214-r})" d="M0 0C-${a}-${b*.4}-${a*.7}-${b*.85} 0-${b} ${a*.7}-${b*.85} ${a}-${b*.4} 0 0" fill="${f}" opacity="${o}"/>`).join('');
const pearls=(d,w,g,c='#fff8e2')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0 ${g}"/>`;
const eye=(id,x,flip)=>`<g transform="translate(${x} 224) scale(${flip} 1)"><clipPath id="c${id}"><path id="cp${id}"/></clipPath><path id="w${id}" fill="#fffdf6"/><g clip-path="url(#c${id})"><circle id="i${id}" r="10.500" cy="-1" fill="#3a1f12"/><circle id="p${id}" r="5.500" cy="-1" fill="#0b0708"/><circle id="g${id}" r="2.700" cy="-5" fill="#fff"/><path d="M-28-14H28V-6Q0-13-28-4Z" fill="#17375c" opacity=".22"/></g><path id="l${id}" fill="none" stroke="#0d1226" stroke-width="4.200" stroke-linecap="round"/><path id="u${id}" fill="none" stroke="#0d1226" stroke-width="1.500" stroke-linecap="round" opacity=".7"/><path id="f${id}" fill="none" stroke="#285f92" stroke-width="1.800" stroke-linecap="round"/></g>`;

const ART=`<svg viewBox="0 0 440 480" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Sri Krishna with a peacock feather crown">
<defs>
<radialGradient id="kf" cx=".4" cy=".34" r=".8"><stop offset="0" stop-color="#9bd0f0"/><stop offset=".45" stop-color="#5fa3d6"/><stop offset="1" stop-color="#2f6ca8"/></radialGradient>
<linearGradient id="kb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fb0de"/><stop offset="1" stop-color="#2b639c"/></linearGradient>
<linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0ae"/><stop offset=".45" stop-color="#f4bd36"/><stop offset="1" stop-color="#b87211"/></linearGradient>
<linearGradient id="ks" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ec9f13"/></linearGradient>
<radialGradient id="kh"><stop offset="0" stop-color="#fff6d2"/><stop offset=".55" stop-color="#ffd566"/><stop offset="1" stop-color="#f3a51f"/></radialGradient>
<radialGradient id="ko"><stop offset=".55" stop-color="#ffd566" stop-opacity=".5"/><stop offset="1" stop-color="#ffd566" stop-opacity="0"/></radialGradient>
<radialGradient id="kc"><stop offset="0" stop-color="#e2688f" stop-opacity=".28"/><stop offset="1" stop-color="#e2688f" stop-opacity="0"/></radialGradient>
<linearGradient id="kl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8436a"/><stop offset="1" stop-color="#e56f8c"/></linearGradient>
<clipPath id="km"><path id="kmc"/></clipPath>
</defs>
<circle id="kaura" cx="220" cy="214" r="236" fill="url(#ko)"/>
<g id="kring">${petals(30,146,17,50,'#d9782a',.75)}${petals(30,142,12,35,'#ffd98a',.9)}</g>
<circle cx="220" cy="214" r="152" fill="url(#kh)"/>
<g id="kbody">
<path d="M352 486L404 332" stroke="#7d3f0e" stroke-width="13" stroke-linecap="round"/><path d="M350 484L401 332" stroke="#e7a94d" stroke-width="6" stroke-linecap="round"/><path d="M372 424L378 406M384 390L390 372" stroke="#5a2b08" stroke-width="5" stroke-linecap="round"/>
<path d="M130 190C106 250 100 330 124 372 144 396 172 392 186 372H254C268 392 296 396 316 372 340 330 334 250 310 190Z" fill="#141b36"/>
<path d="M182 300H258V360C292 374 352 380 376 420 388 442 392 466 394 520H46C48 466 52 442 64 420 88 380 148 374 182 360Z" fill="url(#kb)"/>
<path d="M186 322C204 344 236 344 254 322V350C236 366 204 366 186 350Z" fill="#245a90" opacity=".55"/>
<path d="M64 420C88 384 132 376 166 366 190 410 250 452 318 500L340 520H46C48 466 52 442 64 420Z" fill="url(#ks)"/>
<path d="M166 366C190 410 250 452 318 500" fill="none" stroke="#c2185b" stroke-width="12"/>${pearls('M166 366C190 410 250 452 318 500',4,11)}
<path d="M88 404C120 430 160 466 188 500M70 428C94 452 118 476 132 500" fill="none" stroke="#c97f0d" stroke-width="2"/>
<path d="M172 364C186 412 254 412 268 364" fill="none" stroke="url(#kg)" stroke-width="11"/>${pearls('M172 364C186 412 254 412 268 364',4.5,10)}
<path d="M220 398L231 413 220 432 209 413Z" fill="#c2185b" stroke="url(#kg)" stroke-width="4"/>
<g fill="none" stroke-linecap="round" stroke-width="17"><path d="M148 374C140 440 176 500 220 512 264 500 300 440 292 374" stroke="#fff" stroke-dasharray="0 34"/><path d="M148 374C140 440 176 500 220 512 264 500 300 440 292 374" stroke="#f5821f" stroke-dasharray="0 34" stroke-dashoffset="-17"/></g>
</g>
<g id="khead">
<g fill="#141b36">${curls.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<path d="M144 160C122 200 124 260 140 300L170 300V160ZM296 160C318 200 316 260 300 300L270 300V160Z"/></g>
<g fill="none" stroke="#34436f" stroke-width="2" stroke-linecap="round">${curls.map(([x,y,r])=>`<path d="M${x-r*.5} ${y-r*.3}Q${x} ${y-r*.8} ${x+r*.5} ${y-r*.2}"/>`).join('')}</g>
<path d="M150 214C134 206 130 226 138 244 142 254 150 256 154 250ZM290 214C306 206 310 226 302 244 298 254 290 256 286 250Z" fill="#4384bb"/>
<g id="kear1"><circle cx="141" cy="262" r="12" fill="url(#kg)"/><circle cx="141" cy="262" r="5" fill="#c2185b"/><path d="M132 276H150L141 296Z" fill="url(#kg)"/><circle cx="141" cy="300" r="4" fill="#fff8e2"/></g>
<g id="kear2"><circle cx="299" cy="262" r="12" fill="url(#kg)"/><circle cx="299" cy="262" r="5" fill="#c2185b"/><path d="M290 276H308L299 296Z" fill="url(#kg)"/><circle cx="299" cy="300" r="4" fill="#fff8e2"/></g>
<path id="kface" fill="url(#kf)"/>
<ellipse cx="174" cy="262" rx="25" ry="18" fill="url(#kc)"/><ellipse cx="266" cy="262" rx="25" ry="18" fill="url(#kc)"/>
<path d="M150 190C158 172 176 160 190 158 176 172 164 184 158 206ZM290 190C282 172 264 160 250 158 264 172 276 184 282 206Z" fill="#141b36"/>
<path d="M209 164V190C209 202 231 202 231 190V164" fill="none" stroke="#fff3c4" stroke-width="5.500" stroke-linecap="round"/><path d="M220 168V190" stroke="#d3224e" stroke-width="5" stroke-linecap="round"/>
<path id="kb1" fill="none" stroke="#141b36" stroke-width="5" stroke-linecap="round"/><path id="kb2" fill="none" stroke="#141b36" stroke-width="5" stroke-linecap="round"/>
${eye('L',185,-1)}${eye('R',255,1)}
<path d="M214 214C213 232 208 246 206 252 206 258 212 260 216 258" fill="none" stroke="#2f6ca8" stroke-width="2.400" stroke-linecap="round"/><path d="M224 258C229 260 234 258 233 252" fill="none" stroke="#2f6ca8" stroke-width="2.400" stroke-linecap="round"/><path d="M221 216C222 232 223 242 222 250" fill="none" stroke="#c4e6fa" stroke-width="4" stroke-linecap="round" opacity=".6"/>
<g transform="translate(220 281)"><path id="klip" fill="url(#kl)"/><path id="kin" fill="#4c0d26"/><g clip-path="url(#km)"><ellipse id="ktng" cx="0" cy="22" rx="15" ry="10" fill="#d9617d"/><rect id="ktth" x="-19" y="-8" width="38" height="10" rx="4" fill="#fffdf4"/></g><path id="kshine" d="M-7 11Q0 14 7 11" fill="none" stroke="#ffc1cd" stroke-width="2.400" stroke-linecap="round" opacity=".8"/></g>
<g id="kfea"><path d="M262 112C274 86 286 62 300 40" stroke="#2c7a3d" stroke-width="4" fill="none"/><g transform="translate(296 46) rotate(27)"><path d="M0 46C-40 24-38-34 0-58 38-34 40 24 0 46" fill="#2f9150"/><path d="M0 34C-28 16-27-28 0-46 27-28 28 16 0 34" fill="#8dbb45"/><ellipse cy="-8" rx="17" ry="24" fill="#c8932f"/><ellipse cy="-5" rx="12.500" ry="17" fill="#18a9ae"/><path d="M0 9C-10 3-9-13 0-15 9-13 10 3 0 9" fill="#18246e"/><path d="M-30-14L-20-10M-32 4L-22 4M-26 20L-18 15M30-14L20-10M32 4L22 4M26 20L18 15" stroke="#1f6f3b" stroke-width="2" stroke-linecap="round"/></g></g>
<path d="M144 180C144 146 152 128 168 116 176 96 198 88 220 48 242 88 264 96 272 116 288 128 296 146 296 180 272 146 168 146 144 180" fill="url(#kg)"/>
<path d="M156 140C168 132 180 118 190 102M284 140C272 132 260 118 250 102" fill="none" stroke="#b87211" stroke-width="2.500" stroke-linecap="round"/>
${pearls('M148 172C176 142 264 142 292 172',7,11.5)}
<path d="M220 78L234 102 220 126 206 102Z" fill="#c2185b" stroke="#fff0ae" stroke-width="3"/><circle cx="180" cy="126" r="6" fill="#0f8f80" stroke="#fff0ae" stroke-width="2"/><circle cx="260" cy="126" r="6" fill="#0f8f80" stroke="#fff0ae" stroke-width="2"/><circle cx="220" cy="46" r="6.500" fill="#fff8e2"/>
</g></svg>`;

export function mount(box){
  box.innerHTML=ART;
  const q=i=>box.querySelector('#'+i),set=(i,k,v)=>q(i).setAttribute(k,v),N={};
  for(const i of ['kface','klip','kin','kmc','ktng','ktth','kshine','kb1','kb2','khead','kbody','kfea','kring','kaura','kear1','kear2',...['cp','w','l','u','f','i','p','g'].flatMap(a=>[a+'L',a+'R'])])N[i]=q(i);
  const a=(n,k,v)=>N[n].setAttribute(k,v),r=n=>Math.round(n*100)/100;
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  let state='idle',src=null,o=0,w=0,lid=1,tilt=0,brow=0,nod=0,gx=0,aura=.6,blink=0,nextBlink=2500,look=0,nextLook=4000,prev=0,punch=0;
  const near=(x,t,k,d)=>x+(t-x)*(1-Math.pow(1-k,d/16.7));
  function draw(t){
    requestAnimationFrame(draw);if(!box.offsetParent||document.hidden){prev=t;return}
    const d=Math.min(60,t-prev);prev=t;const s=t/1000,m=calm.matches?0:1,L=src?.()||{o:0,w:0},talk=state==='speaking';
    o=near(o,L.o,L.o>o?.5:.3,d);w=near(w,L.w,.25,d);punch=near(punch,L.o>.62?1:0,.07,d);
    if(t>nextBlink){blink=1;nextBlink=t+2200+Math.random()*3600}blink=Math.max(0,blink-d/170);
    if(t>nextLook){look=(Math.random()-.5)*(state==='listening'?1.500:5);nextLook=t+1400+Math.random()*2600}
    const goal={idle:[.9,0,0,.55],listening:[1.06,4,3.500,.75],thinking:[.12,-2.500,1,.9],speaking:[.92,0,1,1]}[state];
    lid=near(lid,goal[0],.12,d);tilt=near(tilt,goal[1]*m,.06,d);brow=near(brow,goal[2]+(talk?punch*4:0),.1,d);aura=near(aura,goal[3]+(talk?o*.35:0),.1,d);gx=near(gx,look,.12,d);nod=near(nod,talk?punch*3.200*m:0,.1,d);
    const l=lid*(1-Math.sin(blink*Math.PI)*.97),sway=m*(Math.sin(s*.8)*.9+(talk?Math.sin(s*1.700)*1.500+Math.sin(s*.63)*1.200:0));
    N.khead.setAttribute('transform',`translate(0 ${r(Math.sin(s*1.300)*1.200*m+nod)}) rotate(${r(tilt+sway)} 220 330)`);
    N.kbody.setAttribute('transform',`translate(0 ${r(-19+Math.sin(s*1.300-.5)*1.800*m)})`);
    a('kfea','transform',`rotate(${r(m*(Math.sin(s*1.100)*2.200+sway*.8))} 262 112)`);
    a('kear1','transform',`rotate(${r(-m*sway*2.500)} 141 250)`);a('kear2','transform',`rotate(${r(-m*sway*2.500)} 299 250)`);
    if(m)a('kring','transform',`rotate(${r(s*2)} 220 214)`);a('kaura','opacity',r(aura));
    a('kface','d',`M220 134C274 134 296 172 293 222 291 268 262 ${r(320+o*7)} 220 ${r(324+o*9)} 178 ${r(320+o*7)} 149 268 147 222 144 172 166 134 220 134Z`);
    // lips
    const W=r(25+w*5-o*4),jaw=o*19,sm=r(-8+Math.min(1,o*2)*5),up=`M${-W} ${sm}C${r(-W*.6)} ${r(-8-o*2)}-7 ${r(-11-o*2)} 0 ${r(-6-o*2)} 7 ${r(-11-o*2)} ${r(W*.6)} ${r(-8-o*2)} ${W} ${sm}`;
    a('klip','d',`${up}C${r(W*.6)} ${r(13+jaw)} ${r(-W*.6)} ${r(13+jaw)} ${-W} ${sm}Z`);
    const I=r(W-3),c=r(sm+1),y=r(2.500+jaw),inn=`M${-I} ${c}Q0 ${r(4-o*9)} ${I} ${c}C${r(I*.55)} ${y} ${r(-I*.55)} ${y} ${-I} ${c}Z`;
    a('kin','d',inn);a('kmc','d',inn);a('ktth','y',r(-9-o*2));a('ktng','cy',r(13+jaw*.75));a('kshine','transform',`translate(0 ${r(-3+jaw*.76)})`);
    // eyes
    for(const [e,f] of [['L',-1],['R',1]]){
      const top=r(13-33*l),shape=`M-26 4C-14 ${r(top*.85)} 10 ${top} 27-4 12 13-12 13-26 4Z`;
      a('cp'+e,'d',shape);a('w'+e,'d',shape);a('l'+e,'d',`M-26 4C-14 ${r(top*.85)} 10 ${top} 27-4L34-8`);a('u'+e,'d','M-26 4C-12 13 12 13 27-4');
      a('f'+e,'d',`M-20 ${r(-6-l*4)}C-8 ${r(-15-l*7)} 10 ${r(-16-l*7)} 24 ${r(-11-l*3)}`);
      const x=r(gx*f);a('i'+e,'cx',x);a('p'+e,'cx',x);a('g'+e,'cx',r(x+3*f))}
    const b=r(-brow);a('kb1','d',`M205 ${r(197+b*.7)}C190 ${190+b} 170 ${191+b} 153 ${r(207+b*.4)}`);a('kb2','d',`M235 ${r(197+b*.7)}C250 ${190+b} 270 ${191+b} 287 ${r(207+b*.4)}`);
  }
  requestAnimationFrame(draw);
  return{mode(x){state=x},lips(f){src=f}}}

// Reads a voice clip once and works out how the mouth should look 60 times a second.
export function lipTrack(buf){
  const x=buf.getChannelData(0),hop=Math.floor(buf.sampleRate/60),n=Math.floor(x.length/hop),e=new Float32Array(n),z=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0,c=0;for(let j=i*hop+1;j<(i+1)*hop;j++){s+=x[j]*x[j];if(x[j]>0!==x[j-1]>0)c++}e[i]=Math.sqrt(s/hop);z[i]=c/hop*buf.sampleRate/2}
  const top=[...e].sort((a,b)=>a-b)[Math.floor(n*.93)]||.01;
  return time=>{const i=Math.floor(time*60)+2;if(i<0||i>=n)return{o:0,w:0};const v=e[i]/top,hiss=z[i]>3200;
    return{o:v<.1?0:Math.min(1,Math.pow((v-.06)*1.050,.8))*(hiss?.35:1),w:v<.1?0:Math.max(-1,Math.min(1,(z[i]-1250)/1000))}}}
// Used only when the voice gives us no audio to measure (the Claude preview).
export const guessLips=()=>{const t0=performance.now();return()=>{const t=(performance.now()-t0)/1000,p=Math.sin(t*1.900)+Math.sin(t*.73);return p<-1.150?{o:0,w:0}:{o:Math.max(0,Math.abs(Math.sin(t*9.500))*(.45+.35*Math.sin(t*3.100))),w:Math.sin(t*5.300)}}};
