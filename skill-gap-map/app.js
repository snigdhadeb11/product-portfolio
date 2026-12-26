const $=id=>document.getElementById(id)
const icons={help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.1',sample:'M10 4Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-9M19 2v6m-3-3h6',doc:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',job:'M3 7h18v14H3zM9 7V3h6v4M3 12q9 4 18 0m-9 0v4',paste:'M8 5H5v16h14V5h-3M8 3h8v4H8zM9 12h6m-6 4h4',upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',scan:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M6 12h12',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2'}
document.querySelectorAll('i').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i.dataset.icon]+'"/></svg>')
const cv=$('cv'),jd=$('jd'),err=$('error'),file=$('file')
let rows=[],last='',backup=null
function counts(){
 for(const field of [cv,jd]){
 const n=(field.value.match(/\S+/g)||[]).length
 $(field.id+'Count').textContent=n+(n===1?' word':' words')
 }
 err.textContent=''
}
cv.oninput=jd.oninput=counts
$('how').onclick=()=>$('help').showModal()
$('sample').onclick=()=>{
 if(backup){[cv.value,jd.value,$('filename').textContent]=backup;backup=null}
 else{
 backup=[cv.value,jd.value,$('filename').textContent]
 cv.value='Junior software developer\nBuilt a React dashboard with JavaScript and Node.js.\nDesigned REST APIs and wrote SQL queries in PostgreSQL. Used Git for code reviews.'
 jd.value='Full Stack Developer\nRequired skills: React, TypeScript, Node.js, REST APIs, SQL and Git.\nPackage services with Docker.\nNice to have: AWS and CI/CD.'
 $('filename').textContent='Example résumé'
 }
 $('sample').lastChild.textContent=backup?'Restore inputs':'Try an example';counts()
}
$('paste').onclick=async()=>{try{const s=await navigator.clipboard.readText();if(!s)throw Error();jd.setRangeText(s);counts()}catch{err.textContent='Use Ctrl+V, ⌘V or long press to paste the job description.'}jd.focus()}
$('upload').onclick=()=>file.click()
file.onchange=()=>{readFile(file.files[0]);file.value=''}
cv.ondragover=e=>e.preventDefault()
cv.ondrop=e=>{if(e.dataTransfer.files.length){e.preventDefault();readFile(e.dataTransfer.files[0])}}
async function docx(buf){
 const v=new DataView(buf),u=i=>v.getUint16(i,true),d=i=>v.getUint32(i,true)
 let i=buf.byteLength-22
 while(i>=0&&d(i)!==0x06054b50)i--
 if(i<0)throw Error()
 for(let j=d(i+16);d(j)===0x02014b50;j+=46+u(j+28)+u(j+30)+u(j+32)){
 if(new TextDecoder().decode(buf.slice(j+46,j+46+u(j+28)))!=='word/document.xml')continue
 const local=d(j+42),start=local+30+u(local+26)+u(local+28)
 if(d(j+24)>20000000)throw Error()
 let stream=new Blob([buf.slice(start,start+d(j+20))]).stream()
 if(u(j+10)===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
 const reader=stream.getReader(),parts=[]
 let size=0
 while(true){const {value,done}=await reader.read();if(done)break;if((size+=value.length)>20000000){await reader.cancel();throw Error()}parts.push(value)}
 const xml=new DOMParser().parseFromString(await new Blob(parts).text(),'application/xml')
 return Array.from(xml.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n')
 }
 throw Error()
}
async function pdf(buf){
 const lib=await import('./pdf.min.mjs')
 lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const task=lib.getDocument({data:buf,isEvalSupported:false})
 try{
 const doc=await task.promise
 if(doc.numPages>50)throw Error()
 let s=''
 for(let i=1;i<=doc.numPages;i++){
 const page=await doc.getPage(i)
 const content=await page.getTextContent()
 s+=content.items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join('')+'\n'
 }
 return s
 }finally{await task.destroy()}
}
async function readFile(f){
 if(!f||$('run').disabled)return
 if(f.size>10485760||!/[.](pdf|docx|txt)$/i.test(f.name)){err.textContent='Choose a PDF, DOCX or TXT file up to 10 MB.';return}
 $('run').disabled=$('upload').disabled=$('sample').disabled=cv.readOnly=true
 err.textContent='Reading résumé…'
 try{
 const s=await (/\.txt$/i.test(f.name)?f.text():f.arrayBuffer().then(/\.pdf$/i.test(f.name)?pdf:docx))
 if(!s.trim())throw Error()
 cv.value=s.trim();$('filename').textContent=f.name;counts()
 }catch{err.textContent='Couldn’t read this file. Try an unlocked text PDF (up to 50 pages), DOCX or paste the text.'}
 finally{$('run').disabled=$('upload').disabled=$('sample').disabled=cv.readOnly=false}
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const status=r=>r.evidence?'Mentioned':r.known?'Add evidence':'Missing'
function show(result){
 $('edit').hidden=result;$('results').hidden=!result;window.scrollTo(0,0)
}
$('back').onclick=()=>show(false)
$('reset').onclick=()=>{if(confirm('Clear both documents and your review?')){cv.value=jd.value='';location.reload()}}
$('run').onclick=()=>{
 if(!cv.value.trim()||!jd.value.trim()){err.textContent='Enter both your résumé and the job description first.';(!cv.value.trim()?cv:jd).focus();return}
 const key=JSON.stringify([cv.value,jd.value])
 if(key!==last&&last&&JSON.parse(last)[1]===jd.value){
 refreshEvidence()
 show(true);render();return
 }
 if(key!==last){fresh();rows=analyze(cv.value,jd.value);if(backup)$('role').value='Full Stack Developer'}
 last=key;show(true);render()
}
let report=''
function render(){
 document.getElementById("exportCv").hidden=!cv.value.trim()
 if(active)$('notice').textContent='Use Update saved role to keep your latest changes in this browser.'
 rows.sort((a,b)=>Boolean(a.evidence)-Boolean(b.evidence)||a.optional-b.optional)
 const matches=rows.filter(r=>r.evidence).length,n=rows.length
 const score=n?Math.round(matches/n*100)+'% coverage':'No skills identified'
 const detail=n?matches+' of '+n+' skills mentioned · '+rows.filter(r=>!r.evidence&&!r.optional).length+' core gaps · '+rows.filter(r=>!r.evidence&&r.optional).length+' preferred gaps':'Add a skill below or check the wording in the job description.'
 $('summary').innerHTML='<b>'+score+'</b><p>'+detail+'</p><progress aria-label="Résumé coverage" value="'+matches+'" max="'+(n||1)+'"></progress><p>Based on wording only. Review each match before deciding what to learn.</p>'
 $('filters').innerHTML=['All','Missing','Add evidence','Mentioned'].map(f=>'<button aria-pressed="'+(filter===f)+'">'+f+' ('+rows.filter(r=>f==='All'||status(r)===f).length+')</button>').join('')
 $('list').innerHTML=rows.map((r,i)=>filter!=='All'&&filter!==status(r)?'':'<details><summary><span class="'+(r.evidence?'matched':'')+'">'+status(r)+' · '+(r.optional?'Preferred':'Core')+'</span>'+esc(r.name)+'</summary><p><b>Job</b> · '+esc(r.job)+'</p><p><b>Résumé</b> · '+esc(r.evidence||'No mention found')+'</p><button data-i="'+i+'" data-act="optional">Make '+(r.optional?'core':'preferred')+'</button><button data-i="'+i+'" data-act="toggle">'+(r.evidence?'Mark as missing':r.known?'Move to learning plan':'I know this')+'</button><button data-i="'+i+'" data-act="remove">Remove</button></details>').join('')
 if(!$('list').innerHTML)$('list').textContent='No skills in this view.'
 const plan=drawPlan()
 report=['Skill Gap Map',$('role').value,score,detail,'Keyword coverage only',...rows.map(r=>[r.name,r.optional?'Preferred':'Core',status(r)].join(' · ')),...plan].join('\n')
 $('save').disabled=!n
}
$('list').onclick=e=>{
 const {i,act}=e.target.dataset;if(!act)return
 const r=rows[i]
 if(act==='remove')rows.splice(i,1)
 else if(act==='optional')r.optional=!r.optional
 else if(r.evidence){r.evidence='';r.done=false}
 else {r.known=!r.known;r.done=false}
 render()
}
$('add').onsubmit=e=>{
 e.preventDefault();const input=e.target.elements[0],name=input.value.trim()
 if(!name)return
 const names=catalog.find(a=>a.some(x=>x.toLowerCase()===name.toLowerCase()))||[name]
 if(rows.some(r=>r.name.toLowerCase()===names[0].toLowerCase())){input.setCustomValidity('This skill is already listed.');input.reportValidity();input.setCustomValidity('');return}
 const test=skillTest(names)
 rows.push({name:names[0],job:jd.value.split('\n').find(t=>test(clean(t)))||'Added manually',evidence:cv.value.split('\n').find(t=>test(clean(t)))||'',optional:false,known:false})
 input.value='';filter='All';render()
}
$('save').onclick=()=>{render();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'text/plain'}));a.download='skill-gap-map.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

const storageKey='skill-gap-map.roles.v1'
let roles=[],active='',filter='All',chosen,from,writing
function loadRoles(){
 try{roles=JSON.parse(localStorage.getItem(storageKey)||'[]')}
 catch{roles=[]}
 $('library').textContent='Saved roles'+(roles.length?' ('+roles.length+')':'')
}
loadRoles()
function persist(next){
 try{localStorage.setItem(storageKey,JSON.stringify(next));loadRoles();return true}
 catch{alert('Browser storage unavailable. Download your report to keep a copy.');return false}
}
function fresh(){
 active='';filter='All';$('delta').textContent='';$('role').value=''
 $('notice').textContent='Save only the role name, skills and progress in this browser.'
}
function drawPlan(){
 $('pin').disabled=!rows.length
 $('pin').textContent=active?'Update saved role':'Save role'
 const tasks=rows.filter(r=>!r.evidence),done=tasks.filter(r=>r.done).length
 $('plan').hidden=!rows.length
 const list=tasks.map(r=>{
 const i=rows.indexOf(r)
 return '<div class="task"><input type="checkbox" aria-label="Complete '+esc(r.name).replaceAll('"','&quot;')+'" data-task="'+i+'" '+(r.done?'checked':'')+'><div><b>'+esc(r.name)+'</b> <span class="tag">'+(r.known?'Résumé edit':r.optional?'Preferred':'Core')+'</span><div>'+esc(taskFor(r))+'</div></div><button data-write="'+i+'">'+(r.known?'Write bullet':'I know this')+'</button></div>'
 })
 $('plan').innerHTML='<div class="bar"><h2>Action plan</h2><span class="note">'+done+' of '+tasks.length+' done</span></div>'+(tasks.length?'<progress aria-label="Task progress" value="'+done+'" max="'+tasks.length+'"></progress>'+list.slice(0,3).join('')+(tasks.length>3?'<details id="rest"><summary>View '+(tasks.length-3)+' more tasks</summary>'+list.slice(3).join('')+'</details>':''):'<p>Every listed skill appears in your résumé. Prepare an example for each core skill.</p>')
 return tasks.map(r=>(r.done?'[x] ':'[ ] ')+r.name+' — '+taskFor(r))
}
$('plan').onchange=e=>{
 const r=rows[e.target.dataset.task];if(!r)return
 const open=$('rest')?.open;r.done=e.target.checked;render();if(open&&$('rest'))$('rest').open=true
}
$('filters').onclick=e=>{if(e.target.tagName==='BUTTON'){filter=e.target.textContent.split(' (')[0];render()}}
$('pin').onclick=()=>{
 const title=$('role').value.trim()
 if(!title){$('notice').textContent='Give this role a name first.';$('role').focus();return}
 loadRoles()
 const old=roles.find(x=>x.id===active)
 const item=snapshot(active||crypto.randomUUID(),title,rows,old)
 if(persist([item,...roles.filter(x=>x.id!==active)])){
 active=item.id;render();$('notice').textContent='Saved in this browser. Update again after making changes.'
 }
}
$('role').oninput=()=>{$('notice').textContent='Use Save or Update to keep changes in this browser.'}
$('another').onclick=()=>{
 fresh();last='';jd.value='';jd.readOnly=false;backup=null;$('sample').hidden=$('paste').hidden=false;$('sample').lastChild.textContent='Try an example';counts();show(false);jd.focus()
}
function shelf(){
 loadRoles()
 const shared=recurring(roles)
 $('common').innerHTML=shared.length?'<article><h2>Skills missing across roles</h2><p>Start with the skills that appear in several saved jobs.</p>'+shared.map(([s,n])=>'<span class="pill">'+esc(s)+' · '+n+' roles</span>').join('')+'</article>':''
 $('cards').innerHTML=roles.map((r,i)=>{
 const n=r.skills.length,m=r.skills.filter(s=>s.matched).length,gaps=r.skills.filter(s=>!s.matched),gain=m-r.baseline
 return '<article><div class="bar"><h2>'+esc(r.title)+'</h2><strong>'+Math.round(100*m/n)+'%</strong></div><progress aria-label="Coverage" value="'+m+'" max="'+n+'"></progress><div>'+m+' of '+n+' mentioned'+(gain?' · '+(gain>0?'+':'')+gain+' since first save':'')+' · '+gaps.filter(s=>!s.optional).length+' core gaps</div><p>'+esc(gaps.map(s=>s.name+(s.known?' (edit)':'')).join(', ')||'All skills mentioned')+'</p><div class="note">'+gaps.filter(s=>s.done).length+' of '+gaps.length+' tasks done · '+new Date(r.updated).toLocaleDateString()+'</div><div class="saver"><button data-action="open" data-id="'+i+'">Review plan</button><button data-action="check" data-id="'+i+'">Recheck résumé</button><button data-action="delete" data-id="'+i+'">Delete</button></div></article>'
 }).join('')||'<article><h2>No saved roles yet</h2><p>Run a comparison and select Save role. Save two or more to find recurring skill gaps.</p><button data-action="start">Back to comparison</button></article>'
}
$('library').onclick=()=>{
 if(!$('shelf').hidden){$('return').click();return}
 from=$('results').hidden?'edit':'results';$('results').hidden=$('edit').hidden=true;$('shelf').hidden=false;shelf();window.scrollTo(0,0)
}
$('return').onclick=()=>{$('shelf').hidden=true;$(from).hidden=false;window.scrollTo(0,0)}
function openRole(role,text){
 fresh();active=role.id;$('role').value=role.title
 backup=null;$('sample').hidden=$('paste').hidden=jd.readOnly=true
 cv.value=text;$('filename').textContent='PDF, DOCX or TXT · Up to 10 MB'
 jd.value=role.skills.map(s=>(s.optional?'Preferred':'Core')+' — '+s.name).join('\n')
 last=JSON.stringify([cv.value,jd.value]);counts()
 rows=text?recheck(text,role):role.skills.map(s=>({...s,evidence:s.matched?'Mentioned in the saved comparison. Original text was not stored.':'',job:'Saved requirement · Original job text was not stored.'}))
 $('delta').textContent=text?changes(role.skills,rows):'Saved checklist · Add an updated résumé under Edit documents to recheck these skills.'
 $('shelf').hidden=true;show(true);render()
}
$('cards').onclick=e=>{
 const {action,id}=e.target.dataset;if(!action)return
 if(action==='start')return $('return').click()
 chosen=roles[id]
 if(action==='delete'){
 if(confirm('Delete this saved role from this browser?')&&persist(roles.filter(r=>r.id!==chosen.id))){
 if(active===chosen.id)active=''
 shelf();if(from==='results')render()
 }
 }else if(action==='check'){
 $('checkTitle').textContent=chosen.title;$('update').value=cv.value;$('rescan').showModal()
 }else if((!last&&!cv.value&&!jd.value)||confirm('Open the saved plan? This replaces the current comparison and any unsaved edits.'))openRole(chosen,'')
}
$('cancelCheck').onclick=()=>$('rescan').close()
$('rescan').onclose=()=>{$('update').value=''}
$('check').onclick=()=>{
 const text=$('update').value.trim()
 if(!text){$('update').focus();return}
 $('rescan').close();openRole(chosen,text)
}
function refreshEvidence(){
 const before=snapshot('','',rows)
 rows=recheck(cv.value,before).map((r,i)=>({...r,job:rows[i].job}))
 $('delta').textContent=changes(before.skills,rows)
 last=JSON.stringify([cv.value,jd.value]);filter='All'
}
const builder=$('builder')
function bullet(){
 const [a,b]=Array.from(builder.querySelectorAll('input'),el=>el.value.trim().replace(/[.!,;]+$/,''))
 return a&&b?a+' using '+writing.name+'. '+b+'.':''
}
builder.oninput=()=>{$('preview').textContent=bullet();$('copyStatus').textContent=''}
$('plan').onclick=e=>{
 const i=e.target.dataset.write;if(i===undefined)return
 writing=rows[i]
 if(!writing.known){const open=$('rest')?.open;writing.known=true;writing.done=false;render();if(open&&$('rest'))$('rest').open=true;return}
 $('draftSkill').textContent='Use a real example of '+writing.name+'. Only include outcomes you can explain.'
 builder.reset();$('preview').textContent=$('copyStatus').textContent=''
 builder.querySelector('button').disabled=!cv.value.trim()
 if(!cv.value.trim())$('copyStatus').textContent='Recheck with your résumé before appending. You can still copy this bullet.'
 $('draft').showModal()
}
$('cancelDraft').onclick=()=>$('draft').close()
$('copy').onclick=async()=>{
 if(!bullet()){$('copyStatus').textContent='Fill in both fields first.';return}
 try{await navigator.clipboard.writeText(bullet());$('copyStatus').textContent='Copied.'}catch{$('copyStatus').textContent='Select the preview text and copy it manually.'}
}
builder.onsubmit=e=>{
 e.preventDefault();if(!bullet()||!cv.value.trim())return
 cv.value+='\n• '+bullet();counts()
 writing.evidence=bullet();writing.known=writing.done=false
 last=JSON.stringify([cv.value,jd.value]);filter='All'
 $('delta').textContent='Added '+writing.name+' to the working résumé. Copy the new text from Edit documents to keep it. Your original file is unchanged.'
 render();$('draft').close();window.scrollTo(0,0)
}
$('exportCv').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([cv.value],{type:'text/plain;charset=utf-8'}))
 a.download='revised-resume.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
