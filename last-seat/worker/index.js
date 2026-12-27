const send=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const valid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x)
const minute=60000
export default {
 async fetch(req,env){
 const url=new URL(req.url)
 if(req.method==='GET'&&url.pathname==='/')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
 if(req.method!=='POST'||!['/api/create','/api/list','/api/book','/api/cancel'].includes(url.pathname))return send({error:'Unknown endpoint'},404)
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>2048)return send({error:'Expected a small JSON request.'},400)
 const body=await req.json().catch(()=>null)
 if(!body||typeof body!=='object')return send({error:'Invalid input.'},400)
 const db=env.DB, now=Date.now()
 try{
 if(url.pathname==='/api/create'){
 let {start,count,duration,demo}=body
 if(demo===true){start=now+10*minute;count=1;duration=15}
 if(!Number.isSafeInteger(start)||start<=now||start>now+30*86400000||!Number.isInteger(count)||count<1||count>12||![15,30,45,60].includes(duration))return send({error:'Choose a future time within 30 days and 1–12 slots.'},400)
 const id=crypto.randomUUID(),expires=demo===true?start:start+duration*count*minute
 await db.batch([db.prepare('DELETE FROM sessions WHERE id IN (SELECT id FROM sessions WHERE expires<=? LIMIT 50)').bind(now),db.prepare('INSERT INTO sessions(id,start,count,duration,expires) VALUES(?,?,?,?,?)').bind(id,start,count,duration,expires)])
 return send({id},201)
 }
 const {id,owner,slot}=body
 if(!valid(id)||!valid(owner))return send({error:'Invalid session or device key.'},400)
 const session=await db.prepare('SELECT start,count,duration FROM sessions WHERE id=? AND expires>?').bind(id,now).first()
 if(!session)return send({error:'Schedule expired or link invalid.'},404)
 if(url.pathname==='/api/list'){
 const {results}=await db.prepare('SELECT slot, owner=? AS mine FROM bookings WHERE room=?').bind(owner,id).all()
 return send({...session,bookings:results,now})
 }
 if(!Number.isInteger(slot)||slot<0||slot>=session.count)return send({error:'Invalid slot.'},400)
 if(session.start+session.duration*minute*slot<=now)return send({error:'This slot has started.'},409)
 if(url.pathname==='/api/cancel'){
 const removed=await db.prepare('DELETE FROM bookings WHERE room=? AND slot=? AND owner=? RETURNING slot').bind(id,slot,owner).first()
 return removed?send({cancelled:true}):send({error:'No matching reservation on this device.'},404)
 }
 // The database decides the winner in one write. No availability read before insert.
 const created=await db.prepare('INSERT INTO bookings(room,slot,owner) VALUES(?,?,?) ON CONFLICT DO NOTHING RETURNING slot').bind(id,slot,owner).first()
 if(created)return send({slot},201)
 const prior=await db.prepare('SELECT slot FROM bookings WHERE room=? AND owner=?').bind(id,owner).first()
 if(prior?.slot===slot)return send({slot,replayed:true})
 return send({error:prior?'Cancel your current reservation before choosing another.':'Someone else booked this slot. Pick another time.'},409)
 }catch(e){console.error(e.message);return send({error:'Service unavailable. Refresh to check your reservation.'},503)}
 }
}
const page=String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Last Seat · Interview scheduling</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f6ef;color:#122f29;font:16px/1.5 Arial,sans-serif}main,nav,footer{width:min(1030px,92%);margin:auto}nav,.row,footer,.brand,.tabs{display:flex;align-items:center;justify-content:space-between;gap:12px}nav{height:82px;border-bottom:1px solid #cbd3c9}.brand{font-weight:800;letter-spacing:-1px;font-size:24px;text-decoration:none;color:inherit}.logo{background:#154f40;border-radius:12px;padding:6px;width:40px;height:40px}a{color:inherit}button,input,select{font:inherit;border:1px solid #c9d4cb;background:white;padding:12px 16px;color:inherit;border-radius:10px;max-width:100%}button{font-size:15px;font-weight:bold;cursor:pointer}button:hover{border-color:#248568;box-shadow:0 2px 6px #0b62431c}button:disabled{opacity:.62;cursor:default}.primary{background:#144d40;color:white;border-color:#144d40;padding:15px 24px}.links{border:0;background:transparent;padding:8px 0;text-decoration:underline;text-underline-offset:4px}h1,h2,h3,p{margin:0}h1{font:normal clamp(48px,6.2vw,78px)/1.02 Georgia,serif;letter-spacing:-.06em}h1 em{color:#23745c}h2{font-size:25px;letter-spacing:-.9px}p{color:#50655e;margin:12px 0}small,.note{color:#536960;font-size:14px}.intro{padding:46px 0 34px}.intro p{font-size:18px;max-width:510px;margin-top:19px}.intro svg{width:34%;max-height:180px}.tabs{justify-content:flex-start;border-bottom:1px solid #cbd3c9;margin-bottom:24px;gap:26px}.tabs button{padding:12px 1px;border:none;border-bottom:3px solid transparent;border-radius:0;background:none;color:#61706a}.tabs button[aria-pressed=true]{border-color:#166c50;color:#103f32}.split{display:grid;grid-template-columns:1.05fr 1fr;gap:24px}article,.block{border:1px solid #d8dfd6;background:white;border-radius:20px;padding:28px;min-width:0}.dark{background:#123f35;color:white;border:0;position:relative;overflow:hidden}.dark p,.dark small{color:#ccded4}.dark button{background:#dafe84;color:#153b2e;border:0;width:100%;margin-top:20px}.dark h2{color:#e1ff9b}.fields{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:18px 0}label{font-size:14px;font-weight:bold;min-width:0}input,select{width:100%;display:block;margin-top:6px;font-weight:400;font-size:16px;min-height:48px}form .primary{width:100%;margin-top:16px}.racer,.slot{background:#ffffff12;border:1px solid #ffffff26;border-radius:12px;padding:13px;margin-top:10px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.badge{border-radius:50%;background:#ecbafd;color:#2a2942;font-weight:bold;display:grid;place-items:center;width:36px;height:36px}.racer+.racer .badge{background:#ffcb87}.racer strong,.slot button,.slot>span{margin-left:auto}.racer strong{font:14px monospace;color:#dafe84}#raceResult{font-size:15px;margin:14px 0 0}.slot{background:white;border:1px solid #d5ded3}.slot.mine{background:#edffd3;border-color:#98c458}.slot button{padding:9px 14px}.slot span{color:#607069}.slot a{font-size:14px}#schedule,#history{margin:38px auto;max-width:790px}#schedule h1,#history h1{font-size:48px;margin:20px 0}.row{flex-wrap:wrap}.intro{flex-wrap:nowrap}#flash:not(:empty){position:fixed;left:50%;bottom:18px;transform:translateX(-50%);width:max-content;max-width:92vw;color:white;background:#152925;padding:14px 20px;border-radius:12px;z-index:3}footer{padding:26px 0;border-top:1px solid #ccd5ca;margin-top:46px;font-size:14px;color:#52665e}details{margin-top:24px}summary{cursor:pointer;font-weight:bold}#link{font-size:14px;margin:12px 0}.historyRow{padding:20px 0;border-bottom:1px solid #d6ddd5}button:focus-visible,a:focus-visible{outline:3px solid #ec9240;outline-offset:3px}[hidden]{display:none!important}
@media(max-width:740px){.split{grid-template-columns:1fr}.intro svg{display:none}.intro{padding:32px 0 18px}.intro p{font-size:16px}article,.block{padding:20px}.fields{gap:10px}input,select{padding:10px 6px}nav{height:68px}.tabs{gap:18px}.tabs button{font-size:14px}.racer{gap:7px;font-size:14px}.racer strong{font-size:13px}.brand{font-size:21px}footer{flex-wrap:wrap}}
</style></head><body>
<nav><a class="brand" href="#"><svg class="logo" viewBox="0 0 32 32"><path fill="#dafe84" d="M6 5Q6 2 10 2H22Q26 2 26 5V16H6ZM3 18H29V24H26V30H23V24H9V30H6V24H3Z"/></svg>Last Seat</a><button id="recent">My schedules</button></nav>
<main><section id="home">
<div class="intro row"><div><h1>One slot.<br><em>One booking.</em></h1><p>Set up interview slots, share one link and let candidates choose a time. Even if two people click at once.</p></div>
<svg viewBox="0 0 340 178" aria-hidden="true">
<defs><g id="chair"><path d="M-29 112v42m56-42v42M-20 100v36m40-36v36" stroke="#133e36" stroke-width="5" stroke-linecap="round"/><rect x="-36" y="34" width="72" height="62" rx="16" stroke="#123f35" stroke-width="3"/><path d="M-35 91H35L44 108Q46 119 35 119H-35Q-46 119-44 108Z" stroke="#123f35" stroke-width="3"/><path d="M-38 109H38" stroke="#133e36" stroke-width="2"/></g></defs>
<ellipse cx="168" cy="154" rx="160" ry="10" fill="#dde3d8"/><use href="#chair" x="60" fill="#a7c6ba"/><use href="#chair" x="280" fill="#a7c6ba"/><use href="#chair" x="170" fill="#d9fd84"/><path d="M158 64l8 8 17-19M170 21V3m-20 22-10-15m50 15 10-15" fill="none" stroke="#144d40" stroke-width="5" stroke-linecap="round"/></svg></div>
<div class="split">
<article><h2>Create a schedule</h2><p>Choose consecutive time slots for one interviewer.</p><form id="create"><div class="fields">
<label>Date<input type="date" id="day" required></label><label>First slot<input type="time" id="time" required></label>
<label>Slot length<select id="duration"><option value="15">15 minutes</option><option selected value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label>
<label>Number of slots<select id="count"></select></label></div><small id="zone"></small><button class="primary" id="make">Create booking link</button></form></article>
<article class="dark"><h2>Try a booking race</h2><p>Two simulated candidates. One opening. Send both requests to the live API and see who gets it.</p>
<div class="racer"><span class="badge">A</span>Candidate A<strong id="a">Ready</strong></div>
<div class="racer"><span class="badge">B</span>Candidate B<strong id="b">Ready</strong></div>
<button id="race" class="primary">Race for the last seat</button><p id="raceResult" aria-live="polite">Each test uses a separate 10-minute demo schedule.</p></article>
</div>
<details><summary>How does Last Seat prevent double bookings?</summary><p>The database accepts only one row for each schedule and slot. The first successful insert returns HTTP 201. A different candidate requesting the same time gets HTTP 409. Repeating your own successful request returns HTTP 200 with the existing reservation.</p></details>
<details><summary>What gets saved?</summary><p>Anyone with the link can see availability. No names, résumés or email addresses are required. This browser keeps a random booking key and recent links. Clearing local data removes your ability to cancel. The server stores schedule times and anonymous booking keys. Expired schedules become inaccessible and are cleaned up on subsequent creations.</p><p>This is a public prototype. Arrange contact and meeting details separately. Use one link per interview block. Different links can overlap.</p></details>
</section>
<section id="schedule" hidden><a href="#">Home</a><h1>Interview slots</h1>
<div class="block"><div class="row"><h2 id="availability">Checking times…</h2><button id="refresh">Refresh</button></div>
<p id="timing"></p><div id="slots" aria-live="polite"></div><p class="note">One booking per browser per schedule. Return in this browser to cancel before your slot starts. Arrange meeting details separately.</p></div>
<article style="margin-top:18px"><div class="row"><h2>Share schedule</h2><button id="copy">Copy link</button></div><input readonly aria-label="Booking link" id="link"><small>Anyone with this link can book. No candidate names are collected.</small></article></section>
<section id="history" hidden><a href="#">Home</a><h1>My schedules</h1><p>Recent links on this browser. Open a schedule to check current availability.</p><div id="entries"></div></section>
<div id="flash" role="status"></div></main><footer><span>Last Seat · Built by Snigdha Deb</span><span>Interview scheduling prototype</span></footer>
<script>
const $=id=>document.getElementById(id),tz=Intl.DateTimeFormat().resolvedOptions().timeZone
let current='',timer,serial=0,busy=false
const localDate=t=>new Date(t-t.getTimezoneOffset()*60000).toISOString().slice(0,10)
const tomorrow=new Date(Date.now()+86400000)
$('day').min=localDate(new Date());$('day').max=localDate(new Date(Date.now()+30*86400000));$('day').value=localDate(tomorrow);$('time').value='10:00'
for(let n=1;n<=12;n++)$('count').add(new Option(n,n,false,n===4))
$('zone').textContent='Times in '+tz+' · Viewers see their local time.'
function toast(msg){clearTimeout(timer);$('flash').textContent=msg;timer=setTimeout(()=>$('flash').textContent='',5000)}
function owner(){
 let key=localStorage.getItem('seat-device')
 if(!key){key=crypto.randomUUID();localStorage.setItem('seat-device',key)}
 return key
}
async function call(action,data,conflict=false){
 const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const json=await r.json()
 if(!r.ok&&!(conflict&&r.status===409))throw Error(json.error||'Request failed')
 return {...json,status:r.status}
}
function historyList(){try{return JSON.parse(localStorage.getItem('seat-history')||'[]').filter(x=>x.end>Date.now())}catch{return []}}
function remember(id,start,end,kind){
 try{
 const list=historyList(),prior=list.find(x=>x.id===id)
 localStorage.setItem('seat-history',JSON.stringify([{id,start,end,kind:prior?.kind==='Created'?'Created':kind},...list.filter(x=>x.id!==id)].slice(0,30)))
 }catch{toast('Keep a copy of this link. Browser storage is unavailable.')}
}
$('recent').onclick=()=>location.hash='recent'
$('create').onsubmit=async e=>{
 e.preventDefault();$('make').disabled=true
 try{
 const start=new Date($('day').value+'T'+$('time').value).getTime(),duration=+$('duration').value,count=+$('count').value
 owner()
 const {id}=await call('create',{start,count,duration})
 remember(id,start,start+duration*count*60000,'Created');location.hash=id
 }catch(e){toast(e.message)}finally{$('make').disabled=false}
}
$('race').onclick=async()=>{
 $('race').disabled=true;$('a').textContent=$('b').textContent='Waiting';$('raceResult').textContent='Opening a fresh schedule…'
 try{
 const {id}=await call('create',{demo:true})
 const results=await Promise.all(['a','b'].map(async label=>{
 const r=await call('book',{id,slot:0,owner:crypto.randomUUID()},true)
 $(label).textContent=r.status===201?'201 · Booked':'409 · Taken'
 return r.status
 }))
 $('raceResult').textContent=results.includes(201)&&results.includes(409)?'One confirmed booking. The other request received a conflict.':'Unexpected result. Run again to check.'
 }catch(e){$('raceResult').textContent=e.message;$('a').textContent=$('b').textContent='Retry'}
 finally{$('race').disabled=false;$('race').textContent='Run again'}
}
const stamp=t=>new Date(t).toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function calendar(t,duration,id){
 const fmt=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Last Seat//Interview//EN','BEGIN:VEVENT','UID:'+id+'-'+t+'@lastseat','DTSTAMP:'+fmt(Date.now()),'DTSTART:'+fmt(t),'DTEND:'+fmt(t+duration*60000),'SUMMARY:Interview slot','END:VEVENT','END:VCALENDAR','']
 const a=node('a','Add to calendar');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.join('\r\n'));a.download='interview.ics';return a
}
async function load(){
 const id=current,seq=++serial
 if(!id)return
 try{
 const data=await call('list',{id,owner:owner()})
 if(seq!==serial)return
 const {start,count,duration,bookings,now}=data
 const mine=bookings.find(x=>x.mine)
 if(mine)remember(id,start,start+count*duration*60000,'Booked')
 $('timing').textContent=duration+' minutes each · '+tz
 $('slots').replaceChildren()
 let available=0
 for(let slot=0;slot<count;slot++){
 const t=start+slot*duration*60000,booking=bookings.find(x=>x.slot===slot)
 const div=node('div','');div.className='slot';div.append(node('b',stamp(t)))
 if(t<=now)div.append(node('span','Started'))
 else if(booking&&!booking.mine)div.append(node('span','Taken'))
 else{
 if(!booking)available++
 if(booking){div.classList.add('mine');div.append(calendar(t,duration,id))}
 const b=node('button',booking?'Cancel booking':'Book slot')
 b.disabled=!!mine&&!booking||busy
 b.onclick=async()=>{
 if(busy)return
 if(booking&&!confirm('Cancel this booking? Remove any downloaded calendar event separately.'))return
 busy=true;b.disabled=true
 try{await call(booking?'cancel':'book',{id,slot,owner:owner()});toast(booking?'Booking cancelled.':'Booked · '+stamp(t))
 if(booking)remember(id,start,start+count*duration*60000,'Viewed')
 }catch(e){toast(e.message)}finally{busy=false;await load()}
 }
 div.append(b)
 }
 $('slots').append(div)
 }
 $('availability').textContent=mine?'Your slot · '+stamp(start+mine.slot*duration*60000):available+' of '+count+' available'
 }catch(e){if(seq===serial){$('slots').replaceChildren();$('availability').textContent=e.message}}
}
$('refresh').onclick=load
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);toast('Booking link copied')}catch{$('link').select();toast('Copy the selected link.')}}
function route(){
 const hash=location.hash.slice(1)
 current=hash==='recent'?'':hash;serial++
 $('home').hidden=!!hash;$('history').hidden=hash!=='recent';$('schedule').hidden=!current
 if(current){$('link').value=location.href;$('availability').textContent='Checking times…';$('timing').textContent='';$('slots').replaceChildren();load()}
 if(hash==='recent'){
 const entries=historyList();$('entries').replaceChildren()
 if(!entries.length)$('entries').append(node('p','Create a schedule or book a slot to see it here.'))
 for(const item of entries){const row=node('div','');row.className='row historyRow';const a=node('a','Open schedule');a.href='#'+item.id;row.append(node('b',item.kind+' · '+stamp(item.start)),a);$('entries').append(row)}
 }
 window.scrollTo(0,0)
}
window.onhashchange=route;route()
</script></body></html>`
