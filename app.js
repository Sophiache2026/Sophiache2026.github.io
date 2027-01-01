(() => {
  const root=document.documentElement, $=id=>document.getElementById(id);
  const system=matchMedia('(prefers-color-scheme: dark)');
  let chosen=root.dataset.theme;
  function theme(){
    const dark=chosen?chosen==='dark':system.matches;
    root.dataset.theme=dark?'dark':'light';
    $('mode').title=dark?'ライトモードに切り替え':'ダークモードに切り替え';
    $('mode').setAttribute('aria-label',$('mode').title);
  }
  theme();
  system.addEventListener('change',theme);
  $('mode').onclick=()=>{
    chosen=root.dataset.theme==='dark'?'light':'dark';
    theme();
    try {localStorage.setItem('sophia.home.theme',chosen)} catch {}
  };

  const seasons={spring:'春',summer:'夏',autumn:'秋',winter:'冬'};
  const hours={morning:'朝',day:'昼',dusk:'夕暮れ',night:'夜'};
  const preview={season:null,hour:null};
  const scene=$('scene');
  let last;
  function refresh(){
    const now=new Date(), h=now.getHours();
    const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    for(const date of document.querySelectorAll('time')){
      const days=(today-Date.parse(date.dateTime))/86400000;
      date.nextElementSibling.textContent=days<0?'':days.toLocaleString('ja-JP')+'日経過';
    }
    const season=preview.season||Object.keys(seasons)[Math.floor((now.getMonth()+10)%12/3)];
    const hour=preview.hour||(h<5?'night':h<9?'morning':h<16?'day':h<19?'dusk':'night');
    const key=[season,hour,scene.clientWidth,scene.clientHeight,Math.floor(+now/3600000)].join('/');
    if(key===last) return;
    root.dataset.season=season;
    root.dataset.hour=hour;
    const label=seasons[season]+'の'+hours[hour];
    $('current').textContent=label;
    $('view').setAttribute('aria-label',label+'、景色を変える');
    scene.setAttribute('aria-label',label+'、湖畔の天文台');
    for(const b of document.querySelectorAll('fieldset button')){
      b.setAttribute('aria-pressed',String(root.dataset[b.parentElement.id]===b.value));
    }
    // Fraction of a mean synodic month since a known new moon.
    const age=(now-Date.UTC(2000,0,6,18,14))/86400000/29.530588853;
    drawLake(scene,season,hour,age-Math.floor(age));
    last=key;
  }
  for(const [id,options] of Object.entries({season:seasons,hour:hours})){
    for(const [key,label] of Object.entries(options)){
      const b=document.createElement('button');
      b.value=key;
      b.textContent=label;
      b.onclick=()=>{preview[id]=key;refresh()};
      $(id).append(b);
    }
  }
  function panel(show,focus=false){
    $('panel').hidden=!show;
    $('view').setAttribute('aria-expanded',String(show));
    if(focus) $('view').focus();
  }
  $('view').onclick=()=>panel($('panel').hidden);
  $('close').onclick=()=>panel(false,true);
  $('auto').onclick=()=>{preview.hour=preview.season=null;refresh();panel(false,true)};
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('panel').hidden)panel(false,true);
  });
  for(const type of ['click','focusin'])document.addEventListener(type,e=>{
    if(!e.target.closest('.controls'))panel(false);
  });
  refresh();
  new ResizeObserver(refresh).observe(scene);
  setInterval(refresh,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  let pool=[];
  function ponder(){
    if(!pool.length)pool=thoughts.slice();
    const i=Math.floor(Math.random()*pool.length);
    $('thought').textContent=pool.splice(i,1)[0];
  }
  $('again').onclick=ponder;
  ponder();
})();
