import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  computeResult,
  createTestSession,
  dimensionOrder,
  getTestSession,
  isTestComplete,
  normalTypes,
  questions,
  saveTestSession,
  specialQuestions,
  type Answers
} from './app';
import { typeImages, typeLibrary } from './app';

const projectRoot = resolve(import.meta.dirname, '..');

function createStorage(): Storage {
  const values = new Map<string, string>();

  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => values.delete(key),
    setItem: (key, value) => values.set(key, String(value))
  };
}

function middleAnswers(): Answers {
  return Object.fromEntries([
    ...questions.map(question => [question.id, question.options[Math.min(1, question.options.length - 1)].value]),
    [specialQuestions[0].id, 1]
  ]);
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createStorage());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SBTI 核心模型', () => {
  it('包含 30 道核心题和 15 个双题维度', () => {
    expect(questions).toHaveLength(30);
    expect(dimensionOrder).toHaveLength(15);

    for (const dimension of dimensionOrder) {
      expect(questions.filter(question => question.dim === dimension), `${dimension} 应有两道题`).toHaveLength(2);
    }
  });

  it('为所有人格类型提供描述和可读取的插图', () => {
    const codes = [...normalTypes.map(type => type.code), 'DRUNK', 'HHHH'];
    expect(new Set(codes)).toHaveLength(27);

    for (const code of codes) {
      expect(typeLibrary[code], `${code} 缺少人格描述`).toBeDefined();
      expect(typeImages[code], `${code} 缺少图片映射`).toBeDefined();
      expect(existsSync(resolve(projectRoot, 'public', typeImages[code].replace(/^\//, ''))), `${code} 的图片文件不存在`).toBe(true);
    }
  });

  it('从完整的普通答案得到有效人格结果', () => {
    const answers = middleAnswers();
    const order = [...questions.map(question => question.id), specialQuestions[0].id];

    expect(isTestComplete(order, answers)).toBe(true);
    const result = computeResult(answers);
    expect(result.finalType.code).toBeTruthy();
    expect(result.dimData).toHaveLength(15);
    expect(result.posterImage).toBeTruthy();
    expect(result.badge).toContain('匹配');
  });

  it('稳定触发 DRUNK 隐藏人格', () => {
    const answers = {
      ...middleAnswers(),
      drink_gate_q1: 3,
      drink_gate_q2: 2
    };
    const order = [...questions.map(question => question.id), specialQuestions[0].id];

    expect(isTestComplete(order, answers)).toBe(true);
    expect(computeResult(answers).finalType.code).toBe('DRUNK');
  });

  it('保存、恢复并过滤非法答案', () => {
    const session = createTestSession();
    expect(saveTestSession(session.order, { q1: 2, q2: 99, unknown: 1 })).toBe(true);

    const restored = getTestSession();
    expect(restored).not.toBeNull();
    expect(restored?.answers.q1).toBe(2);
    expect(restored?.answers.q2).toBeUndefined();
    expect(restored?.answers.unknown).toBeUndefined();
    expect(restored?.order).toHaveLength(31);
  });
});
