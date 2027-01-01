/* Best Before: see which packages in a project have gone off. Made by Cagri Yildirim. MIT License. */
const $=id=>document.getElementById(id);
const h=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const k in attrs)k.startsWith('on')?e[k]=attrs[k]:e.setAttribute(k,attrs[k]);e.append(...kids);return e};

/* ---------- versions ---------- */
const parse=v=>{const m=/^v?(\d+)\.(\d+)\.(\d+)(?:-([\w.-]+))?/.exec(v||'');return m&&{n:[+m[1],+m[2],+m[3]],pre:m[4]||''}};
function cmp(a,b){a=parse(a);b=parse(b);if(!a||!b)return 0;for(let i=0;i<3;i++)if(a.n[i]!==b.n[i])return a.n[i]-b.n[i];
  if(a.pre===b.pre)return 0;if(!a.pre)return 1;if(!b.pre)return-1;return a.pre.localeCompare(b.pre,'en',{numeric:true})}
function token(t){
  const m=/^(>=|<=|>|<|=|~>?|\^)?v?(\d+|[xX*])?(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(-[\w.-]+)?(?:\+\S*)?$/.exec(t);if(!m)return null;
  const num=x=>x===undefined||/[xX*]/.test(x)?null:+x,[M,N,P]=[num(m[2]),num(m[3]),num(m[4])],op=m[1]||'',pre=m[5]||'',lo=`${M||0}.${N||0}.${P||0}${pre}`;
  if(M===null)return()=>true;
  const part=N===null||P===null,next=N===null?`${M+1}.0.0`:`${M}.${N+1}.0`,below=hi=>v=>cmp(v,lo)>=0&&cmp(v,hi)<0;
  if(op==='^')return below(M>0||N===null?`${M+1}.0.0`:N>0||P===null?`0.${N+1}.0`:`0.0.${P+1}`);
  if(op[0]==='~')return below(next);
  if(op==='>=')return v=>cmp(v,lo)>=0;
  if(op==='>')return part?v=>cmp(v,next)>=0:v=>cmp(v,lo)>0;
  if(op==='<')return v=>cmp(v,lo)<0;
  if(op==='<=')return part?v=>cmp(v,next)<0:v=>cmp(v,lo)<=0;
  return part?below(next):v=>cmp(v,lo)===0;
}
/* The newest version that fits the range, which is what a fresh install would fetch. */
function newest(range,versions){
  const sets=range.split('||').map(s=>{s=s.trim();const hy=/^(\S+)\s+-\s+(\S+)$/.exec(s);if(hy)s=`>=${hy[1]} <=${hy[2]}`;return s.replace(/(>=|<=|>|<|=|~>?|\^)\s+/g,'$1').split(/\s+/).map(token)});
  if(sets.some(s=>s.includes(null)))return null;
  const pre=/\d-[a-z\d]/i.test(range);let best=null;
  for(const v of versions){const p=parse(v);if(!p||(p.pre&&!pre))continue;if(sets.some(s=>s.every(f=>f(v)))&&(!best||cmp(v,best)>0))best=v}
  return best;
}
/* How many breaking steps behind: majors, or minors while a package is still at 0.x */
function behind(v,latest){const a=parse(v),b=parse(latest);if(!a||!b||cmp(latest,v)<=0)return 0;return a.n[0]!==b.n[0]?b.n[0]-a.n[0]:a.n[0]===0?b.n[1]-a.n[1]:0}

/* ---------- lookups ---------- */
const getJSON=async(url,opt)=>{const r=await fetch(url,opt);if(!r.ok)throw Object.assign(new Error(r.status),{status:r.status});return r.json()};
async function pool(list,size,fn){let i=0;await Promise.all(Array.from({length:Math.min(size,list.length)},async()=>{while(i<list.length)await fn(list[i++])}))}
function locked(text,name,range){
  if(!text)return null;
  if(text.trim()[0]==='{'){try{const l=JSON.parse(text);return l.packages?.['node_modules/'+name]?.version||l.dependencies?.[name]?.version||null}catch{return null}}
  for(const block of text.split(/\n(?=\S)/)){const head=block.split('\n')[0].replace(/"/g,'').replace(/:$/,'').split(/,\s*/);if(head.some(x=>x===`${name}@${range}`||x===`${name}@npm:${range}`))return(/\n\s+version:?\s+"?([^"\s]+)/.exec(block)||[])[1]||null}
  return null;
}
async function inspect(pkg,lock,progress){
  const items=[...Object.entries(pkg.dependencies||{}).map(([n,r])=>[n,r,false]),...Object.entries(pkg.devDependencies||{}).filter(([n])=>!pkg.dependencies?.[n]).map(([n,r])=>[n,r,true])].slice(0,150)
    .map(([name,range,dev])=>{const a=/^npm:(@?[^@]+)@(.+)$/.exec(range);return{name,real:a?a[1]:name,range:a?a[2]:String(range),dev,vulns:[]}});
  let done=0;
  await pool(items,8,async it=>{
    try{
      if(/^(git|https?|file|link|workspace|catalog|portal|patch)[:+]|^[\w-]+\/[\w.-]+/.test(it.range))throw 0;
      const d=await getJSON('https://registry.npmjs.org/'+it.real.replace('/','%2F'),{headers:{Accept:'application/vnd.npm.install-v1+json'}}),all=Object.keys(d.versions);
      it.latest=d['dist-tags'].latest;const l=locked(lock,it.name,it.range);it.exact=!!l;
      it.version=l||d['dist-tags'][it.range]||newest(it.range||'*',all);if(!it.version)throw 0;
      it.gone=d.versions[it.latest]?.deprecated||'';it.behind=behind(it.version,it.latest);
    }catch{it.version=null}
    progress(++done,items.length)});
  const known=items.filter(i=>i.version),osv='https://api.osv.dev/v1/';
  if(known.length){
    const r=await getJSON(osv+'querybatch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({queries:known.map(i=>({package:{name:i.real,ecosystem:'npm'},version:i.version}))})});
    const jobs=known.flatMap((it,k)=>(r.results[k].vulns||[]).map(v=>[it,v.id]));
    await pool(jobs,8,async([it,id])=>{const v=await getJSON(osv+'vulns/'+encodeURIComponent(id));if(v.withdrawn)return;
      const fixes=(v.affected||[]).filter(a=>a.package?.name===it.real).flatMap(a=>(a.ranges||[]).flatMap(x=>x.events||[])).map(e=>e.fixed).filter(f=>f&&cmp(f,it.version)>0).sort(cmp);
      it.vulns.push({id,title:v.summary||(v.details||id).split('\n')[0].slice(0,140),level:/^MAL-/.test(id)?'CRITICAL':v.database_specific?.severity||'',fix:fixes[0]||''})});
  }
  const rank={CRITICAL:0,HIGH:1,MODERATE:2,LOW:3};
  for(const it of items){it.vulns.sort((a,b)=>(rank[a.level]??4)-(rank[b.level]??4));it.state=!it.version?'unknown':it.vulns.length?'bad':it.gone?'dead':it.behind>0?'stale':'ok';
    if(it.vulns.length)it.fix=it.vulns.every(v=>v.fix)?it.vulns.map(v=>v.fix).sort(cmp).pop():''}
  return items;
}

/* ---------- food ---------- */
const FOOD=['jam','bottle','tomato','tin','cheese','honey','carton','lemon','tub'],EMPTY=['jar_empty','tin_empty','bottle_empty'];
/* Each shelf starts at another food, so neighbours never look the same. */
function food(it,i){const list=it.state==='dead'?EMPTY:FOOD,start={bad:0,dead:0,stale:3,ok:1,unknown:3}[it.state],name=list[(start+i)%list.length];
  return h('img',{src:`food/${it.state==='unknown'?'tin_empty':name}${it.state==='bad'?'_bad':''}.webp`,alt:'',width:129,height:154})}
const short=it=>it.state==='bad'?`${it.vulns.length} issue${it.vulns.length>1?'s':''}`:it.state==='dead'?'Deprecated':it.state==='stale'?`${it.behind} version${it.behind>1?'s':''} behind`:it.state==='ok'?it.version:'Not checked';

/* ---------- page ---------- */
const STATES={bad:['Gone off','Has known vulnerabilities'],dead:['Discontinued','The maker says to stop using it'],stale:['Past its date','A newer major version is out'],ok:['Fresh','No known problems'],unknown:['No label','Not on npm, or the lookup failed']};
const LEVELS={CRITICAL:'Critical',HIGH:'High',MODERATE:'Medium',LOW:'Low'};
let current={title:'',items:[]},ticket=0;
function show(title,items,info){
  current={title,items,info};$('status').textContent=title;
  $('shelves').replaceChildren(...Object.entries(STATES).flatMap(([k,[name,why]])=>{const list=items.filter(i=>i.state===k);if(!list.length)return[];
    return[h('section',{class:'shelf'},h('h2',{},`${list.length} ${name.toLowerCase()}`,h('span',{},why)),h('div',{class:'row'},...list.map((it,i)=>{const b=h('button',{class:'item '+it.state,'aria-pressed':'false','aria-label':`${it.name}, ${name}`,onclick:()=>{const on=b.getAttribute('aria-pressed')==='true';press();if(on)return summary();b.setAttribute('aria-pressed','true');detail(it)}},food(it,i),h('span',{class:'tag'},h('b',{},it.name),h('small',{},short(it))));return b})))]}));
  summary();
}
const press=()=>document.querySelectorAll('.item[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
const reveal=()=>{if(innerWidth<=900)$('door').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
const target=it=>it.fix||(it.state==='stale'?it.latest:'');
const command=it=>`npm install ${it.dev?'-D ':''}${it.name===it.real?it.name:`${it.name}@npm:${it.real}`}@${target(it)}`;
function summary(){
  const c=k=>current.items.filter(i=>i.state===k).length,list=current.items.filter(i=>i.state==='bad'&&i.fix),n=current.items.length;
  const copy=h('button',{class:'main',onclick:async()=>{try{await navigator.clipboard.writeText(list.map(command).join('\n'));copy.textContent='Copied'}catch{copy.textContent='Your browser blocked copying'}}},'Copy the shopping list');
  $('note').replaceChildren(h('h2',{},'Fridge facts'),facts(['Total',n+(n===1?' package':' packages'),'big'],...Object.entries(STATES).filter(([k])=>c(k)).map(([k,[name]])=>[name,String(c(k))])),
    h('p',{},'Click an item to see what is wrong with it.'),current.info?h('p',{},current.info):'',list.length?h('p',{},`The shopping list has the commands that move ${list.length===1?'1 package':list.length+' packages'} to a fixed version.`):'',list.length?copy:'');
}
const facts=(...rows)=>h('dl',{class:'facts'},...rows.filter(Boolean).map(([a,b,c])=>h('div',c?{class:c}:{},h('dt',{},a),h('dd',{},b))));
function detail(it){
  const[name]=STATES[it.state],kids=[h('h2',{},it.name)];
  if(!it.version)kids.push(facts(['Condition',name,'big'],['Asked for',it.range]),h('p',{},'This package is not on npm, or it comes from somewhere else.'));
  else{
    kids.push(facts(['Condition',name,'big'],['In the fridge',it.version],['Latest',it.latest],['Known issues',String(it.vulns.length)],it.dev&&['Used for','Development only']));
    if(it.gone)kids.push(h('p',{},h('b',{},'Note from the maker: '),it.gone));
    if(target(it))kids.push(h('p',{},it.state==='bad'?'To fix the known issues:':'To update:',h('code',{},command(it))),parse(target(it)).n[0]!==parse(it.version).n[0]?h('p',{},'This is a new major version, so your code may need changes.'):'');
    else if(it.state==='bad')kids.push(h('p',{},'At least one issue has no fixed version. You may need another package.'));
    if(it.vulns.length)kids.push(h('ul',{},...it.vulns.map(v=>h('li',{},h('b',{},LEVELS[v.level]||'Unrated'),h('a',{href:'https://osv.dev/vulnerability/'+encodeURIComponent(v.id),target:'_blank',rel:'noopener'},v.title)))));
  }
  $('note').replaceChildren(...kids);$('note').scrollTop=0;reveal();
}
function problem(title,text){ticket++;current={title,items:[]};$('shelves').replaceChildren();$('status').textContent=title;$('note').replaceChildren(h('h2',{},title),h('p',{},text));reveal()}
async function open(pkg,lock,title){
  const mine=++ticket,count=Object.keys({...pkg?.dependencies,...pkg?.devDependencies}).length;if(!pkg||typeof pkg!=='object'||!count)return problem('The fridge is empty','This file lists no packages. Try another project.');
  $('shelves').replaceChildren();$('note').replaceChildren(h('h2',{},'Reading the labels'));$('status').textContent='Opening the fridge…';
  try{const items=await inspect(pkg,lock,(a,b)=>{if(mine===ticket)$('status').textContent=`Checked ${a} of ${b} packages`});if(mine!==ticket)return;
    show(title,items,(items.some(i=>i.exact)?'Versions come from the project’s lock file.':'No lock file found, so these are the versions a fresh install would get today.')+(count>150?` It is a big fridge: only the first 150 of ${count} packages were checked.`:''))}
  catch{if(mine===ticket)problem('Lookup failed','The vulnerability database did not answer. Check your connection and try again.')}
}
async function openRepo(text){
  const m=/^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/.exec(text.trim());if(!m)return problem('Address not complete','Write the project as owner/name, for example expressjs/express.');
  const base=`https://raw.githubusercontent.com/${m[1]}/${m[2]}/HEAD/`,get=async f=>{const r=await fetch(base+f);return r.ok?r.text():null};$('repo').value=`${m[1]}/${m[2]}`;if(location.protocol!=='file:')history.replaceState(null,'',`?repo=${m[1]}/${m[2]}`);$('status').textContent='Looking for the project…';
  try{const[p,npm,yarn]=await Promise.all([get('package.json'),get('package-lock.json'),get('yarn.lock')]);if(!p)return problem('No fridge here','There is no package.json in the main folder of this project, or the project is not public.');
    await open(JSON.parse(p),npm||yarn,`${m[1]}/${m[2]}`)}catch{problem('Could not open the project','The file could not be read. Check the address and your connection.')}
}
const sample=()=>{ticket++;if(location.search)history.replaceState(null,'',location.pathname);show('Example: an old shop website',SAMPLE.items,`The project is made up, the packages and their issues are real. Checked on ${SAMPLE.date}.`)};
$('form').onsubmit=e=>{e.preventDefault();openRepo($('repo').value)};$('sample').onclick=sample;$('pick').onclick=()=>$('file').click();
$('file').onchange=async e=>{const fs=[...e.target.files];e.target.value='';const p=fs.find(f=>/\.json$/.test(f.name)&&!/lock/.test(f.name)),l=fs.find(f=>/lock/.test(f.name));if(!p)return problem('package.json needed','A lock file is not enough on its own. Choose both files together.');try{await open(JSON.parse(await p.text()),l?await l.text():null,p.name)}catch{problem('Could not read the file','This is not a valid package.json.')}};
const asked=new URLSearchParams(location.search).get('repo');if(asked)openRepo(asked);else sample();
