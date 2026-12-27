// Sample data for the beta. All companies and people in here are invented, except TEAM.
const LEVELS = ['Junior', 'Middle', 'Senior', 'Expert'];
const LANGS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const SPECS = ['Full-Stack Development', 'Backend Development', 'Frontend Development', 'Mobile Development', 'DevOps Engineering', 'Data & AI', 'Embedded Systems', 'Blockchain Development'];
const DURATIONS = ['Less than 1 month', '1-3 months', '3-6 months', '6-12 months', '12-18 months'];
const ME = 'nordlicht';

const COMPANIES = [
  { id: 'nordlicht', name: 'Nordlicht Software', country: 'Germany', city: 'Leipzig', size: '40 people', focus: 'Web platforms for logistics companies', since: 2014 },
  { id: 'araks', name: 'Araks Digital', country: 'Armenia', city: 'Yerevan', size: '65 people', focus: 'Product engineering and cloud', since: 2016 },
  { id: 'wislatech', name: 'Wisla Tech', country: 'Poland', city: 'Kraków', size: '120 people', focus: 'Backend systems for banks and insurers', since: 2011 },
  { id: 'andes', name: 'Andes Code', country: 'Colombia', city: 'Medellín', size: '80 people', focus: 'Full-stack and mobile teams', since: 2017 },
  { id: 'fjordbit', name: 'Fjordbit', country: 'Denmark', city: 'Aarhus', size: '25 people', focus: 'Data platforms for energy', since: 2019 },
  { id: 'lumiere', name: 'Atelier Lumen', country: 'France', city: 'Lyon', size: '55 people', focus: 'E-commerce and DevOps', since: 2015 },
];

const TALENTS = [
  { id: 'vlad', name: 'Vlad C.', company: 'wislatech', country: 'Poland', spec: 'Full-Stack Development', level: 'Senior', years: 7, type: 'Full Time', rate: 50, english: 'C1', skills: { 'Node.js': 7, 'React': 3, 'TypeScript': 5, 'JavaScript': 7, 'MongoDB': 3 }, about: 'Built and maintained a claims portal used by several insurers. Owns features from database to interface.', signals: ['Owned the architecture of a customer-facing product', 'Long-running Node.js services in production', 'Mentors two junior developers'] },
  { id: 'lucia', name: 'Anna S.', company: 'andes', country: 'United Kingdom', spec: 'Full-Stack Development', level: 'Senior', years: 6, type: 'Full Time', rate: 42, english: 'B2', skills: { 'Node.js': 5, 'React': 6, 'TypeScript': 4, 'AWS': 3, 'PostgreSQL': 4 }, about: 'Leads a small product team. Strong in React and comfortable running her own services on AWS.', signals: ['Moved a large React app to TypeScript', 'Runs her own deployments', 'Works directly with clients'] },
  { id: 'tomasz', name: 'Tomasz W.', company: 'wislatech', country: 'Poland', spec: 'Backend Development', level: 'Expert', years: 12, type: 'Part Time', rate: 72, english: 'C1', skills: { 'C++': 12, 'Linux': 10, 'Kafka': 2, 'PostgreSQL': 8, 'gRPC': 4 }, about: 'Works on market data and order routing where every microsecond counts.', signals: ['Concurrency and memory management in depth', 'Event-driven systems for market data', 'Latency and throughput tuning'] },
  { id: 'ani', name: 'Arman M.', photo: 'p-arman', company: 'araks', country: 'Armenia', spec: 'DevOps Engineering', level: 'Senior', years: 8, type: 'Full Time', rate: 45, english: 'C1', skills: { 'Kubernetes': 5, 'AWS': 7, 'Terraform': 5, 'Linux': 8, 'CI/CD': 7 }, about: 'Designed the cloud setup for three SaaS products and cut their release time from days to hours.', signals: ['Runs Kubernetes in production', 'Infrastructure as code across accounts', 'On-call and incident ownership'] },
  { id: 'mikkel', name: 'Simon S.', photo: 'p-simon', company: 'fjordbit', country: 'United Kingdom', spec: 'Data & AI', level: 'Senior', years: 9, type: 'Part Time', rate: 85, english: 'C2', skills: { 'Python': 9, 'PostgreSQL': 6, 'Kafka': 4, 'PyTorch': 4, 'AWS': 5 }, about: 'Forecasting models for wind and grid data, from research notebook to production.', signals: ['Models running in production, not only notebooks', 'Streaming data pipelines', 'Explains results to non-technical teams'] },
  { id: 'camille', name: 'Isabella D.', photo: 'p-isabella', company: 'lumiere', country: 'Italy', spec: 'DevOps Engineering', level: 'Middle', years: 4, type: 'Full Time', rate: 48, english: 'B2', skills: { 'Kubernetes': 2, 'AWS': 4, 'Docker': 4, 'CI/CD': 4, 'Linux': 4 }, about: 'Keeps a busy online shop running through peak season.', signals: ['Handles seasonal traffic peaks', 'Automated release pipeline', 'Growing Kubernetes experience'] },
  { id: 'mateo', name: 'Mateo G.', company: 'andes', country: 'Colombia', spec: 'Mobile Development', level: 'Senior', years: 6, type: 'Full Time', rate: 38, english: 'B2', skills: { 'Flutter': 5, 'Dart': 5, 'Kotlin': 4, 'Firebase': 4 }, about: 'Shipped seven Flutter apps, two of them with offline sync for field teams.', signals: ['Offline-first apps', 'Published on both app stores', 'Native Android background'] },
  { id: 'davit', name: 'Keiren R.', photo: 'p-keiren', company: 'araks', country: 'United Kingdom', spec: 'Frontend Development', level: 'Middle', years: 4, type: 'Full Time', rate: 30, english: 'B2', skills: { 'React': 4, 'TypeScript': 3, 'JavaScript': 4, 'Next.js': 2 }, about: 'Frontend developer with a good eye for detail and accessibility.', signals: ['Component libraries', 'Accessibility work', 'Recent Next.js projects'] },
  { id: 'jonas', name: 'Jonas B.', company: 'nordlicht', country: 'Germany', spec: 'Full-Stack Development', level: 'Expert', years: 11, type: 'Part Time', rate: 78, salary: 60, english: 'C1', skills: { 'Node.js': 8, 'React': 6, 'TypeScript': 6, 'PostgreSQL': 9, 'AWS': 5 }, about: 'Architect of our shipment tracking platform. Free two to three days a week from now on.', signals: ['System design for high-volume tracking data', 'Leads technical decisions', 'Works well with product teams'] },
  { id: 'selin', name: 'Karmina S.', photo: 'p-karmina', company: 'nordlicht', country: 'Germany', spec: 'DevOps Engineering', level: 'Senior', years: 7, type: 'Full Time', rate: 65, salary: 50, english: 'C1', skills: { 'Kubernetes': 3, 'AWS': 6, 'Terraform': 4, 'CI/CD': 7, 'Linux': 7 }, about: 'Runs our cloud platform. Available for a full project until summer.', signals: ['Kubernetes migrations', 'Cost control on AWS', 'Clear documentation'] },
  { id: 'piotr', name: 'Piotr N.', company: 'nordlicht', country: 'Germany', spec: 'Frontend Development', level: 'Middle', years: 4, type: 'Full Time', rate: 46, salary: 35, english: 'B2', skills: { 'React': 4, 'TypeScript': 3, 'JavaScript': 4 }, about: 'Builds dashboards for dispatch teams.', signals: ['Data-heavy interfaces', 'Good testing habits'] },
];

const PROJECTS = [
  { id: 'fullstack', company: 'nordlicht', title: 'Senior Full Stack Developer (Node.js/React.js)', country: 'Germany, Remote', spec: 'Full-Stack Development', level: 'Senior', years: 5, type: 'Full Time', min: 40, max: 55, english: 'B2', skills: { 'Node.js': 4, 'React': 4, 'TypeScript': 3, 'MongoDB': 2 }, desc: 'We are extending our shipment tracking platform and need someone who can own features end to end.' },
  { id: 'lowlatency', company: 'nordlicht', title: 'C++ Engineer for low-latency data', country: 'Germany, Remote', spec: 'Backend Development', level: 'Senior', years: 7, type: 'Part Time', min: 60, max: 80, english: 'B2', skills: { 'C++': 6, 'Linux': 5, 'Kafka': 3, 'PostgreSQL': 3 }, desc: 'Sensor data from thousands of trucks arrives every second. We need an engineer who has built fast event-driven systems before.' },
  { id: 'devops', company: 'lumiere', title: 'Senior DevOps Engineer with 5+ years of experience', country: 'France, Remote', spec: 'DevOps Engineering', level: 'Senior', years: 5, type: 'Full Time', min: 55, max: 70, english: 'B2', skills: { 'Kubernetes': 4, 'AWS': 5, 'Terraform': 3, 'CI/CD': 4 }, desc: 'Help us move an online shop to Kubernetes before the next peak season and make releases boring again.' },
  { id: 'dataeng', company: 'fjordbit', title: 'Backend Developer for an energy data platform', country: 'Denmark, Remote', spec: 'Backend Development', level: 'Senior', years: 6, type: 'Part Time', min: 65, max: 85, english: 'C1', skills: { 'Node.js': 4, 'PostgreSQL': 6, 'AWS': 4 }, desc: 'Design the API that energy traders use to read our forecasts. Two or three days a week.' },
  { id: 'flutter', company: 'araks', title: 'Senior Flutter Developer', country: 'Armenia, Remote', spec: 'Mobile Development', level: 'Senior', years: 4, type: 'Full Time', min: 30, max: 42, english: 'B2', skills: { 'Flutter': 4, 'Dart': 4, 'Firebase': 2 }, desc: 'A delivery app for couriers that has to work without a connection.' },
];

// side 'sales' = about my talents, 'recruiter' = about my projects. dir 'in' = received, 'out' = sent by us.
const BIDS = [
  { id: 'b1', side: 'sales', dir: 'in', talent: 'jonas', project: 'dataeng', company: 'fjordbit', person: 'Freja L.', role: 'Admin', duration: '3-6 months', type: 'Part Time', offer: 80, msg: "Hello! Jonas looks like a strong fit for our API project. Could we schedule an interview next week?", status: 'new', ago: 0 },
  { id: 'b2', side: 'sales', dir: 'in', talent: 'selin', project: 'devops', company: 'lumiere', person: 'Hugo M.', role: 'Recruiter', duration: '6-12 months', type: 'Full Time', offer: 62, msg: 'We are moving our shop to Kubernetes and would like to work with Karmina from next month.', status: 'new', ago: 1 },
  { id: 'b3', side: 'sales', dir: 'in', talent: 'jonas', project: null, company: 'araks', person: 'Nare S.', role: 'Sales manager', duration: '1-3 months', type: 'Part Time', offer: null, msg: 'Would Jonas be open to a short architecture review? We can agree on the rate in chat.', status: 'new', ago: 2 },
  { id: 'b4', side: 'recruiter', dir: 'in', talent: 'vlad', project: 'fullstack', company: 'wislatech', person: 'Kasia P.', role: 'Sales manager', duration: '6-12 months', type: 'Full Time', offer: 50, msg: 'Vlad finishes his current project this month and has built a very similar portal.', status: 'new', ago: 1 },
  { id: 'b5', side: 'recruiter', dir: 'in', talent: 'lucia', project: 'fullstack', company: 'andes', person: 'Santiago V.', role: 'Admin', duration: '3-6 months', type: 'Full Time', offer: 42, msg: 'Anna can start within a week and is available full time.', status: 'open', ago: 4, chat: [{ me: false, t: 'Anna can start within a week and is available full time.', h: '12:24' }, { me: true, t: 'Thanks, that sounds good. Is she available for a technical interview on Thursday?', h: '12:31' }, { me: false, t: 'Yes, Thursday after 15:00 German time works well.', h: '12:40' }] },
  { id: 'b6', side: 'recruiter', dir: 'out', talent: 'tomasz', project: 'lowlatency', company: 'wislatech', person: 'Kasia P.', role: 'Sales manager', duration: '3-6 months', type: 'Part Time', offer: 70, msg: 'We would like to talk about Tomasz for two days a week.', status: 'new', ago: 3 },
];

const STAFF = [
  { name: 'Mariam A.', role: 'Admin' }, { name: 'Lena F.', role: 'Recruiter' }, { name: 'Emil T.', role: 'Sales manager' },
];

const PILOT = [
  ['Time to find qualified developers', '8–24 weeks', '≈72 hours (≈3 days)'],
  ['Candidate relevance', '≈40%', '>80%'],
  ['Legal document turnaround', '7–21 days', '<48 hours'],
  ['Developer availability view (delay)', '7–30 days', '≤1 day'],
  ['Cost per acquisition (IT roles)', '€8,000–15,000', '<€150'],
];

// More detail for the sample companies, projects and talents.
[['nordlicht', 4.7], ['araks', 4.8], ['wislatech', 4.6], ['andes', 4.5], ['fjordbit', 4.9], ['lumiere', 4.2]].forEach(([id, r]) => { COMPANIES.find(c => c.id === id).stars = r; });
[['fullstack', '6-12 months'], ['lowlatency', '3-6 months'], ['devops', '6-12 months'], ['dataeng', '3-6 months'], ['flutter', '1-3 months']].forEach(([id, d]) => { PROJECTS.find(p => p.id === id).duration = d; });
const NATIVE = { Poland: 'Polish', Colombia: 'Spanish', Armenia: 'Armenian', Italy: 'Italian', Germany: 'German' };
const BEST = {
  vlad: ['Claims portal for insurers', 'Rebuilt an old claims form as a self-service portal. Customers now upload documents and follow their case online.'],
  lucia: ['Marketplace for local farms', 'Led the web team from first sketch to launch, including payments and delivery planning.'],
  tomasz: ['Market data gateway', 'Replaced a slow gateway with an event-driven C++ service that handles bursts without losing messages.'],
  ani: ['Cloud setup for a SaaS product', 'Moved the product to Kubernetes and automated releases, so the team ships every day.'],
  mikkel: ['Wind power forecasts', 'Took a forecasting model from notebook to production, with monitoring and daily retraining.'],
  camille: ['Peak season for an online shop', 'Prepared the infrastructure for the busiest weeks of the year and removed manual release steps.'],
  mateo: ['Offline app for field teams', 'Built a Flutter app that syncs orders as soon as the phone is back online.'],
  davit: ['Component library', 'Built accessible React components now used across three products.'],
  jonas: ['Shipment tracking platform', 'Designed the architecture for tracking freight across several carriers in one view.'],
  selin: ['Kubernetes migration', 'Moved 30 services without planned downtime and lowered the monthly cloud bill.'],
  piotr: ['Dispatch dashboard', 'Interface that lets dispatchers plan routes and spot delays early.'],
};
TALENTS.forEach(t => { t.native = NATIVE[t.country]; t.best = BEST[t.id]; });

const TEAM = [
  ['mariam-sargsyan', 'Mariam Sargsyan', 'CEO, Business Development', 'Over six years in international B2B sales. MBA student at Leipzig University.'],
  ['mariam-asatryan', 'Mariam Asatryan', 'COO, Product Strategy', 'Over eight years leading technical teams. Directed the 1,000-interview pilot.'],
  ['robert-metz', 'Robert Metz', 'Project Manager, Germany', 'Looks after German clients, AÜG and GDPR. MBA student at the University of Hamburg.'],
  ['melkon-hovhannisyan', 'Melkon Hovhannisyan', 'CTO', 'WorldSkills champion in Web Technologies. Builds the matching engine.'],
  ['hrachya-yeghiazaryan', 'Hrachya Yeghiazaryan', 'Digital Product and UX', 'Founder and product designer. First investor in the pilot.'],
  ['utz-dornberger', 'Prof. Dr. Utz Dornberger', 'Mentor, Leipzig University', 'Director of the SEPT Competence Center and the SMILE start-up initiative.'],
];

// Homepage: the platform in brief, and the matching model from the business plan (figure 1).
const FEATURES = [
  ['team', 'Team management', 'Add, organise and reallocate your team with ease.'],
  ['cpu', 'Smart matching', 'Find projects or talents with percentage-based recommendations.'],
  ['msg', 'Dedicated chats', 'A separate chat for every request and talent.'],
  ['bank', 'Dual marketplace', 'Searching for projects or talents, you find everything in one place.'],
  ['chat', 'Working board', 'Track received, sent and rejected bids in one view.'],
  ['check', 'Roles for your staff', 'Separate areas for admins, recruiters and sales managers.'],
];
const DIFF = [
  ['ps', 'Not a search engine', 'We go beyond keywords to understand context and intent.'],
  ['bars', 'Meritocratic and neutral', 'Ranking cannot be bought. Best technical fit, always.'],
  ['team', 'B2B staff-sharing model', 'Developers remain employed by partner companies.'],
  ['lock', 'Accountability at corporate level', 'The partner company answers for quality and delivery.'],
  ['pin', 'Global reach', '200+ registered companies.'],
];
TALENTS.sort((a, b) => !!b.photo - !!a.photo); // people with a photo first
