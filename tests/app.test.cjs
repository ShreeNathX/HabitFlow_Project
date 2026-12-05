const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, 'index.html contains the app script');

function createApp({ confirm = () => false, fetchMock = () => Promise.reject(new Error('Unexpected network request')) } = {}) {
  const elements = new Map();
  const storage = () => {
    const values = new Map();
    return {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: key => values.delete(key),
      values
    };
  };
  const localStorage = storage();
  const sessionStorage = storage();
  const document = {
    hidden: false,
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, {
          id, value: '', textContent: '', innerHTML: '', disabled: false,
          style: {}, classList: { add() {}, remove() {}, toggle() {} },
          addEventListener() {}, reset() {}, scrollTop: 0
        });
      }
      return elements.get(id);
    },
    querySelectorAll: () => [],
    addEventListener() {}
  };
  const timers = [];
  const context = vm.createContext({
    document,
    localStorage,
    sessionStorage,
    window: { confirm },
    navigator: {},
    fetch: fetchMock,
    AbortController,
    console: { warn() {}, error() {}, info() {} },
    setTimeout: (callback, delay) => { timers.push({ callback, delay }); return timers.length; },
    clearTimeout() {},
    crypto: { randomUUID: () => 'test-id' }
  });
  const insert = `globalThis.__daymark = {state, dateKey, dayNum, daysFor, dayTask, generateWithAI, makePlan, removeGoal, render};`;
  const end = script.lastIndexOf('})();');
  assert.notEqual(end, -1, 'app script has an IIFE boundary');
  vm.runInContext(script.slice(0, end) + insert + script.slice(end), context);
  return { app: context.__daymark, context, elements, localStorage, sessionStorage, timers };
}

test('the deployed page includes its stylesheet and worker cache shell', () => {
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/pages.yml'), 'utf8');
  const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(html, /href="\.\/daymark\.css"/);
  assert.doesNotMatch(html, /data-view="today">Today <span>/);
  assert.match(workflow, /cp index\.html daymark\.css sw\.js manifest\.webmanifest _site\//);
  assert.match(worker, /"\.\/daymark\.css"/);
  assert.doesNotMatch(worker, /keys\.filter\(key => key !== CACHE/);
});

test('local date keys use the user’s local calendar date', () => {
  const { app } = createApp();
  assert.equal(app.dateKey(new Date(2026, 11, 6, 23, 45)), '2026-12-06');
});

test('a completed plan period shows an ended state and disables check-in', () => {
  const { app, elements } = createApp();
  const created = new Date();
  created.setDate(created.getDate() - 5);
  created.setHours(0, 0, 0, 0);
  const goal = { id: 'goal', name: 'Practice', days: 3, unit: 'days', minutes: 20, level: 'New to this', created: created.getTime() };
  app.state.goals = [goal];
  app.state.plan.goal = { days: Array.from({ length: 3 }, (_, i) => ({ day: i + 1, title: `Day ${i + 1}`, instructions: 'Practice', minutes: 20, verification: 'Note it' })) };
  app.render();
  assert.match(elements.get('taskTitle').textContent, /plan period has ended/i);
  assert.equal(elements.get('completeTask').disabled, true);
  assert.equal(app.dayNum(goal) > app.daysFor(goal), true);
});

test('goal deletion leaves saved data on cancel and removes it after confirmation', () => {
  let accepted = false;
  const { app } = createApp({ confirm: () => accepted });
  const goal = { id: 'goal', name: 'Practice', days: 1, unit: 'days', created: Date.now() };
  app.state.goals = [goal];
  app.state.plan.goal = { days: [] };
  app.state.done['goal|2026-12-06'] = true;
  app.removeGoal('goal');
  assert.equal(app.state.goals.length, 1);
  assert.ok(app.state.plan.goal);
  assert.ok(app.state.done['goal|2026-12-06']);
  accepted = true;
  app.removeGoal('goal');
  assert.equal(app.state.goals.length, 0);
  assert.equal(app.state.plan.goal, undefined);
  assert.equal(app.state.done['goal|2026-12-06'], undefined);
});

test('fallback plans vary across a full year for learning, fitness, and general goals', () => {
  const source = script.slice(script.indexOf('function kind(g)'), script.indexOf('function generate(g)'));
  const context = vm.createContext({});
  vm.runInContext(source + '\nglobalThis.dayTask = dayTask;', context);
  for (const name of ['learn Python', 'fitness training', 'paint with watercolors']) {
    const goal = { name, days: 365, minutes: 30, level: 'New to this' };
    const tasks = Array.from({ length: 365 }, (_, i) => context.dayTask(goal, i + 1));
    assert.equal(new Set(tasks.map(task => task.title)).size, 365, name);
    assert.ok(new Set(tasks.map(task => task.instructions)).size >= 53, name);
  }
});

test('a stalled Gemini request reaches the local fallback after its abort signal', async () => {
  const fetchMock = (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      const error = new Error('request timed out');
      error.name = 'AbortError';
      reject(error);
    }, { once: true });
  });
  const { app, context, sessionStorage } = createApp({ fetchMock });
  sessionStorage.setItem('daymark.geminiKey', 'synthetic-test-key');
  context.setTimeout = (callback, delay) => {
    if (delay === 30000) queueMicrotask(callback);
    return 1;
  };
  const plan = await app.makePlan({ id: 'goal', name: 'learn Python', days: 2, unit: 'days', minutes: 20, level: 'New to this' });
  assert.equal(plan.source, 'local');
  assert.equal(plan.days.length, 2);
});
