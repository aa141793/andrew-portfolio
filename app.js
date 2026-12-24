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

const graph = $('.plot canvas');
const pen = graph.getContext('2d');
const trace = $('#trace');
const curves = [x=>x*x-3, x=>3*Math.sin(x), x=>x/2+1];
let curve = curves[0];
function drawGraph(){
  const x = Number(trace.value);
  const y = curve(x);
  const scale = 36;
  const height = Math.max(5,Math.ceil(Math.abs(y)+0.5));
  const vertical = 190/height;
  pen.setTransform(1,0,0,1,420,200);
  pen.clearRect(-420,-200,840,400);
  function line(x1,y1,x2,y2,color,width){
    pen.beginPath();
    pen.moveTo(x1,y1);
    pen.lineTo(x2,y2);
    pen.strokeStyle=color;
    pen.lineWidth=width;
    pen.stroke();
  }
  for(let i=-11;i<=11;i++)line(i*scale,-200,i*scale,200,i?'#263753':'#8497bd',2);
  for(let j=-height;j<=height;j++)line(-420,j*vertical,420,j*vertical,j?'#263753':'#8497bd',1);
  for(let i=-420;i<420;i++){
    line(i,-vertical*curve(i/scale),i+1,-vertical*curve((i+1)/scale),'#85e6d1',5);
  }
  pen.fillStyle='#ffb66b';
  pen.beginPath();
  pen.arc(x*scale,-vertical*y,10,0,Math.PI*2);
  pen.fill();
  $('#point').textContent='('+x.toFixed(2)+', '+y.toFixed(2)+')';
}
Array.from($('#equations').children).forEach((button,i)=>{
  button.onclick=()=>{
    select($('#equations'),button);
    curve=curves[i];
    drawGraph();
  };
});
trace.oninput=drawGraph;
$('#equations button').click();
