// Генератор публичного REST API Tandau (статические JSON-файлы в /api/v1).
// Запуск из корня сайта:  python3 -m http.server 8130 &   затем   node tools/build-api.js
// Берёт данные прямо из index.html (профессии, вузы, предметы ЕНТ, тесты), поэтому API всегда совпадает с сайтом.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'api', 'v1');
const BASE = 'https://aidonama.github.io/api/v1';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8130/index.html');
  await page.waitForTimeout(500);
  const data = await page.evaluate(() => ({
    domains: Object.entries(DOMAINS).map(([id, name]) => ({ id, name })),
    professions: PROFS.map(p => ({
      id: p.id, name: p.name, aliases: p.aliases, domains: p.w, strengths: p.st,
      entSubjects: p.ent, schoolSubjects: p.sch, description: p.desc, duties: p.duties,
      skills: p.skills, programs: p.programs, jobs: p.jobs, growth: p.growth
    })),
    universities: UNIS.map(u => ({ id: u.id, name: u.name, city: u.city, site: u.site, professions: u.profs, admission: u.adm, grants: u.grant })),
    entSubjects: Object.entries(ENT).map(([id, b]) => ({ id, name: b.name, kind: b.kind === 'mand' ? 'mandatory' : 'profile', questions: (b.qs || []).length })),
    tests: Object.fromEntries(Object.entries(TESTS).map(([id, tst]) => [id, {
      id, type: tst.type, questions: tst.qs.map((q, i) => {
        const o = { n: i + 1, ru: q.ru, kk: q.kk };
        if (q.d) o.domain = q.d; if (q.s) o.strength = q.s; if (q.ax) { o.axis = q.ax; o.a = q.a; o.b = q.b; }
        return o;
      })
    }]))
  }));
  await browser.close();

  const write = (rel, obj) => {
    const f = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(obj, null, 2) + '\n');
  };
  const meta = { api: 'Tandau REST API', version: 'v1', generatedAt: new Date().toISOString() };

  write('domains.json', { ...meta, count: data.domains.length, items: data.domains });
  write('professions.json', { ...meta, count: data.professions.length,
    items: data.professions.map(p => ({ id: p.id, name: p.name, domains: p.domains, entSubjects: p.entSubjects, url: `${BASE}/professions/${p.id}.json` })) });
  data.professions.forEach(p => write(`professions/${p.id}.json`, { ...meta, item: { ...p,
    universities: data.universities.filter(u => u.professions.includes(p.id)).map(u => ({ id: u.id, name: u.name, city: u.city, url: `${BASE}/universities/${u.id}.json` })) } }));
  write('universities.json', { ...meta, count: data.universities.length,
    items: data.universities.map(u => ({ id: u.id, name: u.name, city: u.city, site: u.site, url: `${BASE}/universities/${u.id}.json` })) });
  data.universities.forEach(u => write(`universities/${u.id}.json`, { ...meta, item: u }));
  write('ent-subjects.json', { ...meta, count: data.entSubjects.length, items: data.entSubjects });
  write('tests.json', { ...meta, items: Object.values(data.tests).map(t => ({ id: t.id, type: t.type, questions: t.questions.length, url: `${BASE}/tests/${t.id}.json` })) });
  Object.values(data.tests).forEach(t => write(`tests/${t.id}.json`, { ...meta, item: t }));
  write('index.json', { ...meta, docs: 'https://aidonama.github.io/api.html', endpoints: {
    domains: `${BASE}/domains.json`, professions: `${BASE}/professions.json`, profession: `${BASE}/professions/{id}.json`,
    universities: `${BASE}/universities.json`, university: `${BASE}/universities/{id}.json`,
    entSubjects: `${BASE}/ent-subjects.json`, tests: `${BASE}/tests.json`, test: `${BASE}/tests/{id}.json`,
    me: 'GET https://firestore.googleapis.com/v1/projects/tandau1-94fc9/databases/(default)/documents/users/{uid}  (Authorization: Bearer <Firebase ID token>)',
    users: 'GET https://firestore.googleapis.com/v1/projects/tandau1-94fc9/databases/(default)/documents/users  (только администратор)'
  } });
  console.log('API готово:', data.professions.length, 'профессий,', data.universities.length, 'вузов,', data.entSubjects.length, 'предметов ЕНТ');
})();
