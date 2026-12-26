const practiceIdeas={
 Docker:'Containerize a small app and write the commands a teammate needs to run it from a clean checkout.',
 TypeScript:'Convert a small JavaScript function to TypeScript. Model its input and test one invalid case.',
 AWS:'Draw an AWS deployment for a small app. Explain where files, application code and logs would live.',
 'CI/CD':'Set up a workflow that runs a test on every push. Show a failing run and the fix.',
 SQL:'Join orders to customers and calculate monthly revenue. Check your totals against the raw rows.',
 Python:'Clean a messy CSV, handle missing values and write a test for one edge case.',
 React:'Build a searchable list with loading, empty and error states. Test keyboard navigation.',
 Figma:'Prototype a three-screen onboarding flow and ask someone to finish it without hints.',
 Excel:'Build a pivot table from sample sales data. Check the totals and explain one pattern.',
 'Power BI':'Create a dashboard with a date filter and two measures. Verify the numbers against the source.',
 Tableau:'Build a dashboard comparing two segments. Add a filter and explain one difference.',
 'Machine learning':'Train a baseline on a public dataset and review three cases it misclassifies.',
 Jira:'Break a feature into three tickets. Include acceptance criteria and dependencies.',
 'User research':'Write five neutral interview questions about a recent task and run a practice interview.',
 Communication:'Explain a project in 60 seconds to someone outside your field. Ask what they understood.'
}
function taskFor(r){
 return r.known?'Describe one real example of using '+r.name+'. Include your contribution and a result you can explain.':practiceIdeas[r.name]||'Pick a task from the role that uses '+r.name+'. Make a small work sample and explain how you checked it.'
}
function snapshot(id,title,rows,previous){
 const skills=rows.map(r=>({name:r.name,optional:r.optional,matched:!!r.evidence,known:!!r.known,done:!!r.done}))
 const covered=skills.filter(s=>s.matched).length
 return {id,title,skills,updated:Date.now(),baseline:previous?.baseline??covered}
}
function changes(before,after){
 const added=[],lost=[]
 for(const s of after){
 const old=before.find(t=>t.name===s.name)
 if(old&&old.matched!==!!s.evidence)(s.evidence?added:lost).push(s.name)
 }
 return [added.length?'New mentions — '+added.join(', '):'',lost.length?'No longer mentioned — '+lost.join(', '):''].filter(Boolean).join(' · ')||'No change in skill mentions.'
}
function recurring(roles){
 const counts=new Map()
 for(const role of roles)for(const s of role.skills)if(!s.matched&&!s.known)counts.set(s.name,(counts.get(s.name)||0)+1)
 return [...counts].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1])
}
function recheck(cv,role){
 const resume=cv.split(/[\n•]/).map(clean)
 return role.skills.map(s=>{
 const aliases=catalog.find(x=>x[0]===s.name)||[s.name]
 const test=skillTest(aliases)
 const evidence=resume.find(test)||''
 return {name:s.name,optional:s.optional,evidence,known:!evidence&&s.known,done:!evidence&&s.done,job:'Saved requirement · Original job text was not stored.'}
 })
}
if(typeof module!=='undefined')module.exports={snapshot,changes,recurring,taskFor}
