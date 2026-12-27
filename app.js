{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const opts = (list, sel) => list.map(o => `<option${o === sel ? ' selected' : ''}>${esc(o)}</option>`).join('');

/* ---------- state, kept in this browser only ---------- */
const KEY = 'itstaffing-beta-3';
const fresh = () => JSON.parse(JSON.stringify({ talents: TALENTS, projects: PROJECTS, bids: BIDS, staff: STAFF, company: COMPANIES[0], me: 'Mariam A.', fav: [], pick: '', offer: '' }));
let S = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.bids) S = s; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const ui = { side: 'sales', tab: 'in', open: {}, chat: null, chatTab: 'in', list: false, form: { talents: { skills: {} }, projects: { skills: {} }, companies: {} }, used: { talents: {}, projects: {}, companies: {} } };

const talent = id => S.talents.find(t => t.id === id), project = id => S.projects.find(p => p.id === id);
const company = id => id === ME ? S.company : COMPANIES.find(c => c.id === id);
const mine = list => list.filter(x => x.company === ME), others = list => list.filter(x => x.company !== ME);
const money = n => n == null ? 'TBD' : `€${n}/hr`;
const newId = p => p + Date.now().toString(36);
const day = ago => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
const when = b => b.at ? new Date(b.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : day(b.ago || 0);
const initials = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);

/* ---------- matching (simplified for the beta: rules, not the CSM engine) ---------- */
const ALIAS = { cpp: 'C++', postgres: 'PostgreSQL', postgresql: 'PostgreSQL', node: 'Node.js', nodejs: 'Node.js', 'node.js': 'Node.js', react: 'React', reactjs: 'React', 'react.js': 'React', ts: 'TypeScript', typescript: 'TypeScript', js: 'JavaScript', javascript: 'JavaScript', k8s: 'Kubernetes', kubernetes: 'Kubernetes', aws: 'AWS', python: 'Python', mongo: 'MongoDB', mongodb: 'MongoDB', flutter: 'Flutter', kafka: 'Kafka', linux: 'Linux', terraform: 'Terraform' };
const readSkills = txt => Object.fromEntries(txt.split(',').map(s => s.trim()).filter(Boolean).map(s => {
  const m = s.match(/^(.*?)[\s:]+(\d+)\s*y?$/i), n = (m ? m[1] : s).trim();
  return [ALIAS[n.toLowerCase()] || n, m ? +m[2] : 1];
}));
function match(t, p) {
  const need = Object.entries(p.skills), near = (a, b) => Math.max(0, 1 - Math.max(0, b - a) * .4);
  const parts = {
    Skills: need.length ? need.reduce((s, [k, y]) => s + Math.min(1, (t.skills[k] || 0) / Math.max(1, y)), 0) / need.length : 1,
    Language: Math.max(0, 1 - Math.max(0, LANGS.indexOf(p.english) - LANGS.indexOf(t.english)) * .2),
    Experience: Math.min(1, t.years / Math.max(1, p.years)),
    Level: near(LEVELS.indexOf(t.level), LEVELS.indexOf(p.level)),
    Specialty: t.spec === p.spec ? 1 : 0,
  };
  const w = { Skills: .55, Language: .1, Experience: .15, Level: .1, Specialty: .1 };
  const total = Math.round(Object.keys(w).reduce((s, k) => s + parts[k] * w[k], 0) * 1000) / 10;
  const why = need.map(([k, y]) => t.skills[k] ? (t.skills[k] >= y ? `${k}: ${t.skills[k]} years, ${y} needed` : `${k}: ${t.skills[k]} years, below the ${y} needed`) : `${k}: not in the profile`);
  return { total, parts, why };
}
const tone = n => n >= 80 ? 'good' : n >= 50 ? 'fair' : 'low';
const ring = n => `<svg class="ring ${tone(n)}" viewBox="0 0 44 44" role="img" aria-label="Match ${n} percent"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="${n} 100"/><text x="22" y="26">${n}</text></svg>`;
const partRows = m => Object.entries(m.parts).map(([k, v]) => `<div class="part"><span>${k}:</span><b class="${tone(v * 100)}">${Math.round(v * 100)}%</b></div>`).join('');

/* ---------- manual search ---------- */
const YEARS = [1, 3, 5, 8, 10], SIZES = ['Up to 50 people', '51 to 100 people', 'More than 100 people'];
const allSkills = () => [...new Set([...S.talents, ...S.projects].flatMap(x => Object.keys(x.skills)))].sort((a, b) => a.localeCompare(b));
const choose = (k, id, l, list, any = 'Tap to select') => field(l, id, `<select id="${id}" data-f="${k}"><option value="">${any}</option>${list.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(ui.form[ui.view][k] ?? '') === String(v) ? ' selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`);
const fnum = (k, id, l, ph) => { const v = ui.form[ui.view][k]; return `<div><label class="sr" for="${id}">${l}</label><input id="${id}" type="number" min="0" max="999" data-f="${k}" placeholder="${ph}" value="${esc(v ?? '')}"></div>`; };
function manual(view, noun) {
  ui.view = view; const f = ui.form[view], co = view === 'companies';
  return `<form class="manual${ui.wide ? ' on' : ''}" data-form="manual" data-v="${view}"><button type="button" class="mtog" data-act="filters" aria-expanded="${!!ui.wide}">Manual Search ${icon('down')}</button><div class="mbody"><h2>Manual Search</h2><p>Use the filter for a more targeted search for a ${noun} suitable for a specific request and criteria.</p>` + (co
    ? choose('size', 'mSize', 'Team size', SIZES) + choose('country', 'mCountry', 'Select country', [...new Set(COMPANIES.filter(c => c.id !== ME).map(c => c.country))].sort()) + `<fieldset><legend>Company experience in years</legend><div class="pair">${fnum('min', 'mMin', 'Minimum years', 'Min')}${fnum('max', 'mMax', 'Maximum years', 'Max')}</div></fieldset>`
    : choose('spec', 'mSpec', 'Select specialty', SPECS) + choose('years', 'mYears', 'Select experience', YEARS.map(y => [y, `${y}+ years`])) + choose('level', 'mLevel', 'Select level', LEVELS) +
      `<fieldset><legend>Select skills</legend><label class="sr" for="mSkill">Skill</label><select id="mSkill"><option value="">Select from a list</option>${opts(allSkills())}</select><div class="pair"><div><label class="sr" for="mSkillY">Years with this skill</label><select id="mSkillY">${YEARS.map(y => `<option value="${y}">${y}+ yrs</option>`).join('')}</select></div><button type="button" class="btn sm ghost" data-act="addskill">Add</button></div><div class="picked">${Object.entries(f.skills).map(([k, y]) => `<button type="button" data-act="dropskill" data-v="${esc(k)}" aria-label="Remove ${esc(k)}">${esc(k)}: ${y}y. <span aria-hidden="true">×</span></button>`).join('') || '<span class="note">Added skills appear here.</span>'}</div></fieldset>` +
      `<fieldset><legend>Hourly rate in €</legend><div class="pair">${fnum('min', 'mMin', 'Minimum rate', 'Min')}${fnum('max', 'mMax', 'Maximum rate', 'Max')}</div></fieldset>` + (view === 'talents' ? `<label class="chk"><input type="checkbox" id="mFav" data-f="fav"${f.fav ? ' checked' : ''}>Favourites only</label>` : '')) +
    `</div><div class="mfoot"><button type="button" class="link" data-act="clearform">Clear form</button><button class="btn sm black">${icon('mag')}Search ${noun}</button></div></form>`;
}
// lo/hi: hourly rate range of the talent or project
const fits = (x, f, lo, hi) => (!f.spec || x.spec === f.spec) && (!f.years || x.years >= +f.years) && (!f.level || x.level === f.level) && (!f.min || hi >= +f.min) && (!f.max || lo <= +f.max) && Object.entries(f.skills || {}).every(([k, y]) => (x.skills[k] || 0) >= y);

/* ---------- icons ---------- */
const I = {
  chat: 'M4 5h16v12H9l-5 4zM8 9h8M8 13h5', msg: 'M12 4a8 8 0 1 1-4 15l-4 1 1-4a8 8 0 0 1 7-12M8.5 12h0M12 12h0M15.5 12h0', ps: 'M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M3 20c0-4 3-6 7-6M16 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18.5 18.5 21 21',
  clip: 'M8 5H5v16h14V5h-3M9 3h6v4H9z', bank: 'M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18', team: 'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M2.5 20c0-4 3-5.5 6.5-5.5s6.5 1.5 6.5 5.5M16 5a3.5 3.5 0 0 1 0 7M18 14.5c2.5.7 3.5 2.5 3.5 5.5', check: 'M10 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M3.5 20c0-4 3-5.5 6.5-5.5M14 18l2.5 2.5L21 15',
  pin: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11M12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4', bag: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18', bars: 'M5 20v-5h3v5zM10.5 20V10h3v10zM16 20V5h3v15z', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4l3 2', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v1.5', cpu: 'M7 7h10v10H7zM10 10h4v4h-4zM9 7V3M15 7V3M9 21v-4M15 21v-4M7 9H3M7 15H3M21 9h-4M21 15h-4', mark: 'M7 4h10v16l-5-4-5 4z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 20c0-4 3-6 7-6s7 2 7 6z', down: 'M7 10l5 5 5-5', mag: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 21 21', glass: 'M7 4h10M7 20h10M8 4c0 5 8 6 8 16M16 4c0 5-8 6-8 16', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', rows: 'M4 6h16M4 12h16M4 18h16', star: 'M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const fact = (i, t) => `<li>${icon(i)}<span>${esc(t)}</span></li>`;
const facts = t => `<ul class="facts">${fact('pin', t.country)}${fact('cal', t.years + ' years exp.')}${fact('bag', t.spec)}${fact('bars', t.level)}${fact('clock', t.type)}</ul>`;
const face = (t, cls = 'lock') => `<span class="${cls}${t.photo ? ' pic' : ''}">${t.photo ? `<img src="img/${t.photo}.jpg" alt="">` : icon(t.company === ME ? 'user' : 'lock')}</span>`;
const chips = s => `<div class="chips">${Object.entries(s).map(([k, y]) => `<span>${esc(k)}: ${y}y.</span>`).join('')}</div>`;
const head = (t, p, extra = '') => `<div class="head"><div><h1>${esc(t)}</h1><p>${p}</p></div>${extra}</div>`;
const empty = (t, link = '') => `<div class="empty"><p>${t}</p>${link}</div>`;
const field = (l, id, inner) => `<div class="field"><label for="${id}">${l}</label>${inner}</div>`;

/* ---------- platform navigation ---------- */
const NAV = [['board', 'Working Board', 'chat'], ['messages', 'Messages', 'msg'], 0, ['talents', 'Find Talents', 'ps'], ['projects', 'Find Projects', 'clip'], ['companies', 'Companies', 'bank'], 0, ['mytalent', 'My Talents', 'check'], ['myprojects', 'My Projects', 'clip'], ['mycompany', 'My Company', 'bank'], ['staff', 'My Staff', 'team']];
const PARENT = { talent: 'talents', request: 'talents', apply: 'projects' };
const unread = side => S.bids.some(b => b.dir === 'in' && b.status === 'new' && (!side || b.side === side));
const side = cur => $('#side').innerHTML = NAV.map(n => n ? `<a href="#${n[0]}"${n[0] === cur ? ' aria-current="page"' : ''}>${icon(n[2])}<span>${n[1]}</span>${n[0] === 'board' && unread() ? '<i class="dot"><span class="sr">New applications</span></i>' : ''}</a>` : '<hr>').join('');

/* ---------- views ---------- */
const rowFacts = t => `<dl><div><dt>Speciality</dt><dd>${esc(t.spec)}</dd></div><div><dt>Location</dt><dd>${esc(t.country)}</dd></div><div><dt>Experience</dt><dd>${t.years} years exp.</dd></div><div><dt>Level</dt><dd>${t.level}</dd></div><div><dt>Rate</dt><dd>${money(t.rate)}</dd></div></dl>`;
const sideTabs = () => `<div class="tabs" role="group" aria-label="Your role">${[['sales', 'As a Sales Manager'], ['recruiter', 'As a Recruiter']].map(([k, l]) => `<button data-act="side" data-v="${k}" aria-pressed="${ui.side === k}">${l}${unread(k) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`;

const V = {
  board() {
    const list = S.bids.filter(b => b.side === ui.side && (ui.tab === 'no' ? b.status === 'no' : b.dir === ui.tab && b.status !== 'no'));
    const rec = ui.side === 'recruiter', key = b => rec ? b.project || 'none' : b.talent, groups = [...new Set(list.map(key))];
    const label = b => b.status === 'new' ? (b.dir === 'in' ? '<span class="badge">New offer</span>' : '<span class="badge wait">Waiting for reply</span>') : b.status === 'open' ? '<span class="badge talk">In conversation</span>' : '<span class="badge off">Rejected</span>';
    return head('Working Board', 'On the working board page, you can monitor incoming applications from other companies as well as the applications you have submitted.') + sideTabs() +
      `<div class="pills" role="group" aria-label="Applications">${[['in', 'Received bids'], ['out', 'Your bids'], ['no', 'Rejected bids']].map(([k, l]) => `<button data-act="tab" data-v="${k}" aria-pressed="${ui.tab === k}">${l}</button>`).join('')}</div>` +
      (groups.length ? groups.map((id, i) => {
        const t = rec ? null : talent(id), p = rec && project(id), bs = list.filter(b => key(b) === id), open = ui.open[id] ?? i === 0, name = rec ? p?.title || 'No specific project' : t.name;
        return `<div class="bid"><div class="bidrow"><button class="tog" data-act="open" data-v="${id}" data-o="${open}" aria-expanded="${open}" aria-label="Applications for ${esc(name)}">${icon('down')}</button>${rec ? `<div class="who wide"><b class="blue">${esc(name)}</b><small>${p ? `Project rate: €${p.min}–${p.max}/hr` : 'Requests without a project'}</small></div>` : `${face(t, 'av')}<div class="who"><b>${esc(t.name)}</b><a href="#talent-${id}">View profile</a></div>
          ${rowFacts(t)}`}${label(bs[0])}</div>` +
          (open ? bs.map(b => { const c = company(b.company); return `<div class="offer"><div class="from"><span class="sq">${esc(c.name[0])}</span><div><b>${esc(c.name)}</b><small>${esc(c.country)}${b.project && !rec ? `. For: ${esc(project(b.project)?.title)}` : ''}</small></div><time>${when(b)}</time></div>
            <div class="body"><p class="p"><b>${b.dir === 'in' ? esc(b.person) : 'You'}</b> <small>${b.dir === 'in' ? esc(b.role) : esc(S.company.name)}</small></p><p>${esc(b.msg) || 'No message.'}</p>${rec ? `<div class="prop">${face(talent(b.talent), 'av')}<div class="who"><b>${esc(talent(b.talent).name)}</b><a href="#talent-${b.talent}">View profile</a></div>${b.project ? ring(match(talent(b.talent), project(b.project)).total) : ''}${rowFacts(talent(b.talent))}</div>` : ''}<div class="terms"><dl><div><dt>Duration</dt><dd>${esc(b.duration)}</dd></div><div><dt>Job type</dt><dd>${esc(b.type)}</dd></div><div><dt>Offer</dt><dd><b>${money(b.offer)}</b></dd></div></dl>
            <div class="row">${b.status === 'new' && b.dir === 'in' ? `<button class="btn sm" data-act="yes" data-v="${b.id}">Interested</button><button class="btn sm ghost" data-act="no" data-v="${b.id}">Not interested</button>` : b.status === 'open' ? `<button class="btn sm" data-act="chat" data-v="${b.id}">Open chat</button>` : b.status === 'no' ? `<button class="btn sm ghost" data-act="back" data-v="${b.id}">Move back</button>` : `<button class="btn sm ghost" data-act="cancel" data-v="${b.id}">Withdraw</button>`}</div></div></div></div>`; }).join('') : '') + '</div>';
      }).join('') : empty(ui.tab === 'no' ? 'No rejected bids.' : ui.tab === 'out' ? 'You have not sent any applications in this role yet.' : 'No new applications.', ui.tab === 'out' ? `<a class="btn sm" href="#${ui.side === 'sales' ? 'projects' : 'talents'}">${ui.side === 'sales' ? 'Find projects' : 'Find talents'}</a>` : ''));
  },

  messages() {
    const all = S.bids.filter(b => b.side === ui.side && b.status === 'open'), cur = all.find(x => x.id === ui.chat);
    if (cur) ui.chatTab = cur.dir;
    const list = all.filter(b => b.dir === ui.chatTab), b = cur || list[0];
    let right = empty('Chats start when you or the other company accept an application.', '<a class="btn sm" href="#board">Go to the working board</a>');
    if (b) {
      const t = talent(b.talent), p = b.project && project(b.project), c = company(b.company);
      right = `<div class="ctx"><div class="from"><span class="sq">${esc(c.name[0])}</span><div><b>${esc(c.name)}</b><small>${esc(b.person)}</small></div></div><div class="lab"><h2>Talents</h2>${p ? `<button class="link" data-act="find" data-v="${p.id}">View project</button>` : ''}</div><div class="from">${face(t, 'av')}<div><b>${esc(t.name)}</b><small>${t.years} years exp.</small></div></div><div class="box">${p ? `<div class="part"><span>Matching:</span><b class="${tone(match(t, p).total)}">${match(t, p).total}%</b></div>` : ''}<div class="part"><span>Offer:</span><b>${money(b.offer)}</b></div></div><a href="#talent-${t.id}">View profile</a></div>
      <div class="chat"><div class="log" id="log">${(b.chat || []).length ? b.chat.map(m => `<div class="${m.me ? 'own' : ''}"><p>${esc(m.t)}</p>${m.at ? `<time>${new Date(m.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time>` : m.h ? `<time>${m.h}</time>` : ''}</div>`).join('') : `<div class="fresh"><h2>New chat created</h2><p>You can now write to ${esc(b.person)} at ${esc(c.name)}. In this beta nobody replies.</p></div>`}</div>
      <form data-form="send" data-v="${b.id}"><label class="sr" for="msgText">Message</label><textarea id="msgText" rows="2" placeholder="Type message" required></textarea><button class="btn sm">Send message</button></form></div>`;
    }
    return head('Messages', 'Talk to the other company about interviews, rates and start dates.') + sideTabs() +
      `<div class="msgs"><div class="list"><div class="pills" role="group" aria-label="Chats">${[['in', 'Received bids'], ['out', 'Your bids']].map(([k, l]) => `<button data-act="chattab" data-v="${k}" aria-pressed="${ui.chatTab === k}">${l}</button>`).join('')}</div>${list.map(x => `<button data-act="chat" data-v="${x.id}" aria-pressed="${x === b}"><b>${esc(x.project ? project(x.project).title : talent(x.talent).name)}</b><small>${esc(company(x.company).name)}, ${money(x.offer)}</small></button>`).join('') || '<p class="note">No chats here yet.</p>'}</div>${right}</div>`;
  },

  talents() {
    const p = project(S.pick), f = ui.used.talents;
    const list = others(S.talents).filter(t => !t.hidden && fits(t, f, t.rate, t.rate) && (!f.fav || S.fav.includes(t.id))).map(t => ({ t, m: p && match(t, p) }));
    if (p) list.sort((a, b) => b.m.total - a.m.total);
    return `<div class="find"><div><div class="panel"><h1>Machine Search</h1><p>Select the project you are looking for talents for, and the machine search algorithm will show you the most suitable talents on the platform in percentage terms.</p>
      <div class="field"><div class="lab"><label for="pick">Your projects</label>${p ? '<button class="link" data-act="clear">Clear</button>' : ''}</div><div class="msearch"><select id="pick" data-ch="pick"><option value="">Select your project</option>${mine(S.projects).map(x => `<option value="${x.id}"${x.id === S.pick ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select><span class="cpu">${icon('cpu')}</span></div></div></div>
      <div class="lab" id="results"><h2>Talents (${list.length})</h2><div class="view" role="group" aria-label="Layout"><button data-act="layout" data-v="grid" aria-pressed="${!ui.list}" aria-label="Grid">${icon('grid')}</button><button data-act="layout" data-v="list" aria-pressed="${ui.list}" aria-label="List">${icon('rows')}</button></div></div>
      <div class="cards${ui.list ? ' rows' : ''}">${list.map(({ t, m }) => card(t, m)).join('') || empty('No talent matches these filters.', '<button class="btn sm" data-act="clearform">Clear form</button>')}</div></div>${manual('talents', 'talent')}</div>`;
  },

  talent(id) {
    const t = talent(id); if (!t) return empty('This profile is no longer here.', '<a href="#talents">Find talents</a>');
    const own = t.company === ME, p = project(S.pick), m = p && !own && match(t, p), c = company(t.company);
    return `<a class="backlink" href="#${own ? 'mytalent' : 'talents'}">Back to ${own ? 'My Talents' : 'Find Talents'}</a><div class="profile"><div class="panel idc">${face(t)}${own || t.photo ? '' : '<small>The talent\'s photo is hidden</small>'}<h1>${esc(t.name)}</h1>${facts(t)}<p class="rate"><span>Rate</span><b>${money(t.rate)}</b></p><div class="from emp"><span class="sq">${esc(c.name[0])}</span><div><b>${esc(c.name)}</b><small>${[c.city, c.country].filter(Boolean).map(esc).join(', ')}</small></div></div>${own ? `<button class="btn ghost" data-act="deltalent" data-v="${t.id}">Remove from the platform</button>` : `<a class="btn" href="#request-${t.id}">Apply for this talent</a><button class="btn ghost" data-act="fav" data-v="${t.id}">${S.fav.includes(t.id) ? 'Remove favourite' : 'Select favourite'}</button>`}</div>
      <div><div class="panel"><h2>Summary</h2><p>${esc(t.about) || 'No description yet.'}</p><h2>Skills</h2>${chips(t.skills)}<h2>Languages</h2><div class="chips"><span>English: ${t.english}</span>${t.native ? `<span>${esc(t.native)}: Native</span>` : ''}</div>${t.signals?.length ? `<h2>What the experience shows</h2><ul class="ticks">${t.signals.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${t.best ? `<h2>Best project</h2><div class="best"><b>${esc(t.best[0])}</b><p>${esc(t.best[1])}</p></div>` : ''}</div>
      ${m ? `<div class="panel"><div class="lab"><h2>Match with ${esc(p.title)}</h2>${ring(m.total)}</div><div class="cols"><div>${partRows(m)}</div><ul class="ticks">${m.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div></div>` : own ? '' : '<div class="panel"><p>Choose one of your projects in <a href="#talents">Machine Search</a> to see how well this person fits.</p></div>'}
      ${own ? '' : `<div class="panel"><h2>Competency report</h2><p>After a technical interview, the AI assistant's report on technical coverage, correctness, problem solving and communication will appear here. This feature is in development.</p></div>`}</div></div>`;
  },

  request(id) {
    const t = talent(id); if (!t) return empty('This profile is no longer here.');
    return `<a class="backlink" href="#talent-${id}">Back to profile</a>` + head('Application for a talent', "When submitting an application for a talent, you can offer your own price or agree to the price set by the talent's manager. You can also leave the price open and agree on it in chat once the manager accepts your application.") +
      `<form data-form="request" data-v="${id}"><div class="cols"><div class="panel mini">${face(t)}<div><h2>${esc(t.name)}</h2>${facts(t)}</div></div><div><h2>Specify the duration and type of your offer</h2><p>The other company sees these details in your proposal.</p>${field('For which project', 'rProj', `<select id="rProj"><option value="">No specific project</option>${mine(S.projects).map(x => `<option value="${x.id}"${x.id === S.pick ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select>`)}<div class="cols">${field('Select the project duration', 'rDur', `<select id="rDur">${opts(DURATIONS, '1-3 months')}</select>`)}${field('Job type', 'rType', `<select id="rType">${opts(['Full Time', 'Part Time'], t.type)}</select>`)}</div></div></div>
      <div class="greybox"><h2>Indicate the rate you offer for this talent</h2><p>The company asks for ${money(t.rate)}. Tick TBD to agree on the rate later.</p><div class="row">${field('Hourly rate in €', 'rRate', `<input id="rRate" type="number" min="1" max="500" value="${t.rate}" required>`)}<label class="chk"><input id="rTbd" type="checkbox" data-ch="tbd">TBD</label></div></div>
      ${msgField('rMsg')}<p class="center"><button class="btn">Send your request</button></p></form>`;
  },

  projects() {
    const f = ui.used.projects, t = mine(S.talents).find(x => x.id === S.offer);
    const list = others(S.projects).filter(p => fits(p, f, p.min, p.max)).map(p => ({ p, m: t && match(t, p) }));
    if (t) list.sort((a, b) => b.m.total - a.m.total);
    return `<div class="find"><div><div class="panel"><h1>Machine Search</h1><p>Select the talent you are looking a project for, and the machine search algorithm will show you the most suitable projects on the platform in percentage terms.</p><div class="field"><div class="lab"><label for="offer">Your talents</label>${t ? '<button class="link" data-act="clearoffer">Clear</button>' : ''}</div><div class="msearch"><select id="offer" data-ch="offer"><option value="">Select your talent</option>${mine(S.talents).map(x => `<option value="${x.id}"${x.id === S.offer ? ' selected' : ''}>${esc(x.name)}, ${esc(x.spec)}</option>`).join('')}</select><span class="cpu">${icon('cpu')}</span></div></div></div>
      <h2 id="results">Projects (${list.length})</h2><div class="cards one">${list.map(({ p, m }) => projCard(p, m)).join('') || empty('No project matches these filters.', '<button class="btn sm" data-act="clearform">Clear form</button>')}</div></div>${manual('projects', 'project')}</div>`;
  },

  apply(id) {
    const p = project(id); if (!p) return empty('This project is no longer here.');
    const list = mine(S.talents).map(t => ({ t, m: match(t, p) })).sort((a, b) => (b.t.id === S.offer) - (a.t.id === S.offer) || b.m.total - a.m.total);
    return `<a class="backlink" href="#projects">Back to Find Projects</a>` + head('Apply for a Project', "You can adjust the rates at which you want to offer the selected talents for this project and attach a letter to the offer. We recommend prices that balance your talents' abilities with the project's budget.") +
      `<form data-form="apply" data-v="${id}"><div class="cols wide"><div class="greybox"><h2>${esc(p.title)}</h2>${facts(p)}<p>${esc(p.desc)}</p><p><b>Rate:</b> €${p.min}–${p.max} per hour</p></div><div><h2>Selected talents</h2><p>Choose who you want to offer.</p>${list.map(({ t, m }, i) => `<div class="pickrow"><label class="chk"><input type="checkbox" name="who" value="${t.id}"${i === 0 ? ' checked' : ''}>${face(t, 'av')}<span><b>${esc(t.name)}</b><small>${esc(t.level)}, ${money(t.rate)}</small></span></label>${ring(m.total)}<label class="rt"><span class="sr">Rate for ${esc(t.name)} in € per hour</span>€<input type="number" id="ar-${t.id}" min="1" max="500" value="${t.rate}"></label><label class="chk"><input type="checkbox" id="at-${t.id}">TBD</label></div>`).join('') || empty('Add someone to My Talents first.', '<a class="btn sm" href="#mytalent">My Talents</a>')}</div></div>${msgField('aMsg')}<p class="center"><button class="btn">Send application</button></p></form>`;
  },

  companies() {
    const f = ui.used.companies, q = (f.name || '').toLowerCase(), year = new Date().getFullYear();
    const size = c => { const n = parseInt(c.size); return SIZES[n <= 50 ? 0 : n <= 100 ? 1 : 2]; };
    const list = COMPANIES.filter(c => c.id !== ME && c.name.toLowerCase().includes(q) && (!f.size || size(c) === f.size) && (!f.country || c.country === f.country) && (!f.min || year - c.since >= +f.min) && (!f.max || year - c.since <= +f.max));
    const panel = manual('companies', 'company');
    return `<div class="find"><div><div class="panel"><h1>Companies</h1><p>Partner companies on the platform, what they do and who they can share.</p><form class="byname" data-form="manual" data-v="companies"><label class="sr" for="cq">Search by name</label><input id="cq" type="search" data-f="name" placeholder="Search by name" value="${esc(ui.form.companies.name ?? '')}"><button class="btn sm black">Search</button></form></div>
      <div class="cards one" id="results">${list.map(c => `<article class="comp"><div class="band"><div class="from"><span class="sq">${c.name[0]}</span><div><h2>${esc(c.name)}</h2><span>${icon('pin')}${c.city}, ${c.country}</span><span>${icon('star')}${c.stars} out of 5</span></div><span class="since">Founded in ${c.since}</span></div><p><span>${icon('check')}Talents: ${S.talents.filter(t => t.company === c.id).length}</span><span>${icon('clip')}Projects: ${S.projects.filter(p => p.company === c.id).length}</span><span>${icon('team')}Team: ${c.size}</span></p></div><p>${esc(c.focus)}</p></article>`).join('') || empty('No company matches these filters.', '<button class="btn sm" data-act="clearform">Clear form</button>')}</div></div>${panel}</div>`;
  },

  staff: () => `<div class="find"><div>` + head('My Staff', 'Colleagues who use the platform for your company.') + `<div class="panel">${S.staff.map((x, i) => `<div class="staffrow"><span class="av">${icon('user')}</span><b>${esc(i ? x.name : S.me)}</b><label class="sr" for="role${i}">Role of ${esc(x.name)}</label><select id="role${i}" data-ch="role" data-v="${i}">${opts(['Admin', 'Recruiter', 'Sales manager'], x.role)}</select>${i ? `<button class="link" data-act="delstaff" data-v="${i}">Remove</button>` : '<span class="note">You</span>'}</div>`).join('')}</div></div>
    <form class="manual on still" data-form="staff"><div class="mbody"><h2>Add new staff member</h2><p>Give access to your sales managers and recruiters.</p>${field('Name', 'sName', '<input id="sName" required maxlength="60">')}${field('Role', 'sRole', `<select id="sRole">${opts(['Recruiter', 'Sales manager', 'Admin'])}</select>`)}<div class="picked"><p><b class="blue">Recruiters</b> add projects, search for talents and review the applications they receive.</p><p><b class="blue">Sales managers</b> add talents, search for projects and send applications.</p></div></div><div class="mfoot"><span></span><button class="btn sm">Add colleague</button></div></form></div>`,

  mytalent: () => head('My Talents', 'On this page you can see the entire list of talents of your company. You can add a new talent, edit the visibility and also delete a profile.') + `<details class="panel"><summary>Add a talent</summary><form data-form="talent"><div class="cols">${field('First name and initial', 'tName', '<input id="tName" required maxlength="40" placeholder="Anna K.">')}${specFields('t')}${field('Rate in € per hour', 'tRate', '<input id="tRate" type="number" min="1" max="500" required>')}</div>${field('Skills with years, separated by commas', 'tSkills', '<input id="tSkills" required placeholder="React 5, Node 4, Postgres 3">')}${field('Short description', 'tAbout', '<textarea id="tAbout" rows="3" maxlength="400"></textarea>')}<button class="btn sm">Publish talent</button></form></details><div class="cards">${mine(S.talents).map(t => card(t)).join('') || empty('You have not added anyone yet.')}</div>`,

  myprojects: () => head('My Projects', 'On this page you can see the entire list of projects of your company. You can add, publish or remove a project.') + `<details class="panel"><summary>Add a project</summary><form data-form="project"><div class="cols">${field('Project title', 'pName', '<input id="pName" required maxlength="90" placeholder="Senior Python Developer">')}${specFields('p')}${field('Lowest rate in €', 'pMin', '<input id="pMin" type="number" min="1" max="500" required>')}${field('Highest rate in €', 'pMax', '<input id="pMax" type="number" min="1" max="500" required>')}${field('Duration', 'pDur', `<select id="pDur">${opts(DURATIONS, '3-6 months')}</select>`)}</div>${field('Must-have skills with years, separated by commas', 'pSkills', '<input id="pSkills" required placeholder="Python 5, AWS 3">')}${field('What the person will work on', 'pAbout', '<textarea id="pAbout" rows="3" maxlength="600"></textarea>')}<button class="btn sm">Publish project</button></form></details><div class="cards one">${mine(S.projects).map(p => projCard(p)).join('') || empty('No projects yet.')}</div>`,

  mycompany: () => { const c = S.company; return head('My Company', 'This is what partner companies see about you.') + `<form class="panel" data-form="company"><div class="cols">${field('Company name', 'cName', `<input id="cName" required maxlength="60" value="${esc(c.name)}">`)}${field('City', 'cCity', `<input id="cCity" value="${esc(c.city)}" maxlength="60">`)}${field('Country', 'cCountry', `<input id="cCountry" value="${esc(c.country)}" maxlength="60">`)}${field('Team size', 'cSize', `<input id="cSize" value="${esc(c.size)}" maxlength="30">`)}</div>${field('What you do', 'cFocus', `<textarea id="cFocus" rows="2" maxlength="300">${esc(c.focus)}</textarea>`)}<button class="btn sm">Save changes</button></form><div class="panel"><h2>Subscription</h2><p>€149 per month, no commission on hires. Payment is not connected in this beta.</p></div>`; },
};

const msgField = id => `<div class="field"><div class="lab"><label for="${id}">Text message (optional)</label><span class="note" data-count="${id}">400</span></div><textarea id="${id}" rows="4" maxlength="400" placeholder="Enter your comment or suggestion here (up to 400 characters)"></textarea></div>`;
const specFields = k => field('Country', k + 'Country', `<input id="${k}Country" required maxlength="50" value="Germany">`) + field('Speciality', k + 'Spec', `<select id="${k}Spec">${opts(SPECS)}</select>`) + field('Level', k + 'Level', `<select id="${k}Level">${opts(LEVELS, 'Senior')}</select>`) + field('Years of experience', k + 'Years', `<input id="${k}Years" type="number" min="0" max="50" required>`) + field('Job type', k + 'Type', `<select id="${k}Type">${opts(['Full Time', 'Part Time'])}</select>`) + field('English level', k + 'Eng', `<select id="${k}Eng">${opts(LANGS, 'B2')}</select>`);
const toggle = (x, noun) => `<button class="tgl" role="switch" aria-checked="${!x.hidden}" data-act="hide" data-v="${x.id}"><span>Show ${noun} in the search</span><i></i></button>`;
function projCard(p, m) {
  const own = p.company === ME;
  return `<article class="card proj"><header><h3>${esc(p.title)}</h3>${m ? ring(m.total) : ''}</header>${own ? '' : `<p class="co">${esc(company(p.company).name)}</p>`}<p>${esc(p.desc) || 'No description yet.'}</p><h4>Required Skills</h4>${chips(p.skills)}<ul class="facts flow">${fact('pin', p.country)}${fact('cal', p.years + ' years exp.')}${fact('clock', p.type)}${fact('bag', p.spec)}${fact('bars', p.level)}${fact('glass', p.duration || 'To be agreed')}${`<li class="money"><b>€${p.min}–${p.max}/hr</b></li>`}</ul><footer>${own ? toggle(p, 'project') : `<span class="apps">${S.bids.filter(b => b.project === p.id && b.dir === 'out').map(b => face(talent(b.talent), 'av')).join('') ? 'Applications from your company:' + S.bids.filter(b => b.project === p.id && b.dir === 'out').map(b => face(talent(b.talent), 'av')).join('') : ''}</span>`}${own ? `<span class="row"><button class="link" data-act="delproject" data-v="${p.id}">Remove</button><button class="btn sm" data-act="find" data-v="${p.id}">Find talents</button></span>` : `<a class="btn sm" href="#apply-${p.id}">Apply</a>`}</footer></article>`;
}
function card(t, m) {
  const own = t.company === ME, fav = S.fav.includes(t.id);
  return `<article class="card tal"><header><h3><a href="#talent-${t.id}">${esc(t.name)}</a></h3>${m ? `<button class="ringb" data-act="why" aria-label="Show why ${esc(t.name)} scores ${m.total} percent">${ring(m.total)}</button>` : ''}</header><div class="mid2">${face(t)}${facts(t)}</div>${chips(t.skills)}${own ? `<div class="own2"><p><span>Rate</span><b>${money(t.rate)}</b></p>${t.salary ? `<p><span>Salary (only your company sees this)</span><b>${money(t.salary)}</b></p>` : ''}</div><footer>${toggle(t, 'talent')}</footer>` : `<footer><span class="sq xs" title="${esc(company(t.company).name)}">${esc(company(t.company).name[0])}</span><b>${money(t.rate)}</b></footer>`}
  ${m ? `<div class="over" data-act="unwhy"><h4>Background percentage</h4><div>${partRows(m)}</div><button class="btn line" data-act="fav" data-v="${t.id}">${icon('mark')}${fav ? 'Remove favourite' : 'Select favourite'}</button><a class="btn" href="#talent-${t.id}">View talent profile</a></div>` : ''}</article>`;
}

/* ---------- routing ---------- */
function render(focus) {
  const h = location.hash.slice(1), [k, ...r] = h.split('-'), id = r.join('-');
  const inApp = Object.hasOwn(V, k);
  const reg = h === 'register';
  $('#home').hidden = inApp || reg; $('#signup').hidden = !reg; $('#app').hidden = !inApp;
  if (reg) { scrollTo(0, 0); return; }
  if (!inApp) { hero(); if (focus) { const el = h && h !== 'home' && document.getElementById(h); el ? el.scrollIntoView() : scrollTo(0, 0); } return; }
  side(PARENT[k] || k);
  $('#me').innerHTML = `<span class="sq">${esc(S.company.name[0])}</span><div><b>${esc(S.me)}</b><a href="#mycompany">${esc(S.company.name)}</a></div><a class="out" href="#home" aria-label="Back to the website" title="Back to the website"><svg class="i" viewBox="0 0 24 24"><path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/></svg></a>`;
  $('#view').innerHTML = V[k](id);
  const log = $('#log'); if (log) log.scrollTop = log.scrollHeight;
  if (focus) { scrollTo(0, 0); $('#view').focus({ preventScroll: true }); $('#side [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
}
const go = h => location.hash === '#' + h ? render(true) : location.hash = h;
let tt; const toast = m => { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 3200); };
const bid = id => S.bids.find(b => b.id === id);

/* ---------- actions ---------- */
const A = {
  side: v => { ui.side = v; ui.chat = null; }, tab: v => { ui.tab = v; },
  open: (v, el) => { ui.open[v] = el.dataset.o !== 'true'; },
  yes: v => { const b = bid(v); b.status = 'open'; b.chat ||= [{ me: false, t: b.msg }]; toast('Accepted. You can now chat.'); },
  no: v => { bid(v).status = 'no'; toast('Moved to Rejected bids'); }, back: v => { bid(v).status = 'new'; toast('Moved back'); },
  cancel: v => { S.bids = S.bids.filter(b => b.id !== v); toast('Application withdrawn'); },
  chat: v => { ui.chat = v; ui.side = bid(v).side; save(); if (location.hash !== '#messages') { go('messages'); return true; } },
  filters: () => { ui.wide = !ui.wide; },
  chattab: v => { ui.chatTab = v; ui.chat = null; },
  hide: v => { const t = talent(v) || project(v); t.hidden = !t.hidden; toast(t.hidden ? 'Removed from the search' : 'Visible in the search'); },
  clear: () => { S.pick = ''; }, clearoffer: () => { S.offer = ''; }, layout: v => { ui.list = v === 'list'; },
  addskill: () => { const k = $('#mSkill').value; if (!k) { toast('Choose a skill first'); return true; } ui.form[ui.view].skills[k] = +$('#mSkillY').value; },
  dropskill: v => { delete ui.form[ui.view].skills[v]; },
  clearform: () => { ui.form[ui.view] = ui.view === 'companies' ? {} : { skills: {} }; ui.used[ui.view] = {}; }, find: v => { S.pick = v; save(); go('talents'); return true; },
  fav: v => { const on = S.fav.includes(v); S.fav = on ? S.fav.filter(x => x !== v) : [...S.fav, v]; toast(on ? 'Removed from favourites' : 'Added to favourites'); },
  why: (v, el) => { $$('.card.open').forEach(c => c.classList.remove('open')); el.closest('.card').classList.add('open'); return true; },
  unwhy: (v, el) => { el.closest('.card').classList.remove('open'); return true; },
  delstaff: v => { S.staff.splice(+v, 1); toast('Colleague removed'); },
  deltalent: v => { S.talents = S.talents.filter(t => t.id !== v); S.bids = S.bids.filter(b => b.talent !== v); save(); toast('Talent removed'); go('mytalent'); return true; },
  delproject: v => { S.projects = S.projects.filter(p => p.id !== v); S.bids = S.bids.filter(b => b.project !== v); if (S.pick === v) S.pick = ''; toast('Project removed'); },
  reset: () => { S = fresh(); Object.assign(ui, { open: {}, chat: null, form: { talents: { skills: {} }, projects: { skills: {} }, companies: {} }, used: { talents: {}, projects: {}, companies: {} } }); toast('Sample data restored'); },
};
document.addEventListener('click', e => {
  const cpp = e.target.closest('[data-cpp]'); if (cpp) return cppShow(cpp.dataset.cpp);
  if (e.target.closest('a')) { const h = e.target.closest('a').getAttribute('href'); if (h === location.hash) { e.preventDefault(); render(true); } return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (!A[el.dataset.act](el.dataset.v, el)) { save(); render(); }
});
const CH = {
  pick: el => { S.pick = el.value; save(); }, offer: el => { S.offer = el.value; save(); },
  role: el => { S.staff[el.dataset.v].role = el.value; save(); toast('Role changed'); }, tbd: el => { $('#rRate').disabled = el.checked; return true; },
};
const keep = e => { const k = e.target.dataset.f; if (k) ui.form[ui.view][k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; };
document.addEventListener('change', e => { keep(e); const k = e.target.dataset.ch, id = e.target.id; if (k && !CH[k](e.target)) { render(); id && document.getElementById(id)?.focus(); } });
document.addEventListener('input', e => {
  const c = $(`[data-count="${e.target.id}"]`); if (c) c.textContent = 400 - e.target.value.length;
  keep(e);
});
const val = id => document.getElementById(id).value.trim();
const F = {
  register: () => { S.me = `${val('gFirst')} ${val('gLast')[0]}.`; Object.assign(S.company, { name: val('gComp'), country: val('gCountry'), city: '', since: +val('gYear'), focus: val('gSum') }); save(); go('mycompany'); toast('Your company is registered in this beta'); },
  manual: v => { ui.used[v] = JSON.parse(JSON.stringify(ui.form[v])); ui.wide = false; render(); $('#results').scrollIntoView({ block: 'start' }); },
  send: id => { const t = val('msgText'); if (!t) return; (bid(id).chat ||= []).push({ me: true, t, at: Date.now() }); save(); render(); $('#msgText').focus(); },
  request: id => { S.bids.unshift({ id: newId('b'), side: 'recruiter', dir: 'out', talent: id, project: val('rProj') || null, company: talent(id).company, person: 'the talent manager', duration: val('rDur'), type: val('rType'), offer: $('#rTbd').checked ? null : +val('rRate'), msg: val('rMsg'), status: 'new', at: Date.now() }); done('recruiter', val('rProj') || 'none'); },
  apply: id => {
    const who = $$('[name=who]:checked').map(x => x.value); if (!who.length) return toast('Choose at least one talent');
    const p = project(id), at = Date.now();
    who.forEach((t, i) => S.bids.unshift({ id: newId('b') + i, side: 'sales', dir: 'out', talent: t, project: id, company: p.company, person: 'the recruiter', duration: p.duration || 'To be agreed', type: p.type, offer: document.getElementById('at-' + t).checked ? null : +val('ar-' + t) || null, msg: val('aMsg'), status: 'new', at })); done('sales', who[0]);
  },
  staff: () => { S.staff.push({ name: val('sName'), role: val('sRole') }); save(); render(); toast('Colleague added'); },
  talent: () => { S.talents.push({ id: newId('t'), name: val('tName'), company: ME, ...common('t'), rate: +val('tRate'), about: val('tAbout'), signals: [] }); save(); render(); toast('Talent added'); },
  project: () => { const a = +val('pMin'), b = +val('pMax'); S.projects.push({ id: newId('p'), title: val('pName'), company: ME, ...common('p'), duration: val('pDur'), min: Math.min(a, b), max: Math.max(a, b), desc: val('pAbout') }); save(); render(); toast('Project published'); },
  company: () => { Object.assign(S.company, { name: val('cName'), city: val('cCity'), country: val('cCountry'), size: val('cSize'), focus: val('cFocus') }); save(); render(); toast('Changes saved'); },
};
const common = k => ({ country: val(k + 'Country'), spec: val(k + 'Spec'), level: val(k + 'Level'), years: +val(k + 'Years'), type: val(k + 'Type'), english: val(k + 'Eng'), skills: readSkills(val(k + 'Skills')) });
const done = (s, t) => { save(); ui.side = s; ui.tab = 'out'; ui.open = { [t]: true }; go('board'); toast('Application added to Your bids'); };
document.addEventListener('submit', e => { e.preventDefault(); F[e.target.dataset.form]?.(e.target.dataset.v); });
addEventListener('hashchange', () => render(true));

/* ---------- homepage ---------- */
const hero = () => {};
const show = (id, p) => card(talent0(id), match(talent0(id), p)), talent0 = id => TALENTS.find(t => t.id === id), vac = id => PROJECTS.find(p => p.id === id);
const still = (el, html) => { el.innerHTML = html; $$('button,a', el).forEach(x => x.tabIndex = -1); el.inert = true; };
still($('#heroCard'), card(talent0('ani')));
still($('#shotTalents'), `<div class="panel"><h3>Machine Search</h3><div class="msearch"><span class="fake">${esc(vac('devops').title)}</span><span class="cpu">${icon('cpu')}</span></div></div><div class="cards">${show('ani', vac('devops'))}${show('camille', vac('devops')).replace('card tal', 'card tal open')}</div>`);
still($('#shotProject'), `<div class="panel"><h3>Machine Search</h3><div class="msearch"><span class="fake">${face(talent0('selin'), 'av')}Karmina S., DevOps Engineering</span><span class="cpu">${icon('cpu')}</span></div></div>${projCard(vac('devops'), match(talent0('selin'), vac('devops')))}`);
$('#feat').innerHTML = FEATURES.map(([i, t, d]) => `<div>${icon(i)}<h3>${t}</h3><p>${d}</p></div>`).join('');
$('#diff').innerHTML = DIFF.map(([i, t, d]) => `<div>${icon(i)}<b>${t}</b><p>${d}</p></div>`).join('');
const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`, bar = (l, v, bad) => `<div class="meter${bad ? ' bad' : ''}"><span>${l}</span><b>${bad ? '−' : ''}${v}%</b><i style="--w:${v}%"></i></div>`;
$('#flow').innerHTML = [
  ['Data ingestion', '<p>Candidate data from several sources.</p><b>LinkedIn</b><p>Experience, skills, roles, achievements</p><b>GitHub</b><p>Repositories, code, contributions</p><b>Normalisation</b>' + li(['“cpp” becomes “C++”', 'Responsibilities and outcomes', 'How a skill was used'])],
  ['Candidate canonical profile', '<p>Keywords become context-rich signals. Example: senior C++ developer.</p>' + li(['Concurrency, memory management', 'Low-latency patterns', 'System design', 'Event-driven architecture', 'Domain evidence such as FinTech', 'Technical recency'])],
  ['Role intent specification', '<p>Company requirements as structured intent.</p><b>Domain</b><p>Low-latency financial systems</p><b>Architecture</b><p>Event-driven, streaming</p><b>Seniority</b><p>Ownership, system design depth</p><b>Must-haves</b><p>C++, Linux, Kafka, PostgreSQL</p><b>Nice-to-haves</b><p>gRPC, AWS, Kubernetes</p>'],
  ['Contextual Semantic Matching', '<p>Semantic retrieval finds candidates by meaning. Evidence-based reranking puts them in order.</p>' + bar('Domain fit', 95) + bar('Evidence density', 90) + bar('Technical recency', 85) + bar('Seniority confidence', 88) + bar('Penalties', 12, 1) + '<div class="final">Final CSM score<strong>91%</strong></div>'],
  ['Interview and analytical assistant', '<p>AI-supported interview analysis in real time.</p><b>AI competency report</b>' + li(['Technical coverage', 'Correctness', 'Problem solving', 'Communication', 'Behavioral signals']) + '<b>Privacy by design</b><p>Volatile memory, no video recording</p><span class="tag">In development</span>'],
].map(([t, h], i) => `<div><h3>${i + 1}. ${t}</h3><div>${h}</div></div>`).join('');
$('#pilotRows').innerHTML = PILOT.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td><b>${r[2]}</b></td></tr>`).join('');
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const words = ['IT Talents', 'IT Projects'], el = $('#swap'); let w = 0;
  setInterval(() => {
    if (document.hidden || $('#home').hidden) return;
    w = 1 - w; let n = 0; const go2 = setInterval(() => { el.textContent = words[w].slice(0, 3 + ++n); if (3 + n >= words[w].length) clearInterval(go2); }, 60);
  }, 4000);
}
$('#teamGrid').innerHTML = TEAM.map(([f, n, r, d]) => `<figure><div class="ph-${f}"><img src="img/${f}.png" alt="${n}" loading="lazy"></div><figcaption><b>${n}</b><span>${r}</span><p>${d}</p></figcaption></figure>`).join('');
render(true);
}
