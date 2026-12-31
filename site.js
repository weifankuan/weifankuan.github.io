(()=>{
 const join=document.querySelector('.links a[href^="contact.html"]');
 if(!join||document.querySelector('.links a[href^="conferences.html"]'))return;
 const link=document.createElement('a');
 link.href='conferences.html';link.dataset.zh='研討會';link.textContent='Conferences';
 join.before(link);
 const nav=join.closest('nav');nav.style.flexWrap='wrap';join.parentElement.style.flexWrap='wrap';
})();
const $=id=>document.getElementById(id);
const items=[...document.querySelectorAll('[data-zh]')];
items.forEach(e=>e.dataset.en=e.textContent);
const params=new URLSearchParams(location.search);
let zh=params.get('lang')==='zh';
try{if(!params.has('lang'))zh=localStorage.getItem('seslLang')==='zh'}catch{}
const T=(a,b)=>zh?b:a;
let mode=0;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function entry(p,short=false){
 let patent=!!p.number;
 let url=patent?'https://patents.google.com/patent/'+p.number+'/en':p.doi?'https://doi.org/'+p.doi:'https://scholar.google.com/scholar?q='+encodeURIComponent('"'+p.title+'"');
 let label=patent?p.number:p.doi?'DOI '+p.doi:T('Search by title','依篇名搜尋');
 let meta=patent?T('US Patent','美國專利')+' · '+p.number:p.journal+' · '+p.volume;
 let by=esc(p.authors).replace(/Wei-Fan Kuan|W\.-F\. Kuan/g,'<strong>$&</strong>');
 for(const n of records.students)by=by.replace(n,'<u>'+n+'</u>');
 return '<article class="entry"><p class="meta">'+esc(meta)+' · '+p.year+'</p><h3><a href="'+url+'">'+esc(p.title)+' ↗</a></h3>'+(short?'':'<p class="by">'+by+'</p><a class="ref" href="'+url+'">'+esc(label)+' ↗</a>')+'</article>';
}
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/[\s.,–‐-]/g,'');
function render(){
 if($('highlights'))$('highlights').innerHTML=records.papers.filter(p=>p.featured).map(p=>entry(p,true)).join('');
 if(!$('results'))return;
 let list=mode===2?records.patents:records.papers.filter(p=>!mode||p.featured);
 const years=a=>[...new Set(a.map(p=>p.year))].sort((a,b)=>b-a);
 const y=$('year').value;
 $('year').innerHTML='<option value="">'+T('All years','全部年份')+'</option>'+years(list).map(v=>'<option value="'+v+'" '+(v==y?'selected':'')+'>'+v+'</option>').join('');
 $('legend').hidden=$('subject').hidden=mode===2;
 const q=norm($('q').value),topic=$('topic').value;
 list=list.filter(p=>(!y||y==p.year)&&(mode===2||!topic||p.topics.includes(topic))&&norm([p.title,p.authors,p.journal,p.number,p.year,p.doi,p.volume].join(' ')).includes(q));
 $('total').textContent=list.length+T(list.length===1?' result':' results',' 筆結果');
 $('results').innerHTML=years(list).map(v=>'<div class="pubs"><h2>'+v+'</h2><div>'+list.filter(p=>p.year===v).map(p=>entry(p)).join('')+'</div></div>').join('')||T('No matches. Try resetting the filters.','查無資料，請調整搜尋條件或重設。');
}
if($('results')){
 const reset=()=>{$('q').value=$('year').value=$('topic').value='';render()};
 const buttons=[...document.querySelectorAll('#modes button')];
 buttons.forEach((b,i)=>b.onclick=()=>{mode=i;buttons.forEach((n,k)=>n.setAttribute('aria-pressed',String(k===i)));reset()});
 $('clear').onclick=reset;
 $('q').oninput=$('topic').onchange=$('year').onchange=render;
 $('topic').value=params.get('topic')||'';
}
function translate(){
 document.documentElement.lang=T('en','zh-Hant');
 items.forEach(e=>e.textContent=e.dataset[T('en','zh')]);
 $('lang').textContent=T('中文','EN');
 document.querySelectorAll('a[href*=".html"]').forEach(a=>{let u=new URL(a.href);u.searchParams.set('lang',T('en','zh'));a.href=u.href});
 render();
}
$('lang').onclick=()=>{zh=!zh;try{localStorage.setItem('seslLang',T('en','zh'))}catch{}translate()};
translate();

if($('findNews')){
 const cards=[...document.querySelectorAll('.story')], dlg=$('storyDetail');
 for(const c of cards){
  const btn=c.querySelector('button'),tpl=c.querySelector('template');
  c.search=norm(btn.textContent+tpl.content.textContent);
  btn.onclick=()=>{
   const title=document.createElement('h2');
   title.id='newsTitle';title.textContent=btn.querySelector('span').textContent;
   $('storyText').replaceChildren(btn.querySelector('time').cloneNode(true),title,tpl.content.cloneNode(true));
   dlg.showModal();dlg.scrollTop=0;
  };
 }
 dlg.onclose=()=>$('storyText').replaceChildren();
 function filterNews(){
  let n=0;
  for(const c of cards){
   c.hidden=!(c.querySelector('time').dateTime.startsWith($('newsYear').value)&&c.search.includes(norm($('findNews').value)));
   if(!c.hidden)n++;
  }
  $('found').textContent=n?T(n+(n===1?' update':' updates'),'共 '+n+' 則消息'):T('No matches. Try resetting the filters.','查無資料，請重設搜尋條件。');
 }
 $('findNews').oninput=$('newsYear').onchange=filterNews;
 $('resetNews').onclick=()=>{$('findNews').value=$('newsYear').value='';filterNews()};
 $('lang').addEventListener('click',filterNews);
 filterNews();
}

if($('alumni')){
 const filters=[...document.querySelectorAll('#alumni .switches button')];
 const groups=[...document.querySelectorAll('#alumni .cohort')];
 filters.forEach((button,n)=>button.onclick=()=>{
  filters.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
  groups.forEach((g,i)=>g.hidden=n!==0&&i!==n-1);
 });
}
