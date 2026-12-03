// A student's Classes page is the same week as the teacher's (2026-12-03):
// days across, bell periods down, each class in every cell it meets, with the
// teacher's name. A class canceled this week is struck through with the
// reason. None of the teacher's tools appear: no register outlines or
// counts, no attendance / edit / hide / delete buttons, no "Add class".
//
// Drives the real page against a stubbed database, as a student:
//   1. the week: days, periods, cells, teacher names, lunch band
//   2. a canceled class on its day only, with the reason
//   3. nothing a teacher would use
//   4. Today narrows it to today's column
//   5. closed and withdrawn classes are still reachable as cards
//
// Run:  python -m http.server 8780 &   then   node debug-tools/student-week.mjs
// (PORTAL_BASE overrides http://localhost:8780.) Invented names only.

let chromium;
for (const spec of [process.env.PLAYWRIGHT_MODULE, 'playwright', 'playwright-core',
  '/opt/node22/lib/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(spec)); break; } catch (_) { /* next */ }
}
if (!chromium) { console.error('Needs Playwright: npm i -g playwright'); process.exit(2); }

const { existsSync } = await import('node:fs');
const executablePath = [process.env.PAGES_CHROME, '/opt/pw-browsers/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean).find(p => existsSync(p));
const BASE = process.env.PORTAL_BASE || 'http://localhost:8780';

let pass = 0, fail = 0;
const ok = (label, cond, detail) => { if (cond) { pass++; console.log(`    ok   ${label}`); }
  else { fail++; console.log(`  FAIL   ${label}${detail ? '\n         ' + detail : ''}`); } };

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const errors = [];

async function boot({ day = 'all' } = {}) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  page.on('pageerror', e => errors.push(String(e.message)));
  await page.route('https://**', r => r.abort());
  await page.goto(`${BASE}/portal/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.app, null, { timeout: 15000 });
  await page.evaluate(async (day) => {
    const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const wed = new Date(mon); wed.setDate(mon.getDate() + 2);
    const T = {
      grade_bands: [{ code: 'g7', label: 'Grade 7', sort_order: 1 }],
      // Tidepools Mon/Wed/Fri P1, Fractions Lab every weekday P2,
      // Clay Studio Tue/Thu P3; Choir has no timetable.
      class_schedule: [
        ...[1, 3, 5].map(d => ({ class_id: 'c1', day_of_week: d, period: 1 })),
        ...[1, 2, 3, 4, 5].map(d => ({ class_id: 'c2', day_of_week: d, period: 2 })),
        ...[2, 4].map(d => ({ class_id: 'c3', day_of_week: d, period: 3 })),
      ],
      schedule_blocks: [
        { block_key: 'p1', label: 'Period 1', period: 1, day_of_week: null, starts_at: '08:30', ends_at: '09:15', omitted: false, sort_order: 1 },
        { block_key: 'p2', label: 'Period 2', period: 2, day_of_week: null, starts_at: '09:20', ends_at: '10:05', omitted: false, sort_order: 2 },
        { block_key: 'lunch', label: 'Lunch', period: null, day_of_week: null, starts_at: '10:05', ends_at: '10:35', omitted: false, sort_order: 3 },
        { block_key: 'p3', label: 'Period 3', period: 3, day_of_week: null, starts_at: '10:40', ends_at: '11:25', omitted: false, sort_order: 4 },
      ],
    };
    const q = (tb) => {
      const api = new Proxy({}, { get: (_, k) => {
        if (k === 'then') return (res, rej) => Promise.resolve({ data: JSON.parse(JSON.stringify(T[tb] || [])), error: null }).then(res, rej);
        return () => api;
      } });
      return api;
    };
    const A = window.app;
    A.auth = A.auth || {};
    A.auth.supabase = { from: q, rpc: () => Promise.resolve({ data: null, error: null }) };
    A.userInfo = { user: { id: 's1' }, profile: { id: 's1', user_type: 'student', first_name: 'Wren' } };
    A._gradeBands = T.grade_bands;
    const base = { grade_band: 'g7', status: 'active', enrollment_status: 'active' };
    A.classes = [
      { ...base, id: 'c1', name: 'Tidepools', subject: 'Science', teacher_name: 'Ms Alder', secondary_teacher_name: 'Mr Brook' },
      { ...base, id: 'c2', name: 'Fractions Lab', subject: 'Math', teacher_name: 'Mr Fenn' },
      { ...base, id: 'c3', name: 'Clay Studio', subject: 'Art', teacher_name: 'Ms Gale' },
      { ...base, id: 'c4', name: 'Choir', subject: 'Music', teacher_name: 'Mr Hart' },
      { ...base, id: 'c5', name: 'Old Botany', subject: 'Science', status: 'closed', teacher_name: 'Ms Alder' },
      { ...base, id: 'c6', name: 'Left Latin', subject: 'Language', enrollment_status: 'archived', teacher_name: 'Mr Ivy' },
    ];
    // Fractions Lab canceled on Wednesday this week.
    A._studentCanceled = [{ class_id: 'c2', date: ymd(wed), period: 2, cancel_reason: 'Field trip' }];
    A.classFilterDay = day; A.classFilterSubject = 'all'; A.classFilterGrade = 'all';
    A.showClosedClasses = false; A.showWithdrawnClasses = false;
    await A.loadClassDays();
    A.showSection('classes');
    // Through the page's own control: opening Classes reloads the saved filters.
    A.setClassFilterDay(day);
  }, day);
  await page.waitForTimeout(400);
  return page;
}

// The week as data: column headers, and each cell's text by (row label, day).
const readWeek = page => page.evaluate(() => {
  const el = document.getElementById('classes-content');
  const grid = [...el.querySelectorAll('div')].find(d => (d.style.gridTemplateColumns || '').includes('repeat('));
  if (!grid) return null;
  const kids = [...grid.children];
  const cols = Number(grid.style.gridTemplateColumns.match(/repeat\((\d+)/)[1]);
  const heads = kids.slice(1, 1 + cols).map(k => k.textContent.replace(/\s+/g, ' ').trim());
  const rows = {};
  let i = 1 + cols;
  while (i < kids.length) {
    const label = kids[i].textContent.replace(/\s+/g, ' ').trim();
    const span = kids[i + 1] && /span/.test(kids[i + 1].style.gridColumn || '');
    if (span) { rows[label] = 'band'; i += 2; continue; }
    rows[label] = kids.slice(i + 1, i + 1 + cols).map(k => k.textContent.replace(/\s+/g, ' ').trim());
    i += 1 + cols;
  }
  return { heads, rows, html: el.innerHTML, text: el.innerText };
});

// ======================================================================
console.log('\n1. The week\n');
{
  const page = await boot();
  const w = await readWeek(page);
  ok('a week grid, not a card grid', !!w, w ? '' : 'no grid');
  if (w) {
    const days = w.heads.map(h => h.replace(/Today/, '').trim());
    ok('Monday to Friday across', JSON.stringify(days) === JSON.stringify(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']), days.join(','));
    const p1 = Object.entries(w.rows).find(([k]) => k.startsWith('Period 1'));
    const p3 = Object.entries(w.rows).find(([k]) => k.startsWith('Period 3'));
    ok('periods down with their times', !!p1 && /8:30/.test(p1[0]), Object.keys(w.rows).join(' | '));
    ok('Tidepools on Mon, Wed, Fri only', p1 && /Tidepools/.test(p1[1][0]) && !p1[1][1] && /Tidepools/.test(p1[1][2]) && !p1[1][3] && /Tidepools/.test(p1[1][4]), JSON.stringify(p1 && p1[1]));
    ok('Clay Studio on Tue and Thu', p3 && /Clay Studio/.test(p3[1][1]) && /Clay Studio/.test(p3[1][3]) && !p3[1][0], JSON.stringify(p3 && p3[1]));
    ok('lunch shows as a band', Object.entries(w.rows).some(([k, v]) => /Lunch/.test(k) && v === 'band'));
    ok('both teachers on a co-taught class', p1 && /Ms Alder & Mr Brook/.test(p1[1][0]), p1 && p1[1][0]);
    ok('a class with no timetable is still there', /No day set/.test(w.text) && /Choir/.test(w.text));
  }
  // A picture of the week (SHOT=path). The signed-out page keeps the app
  // hidden, so the pane's markup is shown on its own, with the page's styles.
  if (process.env.SHOT) {
    await page.evaluate(() => {
      const html = document.getElementById('classes-content').innerHTML;
      document.body.innerHTML = `<div style="padding: 16px; max-width: 1180px;">${html}</div>`;
    });
    await page.screenshot({ path: process.env.SHOT, fullPage: true });
  }
  await page.close();
}

// ======================================================================
console.log('\n2. A canceled class\n');
{
  const page = await boot();
  const w = await readWeek(page);
  const p2 = w && Object.entries(w.rows).find(([k]) => k.startsWith('Period 2'));
  ok('Wednesday says canceled, with the reason', p2 && /Canceled: Field trip/.test(p2[1][2]), JSON.stringify(p2 && p2[1]));
  ok('the other days do not', p2 && [0, 1, 3, 4].every(i => !/Canceled/.test(p2[1][i])));
  const struck = await page.evaluate(() => [...document.querySelectorAll('#classes-content .class-card')]
    .filter(c => /line-through/.test(c.innerHTML)).length);
  ok('and only that one is struck through', struck === 1, 'struck ' + struck);
  await page.close();
}

// ======================================================================
console.log('\n3. Nothing a teacher would use\n');
{
  const page = await boot();
  const w = await readWeek(page);
  ok('no attendance, progress, hide, edit or delete buttons', w && !/📋|📈|🙈|✏️|🗑️/.test(w.html));
  ok('no "Add class" in a free period', w && !/Add class/.test(w.html));
  ok('no attendance counts or outlines', w && !/👥|Attendance taken|Attendance not taken/.test(w.html));
  // A cell opens the class.
  const opened = await page.evaluate(() => {
    let got = null; const orig = app.openClass; app.openClass = id => { got = id; };
    const card = [...document.querySelectorAll('#classes-content .class-card')].find(c => /Clay Studio/.test(c.textContent));
    card && card.click(); app.openClass = orig; return got;
  });
  ok('a cell opens its class', opened === 'c3', opened);
  await page.close();
}

// ======================================================================
console.log('\n4. Today\n');
{
  const page = await boot({ day: 'today' });
  const dow = new Date().getDay();
  const text = await page.evaluate(() => document.getElementById('classes-content').innerText);
  if (dow === 0 || dow === 6) {
    ok('a weekend says nothing is on today', /No Classes Today/.test(text), text.slice(0, 200));
  } else {
    const w = await readWeek(page);
    ok('only today\'s column', w && w.heads.length === 1 && /Today/.test(w.heads[0]), w && w.heads.join(','));
    ok('  with Fractions Lab in it', w && /Fractions Lab/.test(w.text));
  }
  await page.close();
}

// ======================================================================
console.log('\n5. Closed and withdrawn classes\n');
{
  const page = await boot();
  await page.evaluate(() => { app.showClosedClasses = true; app.renderClasses(); });
  let text = await page.evaluate(() => document.getElementById('classes-content').innerText);
  ok('closed classes show below the week when asked', /Old Botany/.test(text) && /Closed classes/.test(text));
  await page.evaluate(() => { app.showClosedClasses = false; app.showWithdrawnClasses = true; app.renderClasses(); });
  text = await page.evaluate(() => document.getElementById('classes-content').innerText);
  ok('withdrawn classes are still cards', /Left Latin/.test(text) && !/Tidepools/.test(text));
  await page.close();
}

await browser.close();
const ours = errors.filter(e => !/supabase|fetch|network|Failed to/i.test(e));
ok('no page errors', ours.length === 0, ours.join(' | '));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
