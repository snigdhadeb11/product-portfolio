const catalog = `JavaScript|JS|ECMAScript,TypeScript|TS,Python,Java,C++,C#,C,R,Go|Golang,Rust,Kotlin,Swift,Ruby,PHP,Scala,Perl,Dart,HTML|HTML5,CSS|CSS3,Sass,Tailwind CSS|Tailwind,Bootstrap,React|ReactJS|React.js,React Native,Next.js|NextJS,Vue|Vue.js|VueJS,Angular|AngularJS,Svelte,Node.js|NodeJS|Node JS,Express.js|ExpressJS|Express,Django,Flask,FastAPI,Spring Boot,Spring,.NET|dotnet,ASP.NET,Laravel,Rails|Ruby on Rails,Flutter,Android,iOS,Redux,Vite,Webpack,REST APIs|REST|RESTful|RESTful APIs|REST API,GraphQL,gRPC,WebSockets,Microservices,OAuth|OAuth2,JWT,Postman,OpenAPI,Jest,Cypress,Playwright,JUnit,Selenium,Unit testing|Unit tests,Integration testing,Test automation|Automated testing,Manual testing,QA|Quality assurance,Debugging,Data structures,Algorithms,DSA,System design,OOP|Object oriented programming,Distributed systems,Design patterns,Accessibility|WCAG,Responsive design,SQL,NoSQL,MySQL,PostgreSQL|Postgres,MongoDB,SQLite,Redis,Oracle,SQL Server,DBMS,DynamoDB,Firebase,Supabase,Elasticsearch,Git,GitHub,GitLab,GitHub Actions,CI/CD|CICD|Continuous integration|Continuous delivery,Jenkins,Linux,Unix,Bash,Shell scripting,PowerShell,Docker,Kubernetes|K8s,Terraform,Ansible,DevOps,AWS|Amazon Web Services,Azure|Microsoft Azure,GCP|Google Cloud|Google Cloud Platform,S3,EC2,AWS Lambda|Lambda,Cloud computing,Networking,TCP/IP,DNS,Cybersecurity|Cyber security,SOC|Security operations center,SIEM,Splunk,Incident response,Threat detection,Information security,Network security,Firewalls,Wireshark,Penetration testing,Risk management,Compliance,Data analysis|Data analytics,Data visualization|Data visualisation,Data cleaning,Data modeling|Data modelling,Data engineering,Data science,Statistics,Machine learning|ML,Artificial intelligence|AI,Deep learning,NLP|Natural language processing,Computer vision,LLMs|LLM|Large language models,Generative AI|GenAI,RAG|Retrieval augmented generation,Prompt engineering,LangChain,PyTorch,TensorFlow,Scikit-learn|sklearn,Pandas,NumPy,Matplotlib,Seaborn,Jupyter,Spark|Apache Spark,PySpark,Hadoop,Kafka,Airflow,dbt,ETL,Snowflake,BigQuery,Databricks,Tableau,Power BI|PowerBI,DAX,Excel|MS Excel,Google Sheets,PowerPoint,Microsoft Office|MS Office,Pivot tables|Pivot table,VLOOKUP,Dashboards|Dashboard,A/B testing|A/B tests|Split testing,Google Analytics|GA4,Mixpanel,Amplitude,Product management,Project management,Product strategy,Roadmapping|Roadmaps|Roadmap,Prioritization|Prioritisation,Product discovery,User research|UX research,Market research,Competitive analysis,User stories,Requirements gathering,PRDs|PRD,Agile,Scrum,Kanban,Jira,Confluence,Notion,Asana,Trello,Slack,Stakeholder management,Communication|Communicate|Communicating,Presentation skills,Leadership,Collaboration|Collaborate|Collaborating|Teamwork,Problem solving,Critical thinking,Time management,Attention to detail,Negotiation,Customer service,Customer support,Sales,Lead generation,CRM,Salesforce,HubSpot,Zendesk,SEO|Search engine optimization,SEM,Google Ads,Email marketing,Digital marketing,Content marketing,Content writing,Copywriting,Social media,Brand strategy,Figma,Sketch,Canva,Photoshop,Illustrator,InDesign,Premiere Pro,After Effects,UI design|User interface design,UX design|User experience design,Wireframing|Wireframes,Prototyping|Prototypes,Design systems,Usability testing,Financial modeling|Financial modelling,Forecasting,Budgeting,Accounting,Bookkeeping,QuickBooks,Tally,SAP,ERP,Procurement,Supply chain,Inventory management,Recruitment|Recruiting,Onboarding,Payroll,AutoCAD,SolidWorks,MATLAB,Revit,English,Hindi,Spanish,French,German`.split(',').map(x=>x.split('|'))
const clean=s=>s.normalize('NFKC').replace(/[‐‑–—-]/g,' ').replace(/\s+/g,' ').trim()
function pattern(names){
 const safe=names.map(n=>clean(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
 return new RegExp('(?<![a-zA-Z0-9+#])(?:'+safe.join('|')+')(?![a-zA-Z0-9+#])',names.some(n=>n.length===1||n==='Go')?'':'i')
}
function skillTest(names){
 const re=pattern(names)
 const test=t=>{
 if(names[0]==='JavaScript')t=t.replace(/(node|react|vue|express|next|angular)[. ]js/gi,'')
 if(names[0]==='Spring')t=t.replace(/spring boot/gi,'')
 if(names[0]==='React')t=t.replace(/react native/gi,'')
 if(names[0]==='REST APIs')t=t.replace(/the rest|rest of/gi,'')
 if(names[0]==='R')t=t.replace(/R&D/g,'')
 if(names[0]==='Go')t=t.replace(/Go (to|above|beyond|the|through|getter|live)\b/g,'')
 return re.test(t)
 }
 return test
}
function analyze(cv,jd,extra=[]){
 const optional=/preferred|bonus|plus\b|optional|nice to have|good to have|desirable/i
 const core=/required|must have|essential|minimum|mandatory|requirements|responsibilities/i
 let opt=false
 const lines=jd.split(/[\n;•]|(?<=[.!?])\s+/).map(clean).filter(Boolean).map(t=>{
 if(/^(?:preferred|optional|bonus|nice to have|good to have|desirable|required|essential|minimum|must have|qualifications|responsibilities|requirements)(?: skills| qualifications| requirements| experience)?[: ]*$/i.test(t)){
 if(optional.test(t)&&!/^.+ (is |are )?(preferred|optional)$/i.test(t))opt=true
 else if(core.test(t))opt=false
 }
 return {t,optional:optional.test(t)||(!core.test(t)&&opt)}
 })
 const resume=cv.split(/[\n•]/).map(clean)
 return [...catalog,...extra.map(x=>[x])].flatMap(names=>{
 const test=skillTest(names)
 const hits=lines.filter(l=>test(l.t))
 const hit=hits.find(l=>!l.optional)||hits[0]
 if(!hit&&!extra.includes(names[0]))return []
 return [{name:names[0],job:hit?.t||'Added manually',optional:!!hit?.optional,evidence:resume.find(test)||'',known:false}]
 })
}
if(typeof module!=='undefined')module.exports={analyze,catalog,skillTest}
