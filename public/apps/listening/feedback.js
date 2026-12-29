'use strict';
const draft = new Map();
const submitPath=document.querySelector('meta[name=feedback]')?.content;
const copyOnly=location.protocol==='file:' || !submitPath;
const feedbackId=()=>window.crypto?.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
function feedback() {
  const {scene, moment}=context();
  const ref=scene+':'+moment;
  const state=draft.get(ref) || {tag:'',note:'',id:copyOnly?null:feedbackId(),pending:false};
  draft.set(ref,state);
  openPanel('feedback','说说刚才的体验',`<form id="form">
    <div class="where-tag">${touchpoints[scene]} · ${moments[moment]}</div>
    <div class="tags" role="group" aria-label="反馈类型">${feedbackTags.map(label=>`<button type="button" aria-pressed="${label===state.tag}">${label}</button>`).join('')}</div>
    <label for="note">刚才发生了什么？</label>
    <textarea id="note" maxlength="500" rows="4" placeholder="比如：我想告诉他我赶时间，但不知道怎么开口。"></textarea>
    <small>${copyOnly?'复制后用微信发给邀请你的人。这里不会自动发送。':`匿名提交标签、文字、对话位置和版本，记录收件时间。${submitPath==='/api/listening/feedback'?'反馈在云端暂存，作者同步到本机后移除云端正文。':''}录音不上传。`}请勿填写个人信息。</small>
    <div class="panel-actions"><button type="button" id="copy" class="${copyOnly?'dark':''}" ${copyOnly?'':'hidden'}>${icon('Copy',16)}复制反馈</button>
    ${copyOnly?'':`<button type="submit" class="dark">${icon('Send',16)}提交反馈</button>`}</div>
    <div role="status" id="result"></div></form>`);
  const form=$('#form'), note=$('#note'), result=$('#result');
  note.value=state.note;
  function sync(){
    note.disabled=state.pending;
    for(const el of form.querySelectorAll('button'))el.disabled=state.pending;
    if(state.pending)result.textContent='正在提交…';
  }
  function edited(){
    if(!copyOnly)state.id=feedbackId();result.textContent='';
    form.querySelector('.manual')?.remove();
  }
  note.oninput=()=>{state.note=note.value;edited();};
  const tags=form.querySelectorAll('.tags button');
  for(const tag of tags)tag.onclick=()=>{
    state.tag=state.tag===tag.textContent?'':tag.textContent;
    for(const b of tags)b.setAttribute('aria-pressed',b.textContent===state.tag);
    edited();
  };
  function valid(){
    if(state.tag || state.note.trim())return true;
    result.textContent='选一个标签，或写一句话就好。';return false;
  }
  $('#copy').onclick=async()=>{
    if(!valid())return;
    const text=[`遇见 · ${release}`,`${touchpoints[scene]} · ${moments[moment]}`,state.tag,state.note.trim()].filter(Boolean).join('\n');
    try {await navigator.clipboard.writeText(text);result.textContent='已复制，可粘贴给邀请你的人。';}
    catch {
      const field=form.querySelector('.manual')||document.createElement('textarea');
      field.className='manual';field.value=text;field.readOnly=true;form.append(field);field.select();
      result.textContent='请手动复制已选中的文字。';
    }
  };
  form.onsubmit=async e=>{
    e.preventDefault();if(copyOnly || state.pending || !valid())return;
    state.pending=true;sync();
    const request=new AbortController(), timer=setTimeout(()=>request.abort(),8000);
    try {
      const response=await fetch(submitPath,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({version:release,scene,moment,id:state.id,tag:state.tag,note:state.note.trim()}),signal:request.signal});
      if(!response.ok || (await response.json()).id!==state.id)throw Error();
      draft.delete(ref);
      if(modal.open && modal.dataset.kind==='feedback' && modal.querySelector('form')?.dataset.ref===ref)modal.close();
      notify('反馈已收到，谢谢你。');
    } catch {
      state.pending=false;
      if(modal.open && modal.dataset.kind==='feedback' && modal.querySelector('form')?.dataset.ref===ref){
        if(form.isConnected) sync();else feedback();
        $('#copy').hidden=false;
        $('#result').textContent='暂未确认收到。你可以重试，或复制后用微信发给邀请你的人。';
      } else notify('反馈未确认，回到原步骤可以重试。');
    } finally {clearTimeout(timer);}
  };
  form.dataset.ref=ref;sync();
}
document.addEventListener('click',event=>{
  if(event.target.closest('[data-action=feedback]'))feedback();
});
