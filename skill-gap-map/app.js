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
$('how').onclick=()=>document.querySelector('dialog').showModal()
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
 if(key!==last)rows=analyze(cv.value,jd.value)
 last=key;show(true);render()
}
let report=''
function render(){
 rows.sort((a,b)=>Boolean(a.evidence)-Boolean(b.evidence)||a.optional-b.optional)
 const matches=rows.filter(r=>r.evidence).length,n=rows.length
 const score=n?Math.round(matches/n*100)+'% coverage':'No skills identified'
 const detail=n?matches+' of '+n+' skills mentioned · '+rows.filter(r=>!r.evidence&&!r.optional).length+' core gaps · '+rows.filter(r=>!r.evidence&&r.optional).length+' preferred gaps':'Add a skill below or check the wording in the job description.'
 $('summary').innerHTML='<b>'+score+'</b><p>'+detail+'</p><progress aria-label="Résumé coverage" value="'+matches+'" max="'+(n||1)+'"></progress><p>Based on wording only. Review each match before deciding what to learn.</p>'
 $('list').innerHTML=rows.map((r,i)=>'<details><summary><span class="'+(r.evidence?'matched':'')+'">'+status(r)+' · '+(r.optional?'Preferred':'Core')+'</span>'+esc(r.name)+'</summary><p><b>Job</b> · '+esc(r.job)+'</p><p><b>Résumé</b> · '+esc(r.evidence||'No mention found')+'</p><button data-i="'+i+'" data-act="optional">Make '+(r.optional?'core':'preferred')+'</button><button data-i="'+i+'" data-act="toggle">'+(r.evidence?'Mark as missing':r.known?'Move to learning plan':'I know this')+'</button><button data-i="'+i+'" data-act="remove">Remove</button></details>').join('')
 const learn=rows.filter(r=>!r.evidence&&!r.known),edit=rows.filter(r=>r.known)
 const plan=[]
 if(edit.length)plan.push('Add evidence for '+edit.map(r=>r.name).join(', ')+'. Describe where you used each skill, what you did and what changed.')
 if(learn.length)plan.push('Start with '+learn[0].name+'. Find a task from the listing that uses it. Try the task on a small example, check the result and save a work sample.')
 if(learn.length>1)plan.push('Practice next in priority order — '+learn.slice(1).map(r=>r.name).join(', ')+'.')
 if(n&&!plan.length)plan.push('Every listed skill appears in your résumé. Check that each core skill has a concrete example you can discuss.')
 $('plan').hidden=!n;$('plan').innerHTML='<h2>Your next steps</h2>'+plan.map(x=>'<p>'+esc(x)+'</p>').join('')
 report=['Skill Gap Map',score,detail,'Keyword coverage only',...rows.map(r=>[r.name,r.optional?'Preferred':'Core',status(r)].join(' · ')),...plan].join('\n')
 $('save').disabled=!n
}
$('list').onclick=e=>{
 const {i,act}=e.target.dataset;if(!act)return
 const r=rows[i]
 if(act==='remove')rows.splice(i,1)
 else if(act==='optional')r.optional=!r.optional
 else if(r.evidence)r.evidence=''
 else r.known=!r.known
 render()
}
$('add').onsubmit=e=>{
 e.preventDefault();const input=e.target.elements[0],name=input.value.trim()
 if(!name)return
 const names=catalog.find(a=>a.some(x=>x.toLowerCase()===name.toLowerCase()))||[name]
 if(rows.some(r=>r.name.toLowerCase()===names[0].toLowerCase())){input.setCustomValidity('This skill is already listed.');input.reportValidity();input.setCustomValidity('');return}
 const re=pattern(names)
 rows.push({name:names[0],job:jd.value.split('\n').find(t=>re.test(clean(t)))||'Added manually',evidence:cv.value.split('\n').find(t=>re.test(clean(t)))||'',optional:false,known:false})
 input.value='';render()
}
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'text/plain'}));a.download='skill-gap-map.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
