import {processes, genres, tasks} from './owner-content.js?v=1221b';
const $ = selector => document.querySelector(selector);
function select(group,active){
  for(const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed',button===active);
}
function sortProcesses(button){
  const key=button.dataset.sort;
  select($('.controls'),button);
  const sorted=[...processes].sort((a,b)=>b[key]-a[key]);
  $('#processes').innerHTML=sorted.map(p=>`<div class="process"><span>${p.name}</span><div><div style="width:${100*p[key]/sorted[0][key]}%"></div></div><strong>${p[key]}${key==='cpu'?'%':' MiB'}</strong></div>`).join('');
}
for (const b of $('.controls').children) b.onclick=()=>sortProcesses(b);
sortProcesses($('.controls button'));
function options(selector,items,label,change){
  const group=$(selector);
  for(const item of items){
    const b=document.createElement('button');
    b.innerHTML=label(item);
    b.onclick=()=>{select(group,b);change(item)};
    group.append(b);
  }
  group.firstElementChild.click();
}
const total=genres.reduce((n,g)=>n+g.count,0);
let offset=0;
$('.ring strong').textContent=total;
$('.ring').style.background='conic-gradient('+genres.map(g=>{
  const start=offset; offset+=100*g.count/total;
  return g.color+' '+start+'% '+offset+'%';
}).join(',')+')';
options('#genres',genres,g=>`<i style="background:${g.color}"></i>${g.name} <strong>${g.count}</strong>`,g=>{
  $('#result').textContent=g.name+' · '+(g.count-g.missing)+' of '+g.count+' files found · '+g.missing+' missing';
});
options('#tasks',tasks,t=>t[0],([name,type,description])=>{
  $('#task').innerHTML=`<strong>${type}</strong><p>${description}</p>`;
});
