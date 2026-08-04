const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(projectRoot, 'js/app.js'), 'utf8');

function createStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

function loadApp() {
  const localStorage = createStorage();
  const context = vm.createContext({
    console,
    Math,
    Date,
    Map,
    Set,
    window: { localStorage }
  });
  vm.runInContext(source, context, { filename: 'js/app.js' });
  return context.window.SBTI;
}

function middleAnswers(api) {
  return Object.fromEntries([
    ...api.questions.map(question => [question.id, question.options[Math.min(1, question.options.length - 1)].value]),
    [api.specialQuestions[0].id, 1]
  ]);
}

test('题库由 30 道核心题和 15 个双题维度组成', () => {
  const api = loadApp();
  assert.equal(api.questions.length, 30);
  assert.equal(api.dimensionOrder.length, 15);

  for (const dimension of api.dimensionOrder) {
    assert.equal(api.questions.filter(question => question.dim === dimension).length, 2, `${dimension} 应有两道题`);
  }
});

test('所有人格类型都有描述和可读取的插图', () => {
  const api = loadApp();
  const codes = [...api.normalTypes.map(type => type.code), 'DRUNK', 'HHHH'];
  assert.equal(new Set(codes).size, 27);

  for (const code of codes) {
    assert.ok(api.typeLibrary[code], `${code} 缺少人格描述`);
    assert.ok(api.typeImages[code], `${code} 缺少图片映射`);
    assert.ok(fs.existsSync(path.resolve(projectRoot, api.typeImages[code])), `${code} 的图片文件不存在`);
  }
});

test('完整的普通答案能得到有效人格结果', () => {
  const api = loadApp();
  const answers = middleAnswers(api);
  const order = [...api.questions.map(question => question.id), api.specialQuestions[0].id];

  assert.equal(api.isTestComplete(order, answers), true);
  const result = api.computeResult(answers);
  assert.ok(result.finalType.code);
  assert.equal(result.dimData.length, 15);
  assert.ok(result.posterImage);
  assert.ok(result.badge.includes('匹配'));
});

test('饮酒隐藏题可以稳定触发 DRUNK 人格', () => {
  const api = loadApp();
  const answers = {
    ...middleAnswers(api),
    drink_gate_q1: 3,
    drink_gate_q2: 2
  };
  const order = [...api.questions.map(question => question.id), api.specialQuestions[0].id];

  assert.equal(api.isTestComplete(order, answers), true);
  assert.equal(api.computeResult(answers).finalType.code, 'DRUNK');
});

test('答题会话可保存、恢复并过滤非法答案', () => {
  const api = loadApp();
  const session = api.createTestSession();
  assert.equal(api.saveTestSession(session.order, { q1: 2, q2: 99, unknown: 1 }), true);

  const restored = api.getTestSession();
  assert.equal(restored.answers.q1, 2);
  assert.equal(restored.answers.q2, undefined);
  assert.equal(restored.answers.unknown, undefined);
  assert.equal(restored.order.length, 31);
});
