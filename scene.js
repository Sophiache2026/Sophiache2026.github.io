// Recompose both shores to fit the viewport. All positions are in SVG units.
function drawLake(svg, season, hour, phase) {
  const W=Math.round(600*svg.clientWidth/svg.clientHeight);
  if(!W || !Number.isFinite(W)) return;
  svg.setAttribute('viewBox',`0 0 ${W} 600`);
  svg.setAttribute('preserveAspectRatio','none');
  const winter=season==='winter', autumn=season==='autumn', spring=season==='spring';
  const night=hour==='night', dusk=hour==='dusk', lit=night||dusk, narrow=W<1060;
  const moonlight=(1-Math.cos(2*Math.PI*phase))/2;
  const [zenith,sky,low,haze,peak,ridge,wood,deep,lake,ice]={
    night:['#0a1436','#263776','#737bc4','#ffb698','#8a82ba','#494e8d','#253467','#0c1939','#23376e','#cbdafa'],
    morning:['#485385','#eaa7b4','#ffcfaa','#fff4c9','#ba91ae','#826e96','#595784','#202b54','#6f82ae','#fff1e9'],
    day:['#195488','#6ebce6','#b3e5fb','#fff8e2','#87b7d8','#538cbb','#285681','#102d54','#3183af','#f6ffff'],
    dusk:['#25173f','#723f77','#ef8173','#ffcb76','#b86079','#783e68','#492960','#221935','#733b70','#ffe5cd']
  }[hour];
  const [leaf,tip,bloom,mist]={
    winter:[wood,ice,'#edfaff','#b8d8ff'],
    spring:['#915478','#ed97bd','#ffe0df','#fc8aa6'],
    summer:['#105253','#389a78','#b5db75','#48eec6'],
    autumn:['#a03522','#f48b28','#ffcd59','#ff9031']
  }[season];
  const gold=lit?'#ffd780':'#ffebad', wall=lit?wood:'#af8c84';
  let seed=8824;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const r=(n=1)=>Math.round(random()*n*10)/10;
  const many=(n,fn)=>Array.from({length:Math.floor(n)},(_,i)=>fn(i)).join('');
  const path=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
  const line=(d,c,w=1,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  const dot=(x,y,rad,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" opacity="${o}"/>`;
  const box=(x,y,w,h,c,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`;
  const group=(x,y,s,body,sy=s)=>`<g transform="translate(${x} ${y}) scale(${s} ${sy})">${body}</g>`;
  const use=(id,x,y,s,sy=s)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s} ${sy})"/>`;
  const fade=(id,colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map(([a,b])=>`<stop offset="${a}" stop-color="${b}"/>`).join('')}</linearGradient>`;
  const glow=(id,c)=>`<radialGradient id="${id}"><stop stop-color="${c}"/><stop offset=".36" stop-color="${c}" stop-opacity=".43"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const light=(x,y,size)=>dot(x,y,size*6,'url(#lamp)',.7)+dot(x,y,size,'#fff2bb');
  const star=(x,y,s)=>use('spark',x,y,s);
  const pine=(c,shade)=>{
    let p=path('M-1.6 0 0-96 1.6 0Z',c);
    for(let i=0;i<9;i++){
      const y=-102+i*9.2,w=3+i*1.98;
      p+=group(0,y,w/13,path('M0-5 C-2 7-5 10-11 14L-7 13-13 17-7 16-9 18-2 16 1 18 0 16 8 18 6 16 13 17 8 13 11 14Q2 7 0-5',c)+
        path('M0-4Q-3 7-10 13L-6 12-11 16-5 14-6 15 0 12 6 14 4 11 9 13Q2 7 0-4',shade,winter?.86:.33)+
        path('M0 0L-6 10-3 9-8 14-3 12-4 14 1 10Z',winter?ice:tip,winter?.85:.38),.95);
    }
    return p;
  };
  const crown=()=>many(8,i=>{
    const x=r(42)-21,y=-60-r(27);
    const colors=[leaf,tip,tip,tip,bloom];
    const cluster=path('M-9 3Q-15-2-11-4T-8-9Q-3-14 0-10Q6-12 8-7T12-2Q13 3 8 3Q8 10 4 8Q1 14-4 9Q-10 9-9 3Z',i%2?leaf:tip);
    return group(x,y,1.5,cluster)+many(37,()=>{
      const dx=r(37)-18,dy=r(31)-16;
      const color=colors[Math.max(0,Math.min(4,Math.floor(1.8-dy/8+r(2)-1)))];
      return group(x+dx,y+dy,.25+r(.79),path('M-4 0Q-4-4 0-3Q3-5 3-1Q6 1 2 3Q-1 5-2 2Q-5 2-4 0Z',color,.94));
    });
  });
  let art=`<defs>
    ${fade('heaven',[[0,zenith],[.44,sky],[.78,low],[1,haze]])}
    ${fade('water',[[0,low],[.34,lake],[1,deep]])}
    ${fade('facet',[[0,ice],[.7,peak],[1,ridge]])}
    ${fade('brass',[[0,'#f6cc82'],[.45,'#bb8562'],[1,deep]])}
    ${glow('lamp',gold)}${glow('shine','#fff2c0')}${glow('air',mist)}${glow('mist',haze)}
    <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#0a112b" stop-opacity=".36"/><stop offset="1" stop-color="#0a112b" stop-opacity="0"/></linearGradient>
    <g id="spark">${dot(0,0,14,'url(#shine)',.58)}${path('M0-11Q.6-.6 8 0Q.6.6 0 11Q-.6.6-8 0Q-.6-.6 0-11','#fff4cf')}</g>
    <g id="fir">${pine(deep,wood)}</g>
    <g id="spruce">${pine(wood,ridge)}</g>
    <g id="tree">${path('M-3 0 0-83 3 0Z',deep)+crown()+line('M0-10L-1-68M0-40l-22-25M0-31l16-36M-1-53l10-19',deep,1.6,.8)}</g>
  </defs>`;
  art+=box(0,0,W,451,'url(#heaven)');
  // Sunset sits in the gap between the title and the observatory.
  // The same centre controls the glow and its reflection in the lake.
  const ox=W*(narrow?.807:.777), scale=Math.min(1,W/935);
  const sx = dusk ? Math.min(W * .65, ox - 190 * scale)
                  : W * (narrow ? (night ? .18 : .235) : .245);
  const sy = night ? (narrow ? 139 : 165) : dusk ? 330 : hour==='day' ? 152 : 306;
  art+=dot(sx,sy,400,'url(#air)',night?.09+.2*moonlight:.28);
  art+=group(W*.52,435,W*.73,dot(0,0,1,'url(#mist)',.68),129);
  if(lit){
    art+=many(W*.26,()=>dot(r(W),r(400),.35+r(1),ice,.15+r(.8)));
    art+=many(W/58,()=>{
      const x=r(W),y=55+r(315),s=.22+r(.59);
      return Math.abs(x-W/2)<W*.24&&y>110&&y<335?'':star(x,y,s);
    });
    for(const [x,y,s] of [[W*.07,165,.78],[W*.69,90,.56]]){
      art+=group(x,y,narrow?.36:s,line('M0 0 56 38 94 16 145 52 196 32 214 73 145 52',ice,1,.38)+
        [[0,0],[56,38],[94,16],[145,52],[196,32],[214,73]].map(([x,y],i)=>i%2?star(x,y,1.1):dot(x,y,2,ice)).join(''));
    }
    art+=line(`M${W*.68} 150l98 -45`,ice,.6,.5)+star(W*.68,150,.62);
  }
  if(night){
    const R=narrow?29:34,cos=Math.cos(phase*2*Math.PI);
    const moon=path(`M0 -${R}A${R} ${R} 0 0 1 0 ${R}A${Math.abs(R*cos)} ${R} 0 0 ${cos<0?1:0} 0 -${R}Z`,'#fff2bf');
    art+=dot(sx,sy,R*3.8,'url(#shine)',.16+moonlight*.54)+dot(sx,sy,R,sky,.7)+
        group(sx,sy,phase>.5?-1:1,`<g transform="rotate(20)">${moon}</g>`,1);
  }else{
    art+=dot(sx,sy,152,'url(#shine)',.9)+dot(sx,sy,36,'#ffffdc');
  }
  art+=many(24,i=>group(r(W),210+r(160),.3+r(1.6),path('M-160 4Q-120-2-70 0Q-12-21 26-7Q70-12 87-3L160 2 54 3 79 6Z',i%2?haze:ice,night?.075:.21),.3+r(.85)));
  if(!night)art+=many(8,()=>group(W*.74+r(W*.15),138+r(65),.55+r(.62),path('M-10-4Q-5-5 0 0Q2-5 10-7Q3-4 0 3Q-4-2-10-4',deep,.7)));
  function mountains(base,amp,c){
    const n=Math.max(4,Math.round(W/140)),dx=W/n;
    let d=`M0 ${base}`, snow='';
    for(let i=0;i<n;i++){
      const x=i*dx, top=base-amp*(.4+random()*.6)*(.38+1.15*Math.abs(x/W-.5)), a=x+dx*.47, b=base-r(amp*.25);
      d+=`L${a-32} ${top+32}l13 -7 8 -15L${a} ${top}l11 9 5 1 18 21 10 3L${x+dx} ${b}`;
      snow+=group(a,top,1,path('M-32 32l13-7 8-15L0 0l11 9 5 1 18 21 10 3 16 24-23-16 3 8-20-19 7 20-13-20-5 3-10-17-10 10 4-13Z','url(#facet)',winter?.95:.56)+path('M0 0l11 9 5 1 18 21-14-7-4 4Z',ice,.57));
    }
    return path(d+`V450H0Z`,c)+snow;
  }
  art+=mountains(393,144,peak)+mountains(432,113,ridge);
  art+=group(W*.48,406,W*.68,dot(0,0,1,'url(#mist)',.65),68);
  const distant=x=>394+Math.sin(x*.013)*14-54*Math.abs(x/W-.5)+38*Math.sin(x/W*Math.PI);
  let hillside='M0 450';
  for(let x=0;x<W+5;x+=4){
    const y=distant(x);
    hillside+=`L${x} ${y}l2 -${r(13)} 2 9`;
  }
  art+=path(hillside+`V450Z`,wood,.78);
  art+=many(W/6,()=>{const x=r(W);return light(x,distant(x)+9+r(24),.35+r(.88))});
  art+=box(0,445,W,155,'url(#water)');
  art+=group(W*.5,456,W*.44,dot(0,0,1,'url(#mist)',.62),140);
  art+=many(360,()=>{const x=r(W), y=445+r(160);return line(`M${x} ${y}h${3+r(56)}`,random()<.45?ice:wood,.4+r(1.9),.12+r(.37))});
  for(const x of [sx,ox,W*.35,W*.6]){
    art+=many(48,()=>{const y=r(142);return box(x+(r(1)-.5)*(35+y*.72)-8,445+y,1+r(18),.5+r(2),gold,r(.68))});
  }

  // Observatory, lanterns, and the bridge over the inlet
  function windowArch(x,y,s){
    return group(x,y,s,path('M-5 0V-15Q-5-21 0-23Q5-21 5-15V0Z',deep)+
      path('M-3-2V-15Q-3-19 0-20Q3-19 3-15V-2Z',lit?gold:sky)+
      line('M0-21V-1M-4-13H4',deep,.92)+(lit?dot(0,-12,23,'url(#lamp)',.37):''));
  }
  function tower(x,y,s,dome){
    let t=box(-38,-152,76,154,wall)+box(5,-152,33,154,deep,.46)+box(-38,-149,8,145,ice,.15);
    t+=many(3,i=>box(-42,-53*i-47,84,5,deep)+box(-42,-53*i-48,84,1.5,gold,.8)+
      many(5,j=>windowArch(-28+j*14,-12-i*52,1.08)));
    t+=box(-45,-165,90,11,deep)+box(-46,-166,92,3,winter?ice:gold);
    t+=line('M-42-170V-182H42V-170',deep,2)+many(15,i=>box(i*6-42,-181,1.5,16,deep));
    if(dome){
      t+=path('M-41-182A41 42 0 0 1 41-182Z','url(#brass)')+
        path('M-33-182Q-32-218 0-224Q-12-220-12-182Z',ice,.55)+
        many(7,i=>line(`M${(i-3)*13}-182Q${(i-3)*11}-217 0-224`,deep,1.5,.7))+
        box(-44,-185,88,4,deep)+box(-42,-185,84,1.6,gold)+
        box(-6,-233,12,10,deep)+path('M-9-233 0-242 9-233Z',gold)+
        line('M0-238V-267',deep,2)+star(0,-267,1.3);
    }else{
      t+=path('M-48-178Q-6-246 0-316Q8-228 48-178Z',deep)+
        path('M-48-178Q-6-246 0-316Q-4-226-19-178Z',winter?ice:peak,.85)+
        line('M0-332V-300M-47-178H47',gold,2.4)+dot(0,-317,5,gold);
    }
    return group(x,y,s,t);
  }
  function house(x,y,s){
    return group(x,y,s,box(-35,-36,70,36,wall)+path('M10 0V-36L27-58 45-36V0Z',deep)+
      path('M-46-34 -26-61H28L7-34Z',winter?ice:leaf)+
      line('M-46-34H7L28-61 50-34',deep,4)+box(-21,-67,6,18,deep)+
      windowArch(27,-7,1.22)+many(3,j=>windowArch(-27+j*13,-8,.84)));
  }
  const land=winter?ice:tip;
  let bank=path('M-202 38-169 19-143-21-96-38-66-41 68-44 165-15 214-33 600-37V42Z',deep);
  bank+=path('M-184 32-151-17-111-32-75-42H93L209-18 452-74 600-47V39L430 13 215 30 86-4 43 13 0-6-58-1-89-13-140 2Z',wood);
  bank+=path('M-171 6-150-23-74-47 4-54 146-31 196-36 228-29 353-66 580-47V-31L329-36 246-13 127-15 89-29 18-23-51-32-135-15Z',land,.87);
  let village='';
  for(let i=0;i<5;i++){
    village+=group(-462+i*66,0,1,path('M0 42V-6H66V42H61V28A28 28 0 0 0 5 28V42Z',deep)+
      line('M0-6H66M4 32A29 29 0 0 1 62 32',ridge,2)+box(-1,-12,68,4,land)+
      box(0,-33,2,22,deep)+light(1,-34,3)+box(0,-8,66,1.5,gold));
  }
  village+=line('M-462-17H-130',deep,2)+many(49,i=>box(-462+i*7,-18,1,10,deep));
  village+=bank;
  village+=many(27,i=>use('spruce',-142+i*13,-26+r(16),.52+r(.82)));
  village+=tower(73,-37,.88,false)+tower(-66,-36,.59,false)+tower(0,-38,1.06,true)+house(-83,-24,.89)+house(44,-20,.8)+house(97,-11,1.1);
  village+=many(10,i=>use(winter?'fir':'tree',119+i*12,-7+r(23),.49+r(.71)))+
    use('fir',-124,-5,.8)+use('fir',-107,1,.64)+many(19,i=>light(-113+i*14,-4+r(18),1.6));
  art+=group(ox,450,scale,village);
  // The far shore tapers off toward the centre of the lake.
  const end=ox-452*scale;
  art+=path(`M0 384L${end*.46} 411 ${end} 439l23 55H0Z`,wood);
  art+=many(65,()=>{const x=r(end);return use('spruce',x,444+42*x/end,.14+r(.75)*(1-x/end))});
  art+=many(11,i=>house(end*(.28+i*.063),458+20*i/10,.24+r(.29)));
  art+=path(`M0 435Q${end*.6} 454 ${end+50} 493H0Z`,deep);
  art+=path(`M0 431Q${end*.6} 451 ${end+50} 493L${end*.65} 474 ${end*.43} 476 0 456Z`,land,.86);
  art+=many(35,()=>light(r(end),447+r(29),1+r(1.6)));
  art+=many(105,()=>box(r(W),489+r(116),r(79),.4+r(1.2),ice,.2+r(.25)));
  const left=W*.375,right=W*.29;
  function shore(w,flip){
    let a=path(`M0 423Q${w*.38} 493 ${w} 600H0Z`,deep);
    a+=path(`M0 440Q${w*.71} 548 ${w} 600H${w*.89}L${w*.44} 541 0 506Z`,land,.86);
    for(let i=0;i<27;i++){
      const f=random()*.81;
      a+=use('spruce',w*f,504+f*95,(.36+r(1.75))*(1-f)*(.8+scale*.2));
    }
    for(const [f,h] of [[.58,1],[.42,1.74],[.28,2.8],[.15,3.6],[.03,4.25],[.34,1.7],[.66,.83],[.77,.57]]){
      const id=winter||f===.42?'fir':'tree';
      a+=use(id,w*f,530+f*95,h*(flip?.72:1)*(narrow?.65:1)*(winter?1:.79),h*(flip?.83:1)*(narrow?.81:1));
    }
    a+=path(`M0 498Q${w*.3} 551 ${w*.75} 600H0Z`,deep);
    a+=path(`M0 493Q${w*.3} 548 ${w*.75} 600L${w*.55} 589 ${w*.26} 546 0 520Z`,land,.87);
    a+=many(76,()=>{
      const x=r(w*.82), y=510+105*x/w+r(56);
      return line(`M${x} ${y+19}q-2-11-6-18`,wood,1.7)+dot(x-6,y,1+r(3.6),bloom,.85);
    });
    a+=many(15,()=>star(r(w*.64),445+r(157),.3+r(.7)));
    return group(flip?W:0,0,flip?-1:1,a,1);
  }
  art+=shore(left,false)+shore(right,true);
  if(!winter&&night)art+=box(0,0,W,600,zenith,.14);
  art+=many(W/15,()=>{
    const x=r(W),y=r(600);
    if(y<74||y<340&&y>115&&Math.abs(x-W/2)<W*.21)return "";
    if(winter)return dot(x,y,.8+r(1.8),ice,.25+r(.7));
    if(!spring&&!autumn)return y>355?light(x,y,1+r(1.6)):'';
    return `<g transform="translate(${x} ${y}) rotate(${r(360)})">${path('M0 0Q-5-7 1-12Q7-5 0 0',spring?bloom:tip,.72)}</g>`;
  });
  art+=box(0,0,W,132,'url(#shade)');
  svg.innerHTML=art;
}
