'use strict';
const $ = selector => document.querySelector(selector);
const modal = $('dialog'), main = $('main');
const icon = (name,size=19,fill=false) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="${fill?'currentColor':'none'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
function button(action,label,symbol,style='',value='') {
  return `<button data-action="${action}" data-value="${value}" class="${style}" title="${label}" aria-label="${label}">${symbol?icon(symbol,style.includes('round')?22:17):''}<span>${label}</span></button>`;
}
const closeButton = button('close','关闭','X','round icon');
const photo = 'art/';
const voice = new Audio(), take = new Audio();
let progress;
try {progress=restore(localStorage);} catch {progress=restore(null);}
let page=0, trail=[];
const pad=n=>String(n).padStart(2,'0');
const duration=seconds=>`${Math.floor(Math.round(seconds)/60)}:${pad(Math.round(seconds)%60)}`;
let id, stage, line, selected, caption, speed, heard, notice, current='', recording, micPending=false, micToken=0, limit, blobUrl;
const chapter = ()=>chapters[page];
function context() {
  if(modal.open && modal.dataset.kind==='memory') return {scene:'memories',moment:'review'};
  if(stage==='home' || stage==='end')return {scene:chapter().id,moment:stage==='home'?'open':'end'};
  return {scene:id,moment:stage==='answer'?'answer':line};
}
function notify(text) {
  clearTimeout(notice);$('#toast').textContent=text;$('#toast').hidden=false;
  notice=setTimeout(()=>$('#toast').hidden=true,3200);
}
function persist() {
  try {localStorage.setItem(sceneKey,JSON.stringify(progress));}
  catch {notify('浏览器无法保存进度，本次仍可继续。');}
}
function bars(file) {
  const wave=clips[file].wave;
  return `<span class="wave" aria-hidden="true">${Array.from({length:45},(_,i)=>`<i style="height:${Math.max(wave[Math.floor(i*wave.length/45)],9)}%"></i>`).join('')}</span>`;
}
function clip(file,label,wide=false) {
  return `<button data-audio="${file}" class="clip ${wide?'wide':''}" title="${label}" aria-label="${label}"><span class="play-icon">${icon('Play',wide?21:13,true)}</span>${wide?`${bars(file)}<time>${duration(clips[file].duration)}</time>`:label}</button>`;
}
function updateAudio(){
  for(const el of document.querySelectorAll('[data-audio]')) {
    const match=el.dataset.audio===current, on=match && !voice.paused;
    if(el.classList.contains('playing')!==on){
      el.classList.toggle('playing',on);
      el.querySelector('.play-icon').innerHTML=icon(on?'Pause':'Play',el.classList.contains('wide')?21:13,true);
      el.setAttribute('aria-label',on?'暂停播放':el.title);
    }
    const meter=el.querySelectorAll('.wave i');
    meter.forEach((v,i)=>v.classList.toggle('past',match && i/meter.length<voice.currentTime/voice.duration));
  }
}
function play(file,force=false) {
  if(recording || micPending)return notify('请先结束录音。');
  take.pause();
  if(current===file && !voice.paused && !force){voice.pause();return;}
  if(current!==file || force || voice.error){
    voice.pause();current=file;
    const src=`audio/${file}.mp3`;
    if(voice.getAttribute('src')!==src || voice.error)voice.src=src;
    else voice.currentTime=0;
  }
  if(voice.ended)voice.currentTime=0;
  voice.defaultPlaybackRate=voice.playbackRate=speed;
  voice.play().catch(e=>{if(e.name!=='AbortError')notify('未能播放。请重试，或打开字幕继续。');});
}
for(const event of ['play','pause','timeupdate']) voice.addEventListener(event,updateAudio);
voice.addEventListener('ended',()=>{
  updateAudio();
  if(stage==='listen' && current===`${id}-${line}` && !heard){
    heard=true;
    if(!modal.open)showIntents();
  }
});
function endMic(){
  clearTimeout(limit);
  const r=recording;
  if(!r)return;
  recording=null;
  if(r.state!=='inactive')r.stop();
  r.stream.getTracks().forEach(t=>t.stop());
}
function clearTake(){
  micToken++;micPending=false;endMic();take.pause();
  take.removeAttribute('src');
  if(blobUrl)URL.revokeObjectURL(blobUrl);
  blobUrl=null;
}
function stop(){voice.pause();current='';clearTake();}
function micUI(){
  if(!$('#mic'))return;
  $('#mic').innerHTML=button('record',micPending?'等待授权':recording?'结束录音':blobUrl?'重新录音':'录下我的回答',recording?'Square':'Mic','chip')+
    (blobUrl?button('take',take.paused?'回听':'暂停回听',take.paused?'Play':'Pause','chip'):'');
}
async function record(){
  if(micPending)return;
  if(recording){endMic();micUI();return;}
  if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)return notify('此处无法录音，可直接开口练习。');
  stop();const token=micToken;micPending=true;micUI();
  let stream;
  try {
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(token!==micToken){stream.getTracks().forEach(t=>t.stop());return;}
    const r=new MediaRecorder(stream), chunks=[];
    r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    r.onstop=()=>{
      if(token!==micToken)return;
      endMic();
      if(chunks.length) take.src=blobUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));
      else notify('未录到声音，可以再试一次。');
      micUI();
    };
    r.start();recording=r;micPending=false;micUI();limit=setTimeout(endMic,30000);
  } catch {
    stream?.getTracks().forEach(t=>t.stop());
    if(token!==micToken)return;
    micPending=false;micUI();notify('麦克风不可用，直接开口也能继续。');
  }
}
take.onplay=take.onpause=micUI;
function openPanel(kind,title,body){
  voice.pause();take.pause();
  if(recording || micPending){if(micPending)clearTake();else endMic();micUI();}
  modal.dataset.kind=kind;
  modal.innerHTML=`<div class="bar"><h2 id="panel-title">${title}</h2>${closeButton}</div><div class="sheet">${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
modal.addEventListener('close',()=>{
  if(stage==='listen' && heard && !modal.open)showIntents();
});
modal.addEventListener('cancel',()=>voice.pause());
function dismiss(){voice.pause();modal.close();}
function tabs(action,items,active){
  return `<div class="tabs">${Object.entries(items).map(([key,text])=>`<button data-action="${action}" data-value="${key}" aria-pressed="${active===key}">${text}</button>`).join('')}</div>`;
}
function star(name){
  const saved=progress.stars.includes(name);
  return button('star',saved?'取消收藏':'收藏表达',saved?'BookmarkCheck':'Bookmark',`round icon ${saved?'saved':''}`,name);
}
function phrase(name){
  const [word,zh,tip]=encounters[name].phrase;
  return `<div class="phrase"><div class="row"><div>${clip(name+'-word0',word)} <span>${zh}</span></div>${star(name)}</div><p>${tip}</p></div>`;
}
function review(steps){
  const final=lastTarget(steps);
  return steps.map(([name,n])=>{
    const s=encounters[name];
    return `<article>${clip(name+'-listen',speaker(name))}<p lang="en">${s.audio}</p><p>${s.meaning}</p>
      ${phrase(name)}${clip(name+'-say'+n,'参考回答')}<p lang="en">${s.choices[n][1]}</p></article>`;
  }).join('')+(complete(steps)?`<article>${clip(final+'-listen',speaker(final))}<p lang="en">${endings[final][0]}</p><p>${endings[final][1]}</p></article>`:'');
}
function memories(tab='journey',focus=-1){
  const seen=progress.history.flat().map(([name])=>name), friends=new Set(seen.map(speaker));
  const done=progress.history.filter(complete).length;
  let body='';
  if(tab==='journey'){
    body=`<div class="row"><strong>上海校园</strong><small>已完成 ${done} / ${chapters.length} 幕</small></div>`;
    body+=chapters.map((ch,i)=>{
      const steps=progress.history[i];
      const text=`<span>${pad(i+1)}　${ch.name}<small>${ch.skill}</small></span>`;
      if(!steps.length)return `<button class="entry" data-action="begin" data-value="${i}">${text}${icon('Play',17)}</button>`;
      return `<details class="history" data-chapter="${i}" ${focus===i?'open':''}><summary>${text}${icon(complete(steps)?'CircleCheck':'Clock3',18)}${icon('ChevronDown',16)}</summary>
        ${review(steps)}${button('begin',complete(steps)?'再练一次':'继续对话','Play','dark',i)}</details>`;
    }).join('');
  }else if(tab==='phrases'){
    const all=[...new Set([...progress.stars,...seen])];
    body=all.map(name=>`<article>${phrase(name)}${clip(name+'-listen','听原句')}<p lang="en">${encounters[name].audio}</p></article>`).join('') || '<p>和同学说上几句话，这里就会留下你听过的表达。</p>';
  }else{
    body=Object.entries(cast).map(([name,[,intro]])=>`<article class="friend"><img alt="" src="${photo}${name}-b2-face.webp"><div><strong>${name}</strong><p>${intro}</p>
      ${friends.has(name)?clip(seen.find(n=>speaker(n)===name)+'-listen','听第一次相遇'):button('begin','去相遇','ArrowRight','forward',chapters.findIndex(ch=>speaker(ch.id)===name))}</div></article>`).join('');
  }
  openPanel('memory','我的记忆',tabs('memory',{journey:'经历',phrases:'表达',friends:'朋友'},tab)+body+`<div class="panel-actions">${button('about','关于遇见','Info')}${button('feedback','说说感受','MessageCircle')}</div>`);
  if(focus>=0)modal.querySelector('details[open]')?.scrollIntoView({block:'start'});
}
function about(){
  openPanel('about','关于遇见',`<p class="lead">让语言不再成为你与世界交流的障碍。</p>
    <p>从上海校园的一次问路开始，练习听懂英语、开口接话。下一步，我们想把你现实中没接上的那句话，写进新的故事。</p>
    <p>人物和场景为虚构，英语由 Kokoro 配音。剧情取决于你选的回应。录音只供当次回听，离开本句即清除，不分析或上传。进度和收藏只存在此浏览器。</p>
    <div class="row">${button('feedback','我想练的场景','MessageCircle','dark')}<a href="assets/lucide-LICENSE.txt" target="_blank" rel="noopener">Lucide 图标许可</a></div>`);
}
function catalog(){
  const entries=chapters.map((item,i)=>{
    const done=complete(progress.history[i]);
    const skill=initialTurn(i,progress.history)==='shortcut'?'听懂路线，说明怎么走':item.skill;
    return `<button class="entry" data-action="begin" data-value="${i}"><img src="${photo}${item.art}.webp" alt="">
      <span>${pad(i+1)}　${item.name}<small>${done?'已完成 · ':''}${skill}</small></span>${icon(done?'CircleCheck':'ChevronRight',18)}</button>`;
  }).join('');
  openPanel('catalog','上海校园',`<div id="catalog">${entries}</div><div class="panel-actions">${button('about','关于遇见','Info')}</div>`);
}
function scenery(who){
  const art=photo+chapter().art;
  return `<div class="scenery" aria-hidden="true"><picture><source media="(max-width: 700px), (max-aspect-ratio: 4/5)" srcset="${art}.webp"><img src="${art}-wide.webp" alt="" fetchpriority="high"></picture><img class="person" src="${photo}${who}-b2.webp" alt="" fetchpriority="high"></div>`;
}
function opening(){
  const ch=chapter(), next=progress.next, steps=progress.history[next];
  const resume=!complete(steps) && (next>0 || steps.length);
  return `<section class="hero ${ch.art}">${scenery(speaker(ch.id))}
    <div class="wrap"><div class="intro">
      <div class="eyebrow">${icon('MapPin',17)}上海校园 <i></i> ${ch.time}</div>
      <h1>${ch.name}</h1><p>${ch.setup}</p>
      <div class="start"><button class="primary" data-action="begin" data-value="0" data-from-start>${icon('Play',18,true)}听听他说什么</button>
        ${resume?button('resume',next?`继续第 ${next+1} 幕`:'继续对话','ArrowRight','forward'):`<span>${icon('Clock3',16)}约 2 分钟</span>`}</div>
      <button class="track" data-action="catalog" aria-label="故事目录，第 ${page+1} 幕，共 ${chapters.length} 幕">${pad(page+1)}<span>${chapters.map((_,i)=>`<i class="${page===i?'current':complete(progress.history[i])?'done':''}"></i>`).join('')}</span>${pad(chapters.length)} ${icon('ListMusic',18)}</button>
    </div></div></section>`;
}
function speak(file,english,zh){
  const who=speaker(id);
  return `<div class="who"><b>${who}</b><small>${line==='again'?'换个说法':page===1?'语音消息':chapter().place}</small></div>
    <div class="player">${clip(file,'播放或暂停',true)}${button('speed',speed+'×','','speed')}</div>
    ${caption?`<div class="subtitle"><p lang="en">${english}</p>${caption===2?`<p>${zh}</p>`:''}</div>`:''}
    <div class="aids">${button('replay','再听一遍','RotateCcw')}${stage==='listen' ? button('again',line==='again'?'听原话':'换个说法','MessagesSquare'):''}${button('caption',['字幕','看中文','收起字幕'][caption],'BookOpen')}</div>`;
}
function conversation(){
  const s=encounters[id], [text,zh]=line==='again'?s.again:[s.audio,s.meaning];
  if(stage==='answer'){
    const [choice,example,to]=s.choices[selected];
    return `<div class="answer"><div class="row"><strong>${choice}</strong>${button('back','换一种','Undo2')}</div>
      <p lang="en">${example}</p>
      <div class="speaking">${clip(id+'-say'+selected,'听示范')}<div id="mic"></div></div>
      <small>录音仅供自己回听，故事按你选的意思继续。</small>
      <div class="end-actions">${button('respond',`听 ${speaker(to)} 怎么回`,'ArrowRight','primary forward')}${button('original','再听原话','RotateCcw')}</div></div>`;
  }
  const head=speak(`${id}-${line}`,text,zh);
  if(!heard)return `${head}<div class="waiting">${button('ready','我来回应','ArrowRight','forward')}</div>`;
  return head+intentOptions();
}
function intentOptions(){
  return `<div class="intents"><p>你想怎么回应？</p>${encounters[id].choices.map(([label],i)=>button('choose',label,'ChevronRight','intent forward',i)).join('')}</div>`;
}
function showIntents(){
  const waiting=$('.waiting');
  if(!waiting)return;
  waiting.outerHTML=intentOptions();
  $('.intents').scrollIntoView({block:'nearest'});
}
function ending(){
  const [text,zh,summary]=endings[id], finished=progress.history.every(complete);
  const next=finished?button('memory','回听学过的表达','Headphones','primary','phrases'):button('begin',`下一幕 · ${chapters[progress.next].name}`,'ArrowRight','primary forward',progress.next);
  return `${speak(id+'-listen',text,zh)}<section class="ending"><h2>${summary}</h2>
    ${phrase(trail[0][0])}${finished?'<strong>上海校园 · 七幕已完成</strong>':page===0&&progress.next===1?'<p class="preview">第二天下午，Alex 发来一条语音。</p>':''}
    <div class="end-actions">${next}${button('review','回顾对话','BookOpen')}</div>
    ${button('feedback','刚才哪一句让你停了一下？','MessageCircle','invite')}</section>`;
}
function render(){
  const ch=chapter();
  document.body.dataset.stage=stage;
  if(stage==='home')main.innerHTML=opening();
  else main.innerHTML=`<section class="practice ${ch.art}">${scenery(speaker(id))}
    <div class="wrap"><div class="dialogue"><div class="where">${button('catalog',`第 ${pad(page+1)} 幕 · ${ch.name}`,'ListMusic','','campus')}<small>${ch.time}</small></div>
    ${stage==='end'?ending():conversation()}</div></div></section>`;
  micUI();updateAudio();
}
function enter(name){
  stop();id=name;stage=encounters[id]?'listen':'end';
  line='listen';selected=null;caption=0;speed=1;heard=false;
  render();window.scrollTo(0,0);
  play(id+'-listen',true);
}
function home(){
  if(modal.open)dismiss();
  stop();page=0;stage='home';speed=1;render();window.scrollTo(0,0);
}
function begin(index,fromStart=false){
  if(modal.open)dismiss();
  page=index;
  const steps=progress.history[page];
  // Playing the opening alone must not move a saved bookmark.
  trail=fromStart||complete(steps)?[]:steps.slice();
  if(!fromStart&&!complete(steps)){progress.next=page;persist();}
  enter(lastTarget(trail)||initialTurn(page,progress.history));
}
$('header').innerHTML=`<div class="wrap"><button class="brand" data-action="home" title="回到首页"><b>${icon('AudioLines',24)}</b>遇见</button><span class="purpose">在故事里练英语听说</span><nav>${button('home','返回首页','ArrowLeft','return')}${button('catalog','故事目录','ListMusic')}${button('memory','我的记忆','BookOpen')}${button('feedback','反馈','MessageCircle')}</nav></div>`;
document.addEventListener('click',e=>{
  if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();}
  const b=e.target.closest('button');if(!b)return;
  const {action,value,audio}=b.dataset;
  if(audio)return play(audio);
  switch(action){
    case 'about':about();break;
    case 'memory':memories(value||'journey');break;
    case 'review':memories('journey',page);break;
    case 'star':{
      if(progress.stars.includes(value))progress.stars=progress.stars.filter(n=>n!==value);
      else progress.stars.push(value);
      persist();
      document.querySelectorAll(`[data-action="star"][data-value="${value}"]`).forEach(el=>el.outerHTML=star(value));
      notify(progress.stars.includes(value)?'已收藏到我的记忆 · 表达':'已取消收藏');break;
    }
    case 'close':dismiss();break;
    case 'home':home();break;
    case 'catalog':catalog();break;
    case 'begin':begin(Number(value),b.hasAttribute('data-from-start'));break;
    case 'resume':begin(progress.next);break;
    case 'replay':play(id+'-'+line,true);break;
    case 'again':line=line==='listen'?'again':'listen';caption=0;render();play(id+'-'+line,true);break;
    case 'speed':speed=speed===1 ? .8 : speed===.8 ? 1.2 : 1;voice.defaultPlaybackRate=voice.playbackRate=speed;b.querySelector('span').textContent=speed+'×';b.title=b.ariaLabel=speed+'×';break;
    case 'caption':caption=(caption+1)%3;render();break;
    case 'ready':voice.pause();heard=true;showIntents();break;
    case 'choose':stop();stage='answer';selected=Number(value);render();window.scrollTo(0,0);break;
    case 'back':stop();stage='listen';render();window.scrollTo(0,0);break;
    case 'original':stop();stage='listen';line='listen';render();window.scrollTo(0,0);play(id+'-listen',true);break;
    case 'record':record();break;
    case 'take':voice.pause();if(take.paused)take.play().catch(()=>notify('无法回听，请重新录音。'));else take.pause();break;
    case 'respond':{
      trail.push([id,selected]);
      if(complete(trail)||!complete(progress.history[page])){
        progress.history[page]=trail.slice();
        progress.next=complete(trail)?nextChapter(page,progress.history):page;
      }
      persist();enter(lastTarget(trail));break;
    }
  }
});
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){voice.pause();take.pause();if(micPending)clearTake();else endMic();micUI();}
});
window.addEventListener('pageshow',micUI);
home();
