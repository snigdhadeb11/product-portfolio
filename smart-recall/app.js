const $=s=>document.querySelector(s),paths={
search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
save:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',chat:'M21 11a9 9 0 0 1-13 8l-6 2 2-6A9 9 0 1 1 21 11M8 11h8',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',down:'M6 9l6 6 6-6',menu:'M3 6h18M3 12h18M3 18h18',plane:'M2 10l8 1 6-7q4-4 5-1t-6 9l2 8-2 2-4-7-5 4-3-1 4-5-6-2z',calendar:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 10h18M8 2v5M16 2v5M8 15l3 3 5-5',wallet:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h15V8M21 12h-6v4h6z',food:'M4 2v6q0 3 3 3t3-3V2M7 2v20M19 22V2q-5 3-5 11h5',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3'}
function ic(k,w=19){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const data=[
['When are we leaving for Goa?','Goa Trip','plane','#d9efe6','#087658','goa trip vacation flight train leaving departure leave station travel panvel kab tickets weekend','Saturday at 7:15 AM from Panvel','The group moved the trip from Friday night to Saturday morning. Meet at the main entrance by 6:45 AM.',[
['Riya','Mon · 9:10 AM','Let’s take the Friday night train to Goa?'],['Arjun','Tue · 4:32 PM','Friday is waitlisted. Saturday’s 7:15 AM train from Panvel has seats.'],['Riya','Tue · 5:03 PM','Booked Saturday, 7:15 AM from Panvel. Meet at the main entrance at 6:45 AM.']]],
['What’s the final deadline?','Project Team','calendar','#ebe5fd','#7952bd','project team deadline submission due submit deck presentation report file pdf college date extension','Monday at 5 PM','The team got an extension from Friday. Send the deck as a PDF to Neha.',[['Kabir','Wed · 10:00 AM','Our project deck is due Friday at noon.'],['Neha','Thu · 2:10 PM','I’ve requested an extension until Monday. Waiting for approval.'],['Neha','Thu · 4:45 PM','Approved! Final deadline is Monday at 5 PM. Send me the deck as a PDF.']]],
['How much do I owe for rent?','Flatmates','wallet','#ffecd5','#bb6325','rent flatmates money owe rupees split electricity bill pay payment paid balance amount kitna deposit','₹8,400 to Dev by the 5th','Your ₹9,000 share came down by ₹600 because you covered the electricity bill.',[['Dev','Sun · 8:12 PM','Rent is ₹9,000 each this month.'],['You','Sun · 8:23 PM','I already paid ₹600 for electricity. Can we adjust that?'],['Dev','Sun · 8:29 PM','Yes, just send me ₹8,400 by the 5th.']]],
['Where’s dinner tonight?','The Foodies','food','#dfeafa','#3b69ad','dinner tonight restaurant table foodies eat cafe booking bandra venue location pizza kahan','Bandra is the plan. The table is unconfirmed.','The latest suggestion is Olive at 8 PM. Maya is waiting for a reservation confirmation.',[['Maya','Today · 1:20 PM','Dinner at the pizza place in Fort?'],['Ishaan','Today · 1:40 PM','Let’s do Bandra instead. Olive at 8 PM?'],['Maya','Today · 2:03 PM','Bandra works! I called Olive for 8, waiting for them to confirm.']]]]
const art=`<svg class="art" viewBox="0 0 200 123" fill="none" stroke="#143d32" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M29 34q-6-3-12-3m19-6-8-11m19 6-1-9M168 81l13-4m-10 14 12 4" stroke-width="2.5"/><g transform="rotate(-9 85 60)"><path d="M37 57C37 5 137 7 137 57Q137 97 73 94L44 106l7-22Q37 74 37 57Z" fill="#66daa2"/><path d="M50 49q3-13 20-19" stroke="white"/><path d="M68 56v5m26-5v5M74 69q7 8 15 0"/></g><g transform="rotate(9 129 82)"><path d="M93 80C93 42 163 41 163 80q0 15-13 22l6 12-21-7Q93 110 93 80Z" fill="#fffefa"/><path d="M114 79h.1m13 0h.1m13 0h.1" stroke-width="6"/></g><path d="M150 8q2 17 16 19-14 2-16 18-3-16-17-18 14-2 17-19Z" fill="#ffd569" stroke-width="2.5"/><path d="M26 74v14m-7-7h14" stroke-width="2.5"/></svg>`

const chats=data.map(d=>({name:d[1],msgs:d[8]})),imp=$('#imp'),paste=$('#paste'),file=$('#file'),err=$('#error')
let scope=-1,q='',recent=[],saved=[],page='home',limit=10
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function parse(raw){
 let lines=raw.replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
 let format=/^\[?(\d{1,4}[.\/-]\d{1,2}[.\/-]\d{1,4},?\s+\d{1,2}:\d\d(?::\d\d)?(?:\s*[ap]\.?m\.?)?)\]?\s*(?:[-–]\s*)?(.*)$/i
 let dated=lines.some(l=>format.test(l)),out=[]
 for(let l of lines){
 let m=l.match(format)
 if(dated&&!m){if(out.length)out.at(-1)[2]+='\n'+l;continue}
 let s=m?m[2]:l, a=s.match(/^([^:]{1,80}):\s+(.+)$/)
 if(m&&!a)continue
 out.push([a?a[1]:'Message',m?m[1]:'#'+(out.length+1),a?a[2]:s])
 }
 return out
}
function example(){file.value='';paste.value='Asha: Design review at 2 PM in Room 5?\nSam: Room 5 is taken.\nAsha: Design review confirmed for 4 PM in Room 8 instead.'}
file.onchange=async()=>{let f=file.files[0];if(!f)return;paste.value='';err.textContent='';if(f.size>5000000){err.textContent='Choose a text file under 5 MB.';return}try{paste.value=await f.text()}catch{err.textContent='Could not read file. Paste text instead.'}}
function add(){let msgs=parse(paste.value);if(!msgs.length||paste.value.includes('\0')){err.textContent='Choose a plain text export or paste messages.';return}
chats.push({name:file.files[0]?.name||'Pasted chat '+(chats.length-3),msgs});paste.value=file.value=err.textContent='';imp.close();go('',chats.length-1)}
function drawer(v){$('aside').classList.toggle('open',v);$('#shade').hidden=!v}
function go(x='',i=-1){q=x.trim();scope=i;page=q?'results':'home';limit=10;if(q)recent=[{q,i},...recent.filter(r=>r.q!==q||r.i!==i)].slice(0,10);render()}
function resetSession(){if(confirm('Remove imported chats, saved messages and search history from this tab?')){chats.splice(4);recent=[];saved=[];paste.value=file.value=err.textContent='';go()}}
function search(e){e.preventDefault();go($('#ask').value,scope)}
function toggle(c,j){let k=c+':'+j;saved=saved.includes(k)?saved.filter(x=>x!==k):[k,...saved];render()}
const words=s=>s.toLowerCase().match(/[\p{L}\p{M}\d]+/gu)||[]
const ignore=new Set(words('when are we what is s the how much do i for a an by who did say where was about our at on in to me my show find last latest messages message final plan decided decide changed please tell of it has have'))
function matches(q,scope){
let keys=[...new Set(words(q).filter(t=>!ignore.has(t)))],all=[]
if(!keys.length&&q&&!/latest|changed|decide|plan|last/i.test(q))keys=words(q)
chats.forEach(({name,msgs},c)=>{
if(scope===-1&&chats.length>4&&c<4)return
if(scope!==-1&&scope!==c)return
let title=words(name)
msgs.forEach((m,j)=>{
let tokens=words(m.join(' ')),score=0
for(let k of keys){if(tokens.includes(k))score+=3;else if(title.includes(k))score++;else if((k=='deadline'&&tokens.includes('due'))||(k=='leaving'&&tokens.includes('train')))score++}
if(c<4&&scope===c&&keys.length&&keys.every(k=>words(data[c][0]).includes(k)))score=1;if((!keys.length&&(!q||/latest|changed|decide|plan|last/i.test(q)))||score)all.push({c,j,score})
})})
return all.sort((a,b)=>b.score-a.score||b.c-a.c||b.j-a.j)}
function state(t){return /waiting|tentative|maybe|pending|not yet|not booked|not approved|unconfirmed|not confirmed|\?/.test(t.toLowerCase())?'Possibly pending':/cancelled|canceled/i.test(t)?'Cancelled':/approved|booked|confirmed|final deadline/i.test(t)?'Likely confirmed':'Match'}
function card({c,j}){
let {name,msgs}=chats[c],m=msgs[j],start=Math.max(0,j-2),end=Math.min(msgs.length,j+3)
return `<section class=panel><div class=line><span class=tag>${esc(name)} · ${state(m[2])}</span><button onclick="toggle(${c},${j})">${ic('save')}${saved.includes(c+':'+j)?'Saved ✓':'Save'}</button></div><h2>${esc(m[2])}</h2><small>${esc(m[0])} · ${esc(m[1])}</small><details ${msgs.length<=5||j===msgs.length-1?'open':''}><summary>See conversation · ${end-start} messages</summary>${msgs.slice(start,end).map((r,k)=>`<div class="source ${k+start===j?'hit':''}"><b>${esc(r[0])}</b><small>${esc(r[1])}</small>${esc(r[2])}</div>`).join('')}</details></section>`}

function render(){
drawer(false)
$('aside').innerHTML=`<div class=brand>${ic('chat',28)} Smart Recall</div><button onclick="go()" class="${page!='saved'?'active':''}">${ic('search')}Ask Recall</button><button onclick="page='saved';render()" class="${page=='saved'?'active':''}">${ic('save')}Saved messages (${saved.length})</button><div class=label>Recent searches</div><div id=history>${recent.map((r,k)=>`<button onclick="go(recent[${k}].q,recent[${k}].i)">${ic('clock',16)}<span>${esc(r.q)}</span></button>`).join('')||'<small>No recent searches</small>'}</div><button style="margin-top:auto" onclick="resetSession()">${ic('trash')}Clear session</button><footer style="margin-top:4px">${ic('chat')}<div>Local session<small>Clears on refresh</small></div></footer>`
$('header').innerHTML=`<div><button id=menu aria-label="Menu" onclick="drawer(true)">${ic('menu')}</button><button onclick="imp.showModal()">${ic('chat')}Import chat</button></div><button onclick="$('#help').showModal()">${ic('help',17)}How it works</button>`
let top=`<form onsubmit="search(event)"><input id=ask spellcheck=false aria-label="Ask Recall" placeholder="Search messages, names or dates…" maxlength=250 autocomplete=off value="${esc(q)}"><div class=bar><label class=scope>${ic('chat',17)}<span>${esc(chats[scope]?.name||(chats.length>4?'Imported chats':'All sample chats'))}</span>${ic('down',15)}<select aria-label="Choose chat" onchange="go($('#ask').value,+this.value)">${[chats.length>4?'Imported chats':'All sample chats',...chats.map(c=>c.name)].map((v,i)=>`<option value="${i-1}" ${scope===i-1?'selected':''}>${esc(v)}</option>`).join('')}</select></label><button class=green aria-label="Search">${ic('search',22)}</button></div></form>`
let html=''
if(page=='saved'){html='<h1>Saved messages</h1>'+(saved.map(k=>{let [c,j]=k.split(':').map(Number);return card({c,j})}).join('')||'<p>Save a message to revisit it during this session.</p>')}
else if(page=='home'&&scope==-1){html=art+'<h1>What did we decide?</h1><p>Search a WhatsApp text export or try a sample conversation.</p>'+top+'<div class=sub>Sample chats</div><div class=grid>'+data.map((d,i)=>`<button class=tile onclick="go(data[${i}][0],${i})"><span class=square style="background:${d[3]};color:${d[4]}">${ic(d[2],22)}</span><span>${d[0]}<small>${d[1]}</small></span></button>`).join('')+'</div>'+chats.slice(4).map((c,i)=>`<button onclick="go('',${i+4})">${ic('chat')}${esc(c.name)} · ${c.msgs.length} messages</button>`).join('')}
else{let rows=matches(q,scope);html=top+`<div class=sub>${rows.length} messages · ${q?'Best matches, newest first within each chat for ties':'Newest first'}</div>`+(rows.length?rows.slice(0,limit).map(card).join(''):'<p>No matching messages. Try a shorter search or change the chat filter.</p>')+(rows.length>limit?'<button onclick="limit+=10;render()">Show more</button>':'')}
$('article').innerHTML=html+(page=='home'&&scope==-1?'':'<button onclick="go()">Back to all chats</button>')}
imp.addEventListener('close',()=>{paste.value=file.value=err.textContent=''})
document.onkeydown=e=>{if(e.key=='Escape')drawer(false)};render()

