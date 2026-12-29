'use strict';
const plot={chapters,encounters,endings};
const sceneKey='tune-in:world:journey';
const target=([name,n])=>plot.encounters[name].choices[n][2];
const lastTarget=steps=>steps.length ? target(steps.at(-1)) : null;
const complete=steps=>!!plot.endings[lastTarget(steps)];
const initialTurn=(n,history)=>n===1 && lastTarget(history[0])==='rain' ? 'shortcut' : plot.chapters[n].id;
function validTrail(index,steps){
  const result=[];
  let expected=plot.chapters[index].id;
  if(!Array.isArray(steps))return result;
  for(const pair of steps){
    if(!Array.isArray(pair) || ![0,1].includes(pair[1])) break;
    const [name,n]=pair;
    if(name!==expected && !(index===1 && !result.length && name==='shortcut'))break;
    result.push([name,n]);expected=target(pair);
    if(plot.endings[expected])break;
  }
  return result;
}
function restore(storage){
  const data={history:plot.chapters.map(()=>[]),next:0,stars:[],course:null,visited:[]};
  try {
    const saved=JSON.parse(storage.getItem(sceneKey));
    if(saved){
      data.history=plot.chapters.map((_,i)=>validTrail(i,saved.history?.[i]));
      if(Number.isInteger(saved.next)&&plot.chapters[saved.next])data.next=saved.next;
      if(Array.isArray(saved.stars))data.stars=saved.stars.filter(n=>Object.hasOwn(plot.encounters,n));
      if(Array.isArray(saved.visited))data.visited=saved.visited.filter(n=>typeof n==='string');
      if(typeof saved.course==='string')data.course=saved.course;
    }else{
      const old=JSON.parse(storage.getItem('tune-in:world:shanghai-01'));
      if(Array.isArray(old)){
        data.history[0]=validTrail(0,old);
        if(complete(data.history[0]))data.history[1]=validTrail(1,old.slice(2));
        data.next=data.history.filter(complete).length;
      }
    }
  } catch { /* Learning without persistence remains available. */ }
  return data;
}
function nextChapter(index,history){
  for(let i=1;i<=plot.chapters.length;i++){
    const n=(index+i)%plot.chapters.length;
    if(!complete(history[n]))return n;
  }
  return (index+1)%plot.chapters.length;
}
if(typeof module!=='undefined')module.exports={restore,validTrail,complete,nextChapter,initialTurn};
