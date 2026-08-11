import './style.css';
import {
  clearTestSession,
  createTestSession,
  getTestSession,
  getVisibleQuestions,
  isTestComplete,
  saveAnswers,
  saveTestSession,
  type Question
} from './app';
import { createElement, getRequiredElement } from './dom';
import { initTheme } from './theme';

initTheme();

const questionList = getRequiredElement<HTMLDivElement>('questionList');
const progressElement = getRequiredElement<HTMLDivElement>('progress');
const progressBar = getRequiredElement<HTMLDivElement>('progressBar');
const progressText = getRequiredElement<HTMLDivElement>('progressText');
const hint = getRequiredElement<HTMLDivElement>('hint');
const submitButton = getRequiredElement<HTMLButtonElement>('submitButton');
const backButton = getRequiredElement<HTMLButtonElement>('backButton');
const questionStatus = getRequiredElement<HTMLDivElement>('questionStatus');

const savedSession = getTestSession();
const testSession = savedSession || createTestSession();
let answers = { ...testSession.answers };

function getCurrentQuestions(): Question[] {
  return getVisibleQuestions(testSession.order, answers);
}

function updateProgress(visibleQuestions: Question[]): void {
  const done = visibleQuestions.filter(question => answers[question.id] !== undefined).length;
  const total = visibleQuestions.length;
  const percent = total > 0 ? (done / total) * 100 : 0;

  progressBar.style.width = `${percent}%`;
  progressText.textContent = `${done} / ${total}`;
  progressElement.setAttribute('aria-valuemax', String(total));
  progressElement.setAttribute('aria-valuenow', String(done));
  submitButton.disabled = done !== total || total === 0;

  hint.textContent = done === total && total > 0
    ? '都做完了。现在可以把你的电子魂魄交给结果页审判。'
    : `已自动保存进度，还剩 ${total - done} 题。`;
}

function createQuestionSection(question: Question, index: number): HTMLFieldSetElement {
  const questionSection = createElement('fieldset', 'question');
  questionSection.dataset.questionId = question.id;

  const meta = createElement('div', 'question-meta');
  meta.append(
    createElement('span', 'badge', `第 ${index + 1} 题`),
    createElement('span', '', question.special ? '补充题' : '维度已隐藏')
  );

  const title = createElement('legend', 'question-title', question.text);
  const options = createElement('div', 'options');

  question.options.forEach((option, optionIndex) => {
    const selected = answers[question.id] === option.value;
    const label = createElement('label', `option${selected ? ' selected' : ''}`);
    const input = document.createElement('input');
    const optionCode = createElement('span', 'option-code', ['A', 'B', 'C', 'D'][optionIndex]);
    const optionText = createElement('span', 'option-text', option.label);

    input.type = 'radio';
    input.name = `q-${question.id}`;
    input.value = String(option.value);
    input.checked = selected;
    input.addEventListener('change', () => selectOption(question.id, option.value));

    label.append(input, optionCode, optionText);
    options.appendChild(label);
  });

  questionSection.append(meta, title, options);
  return questionSection;
}

function updateSectionSelection(section: Element | null, value: number): void {
  section?.querySelectorAll('.option').forEach(label => {
    const input = label.querySelector<HTMLInputElement>('input');
    if (!input) return;
    const selected = Number(input.value) === value;
    input.checked = selected;
    label.classList.toggle('selected', selected);
  });
}

function updateQuestionNumbers(): void {
  questionList.querySelectorAll<HTMLElement>('.question').forEach((section, index) => {
    const badge = section.querySelector<HTMLElement>('.badge');
    if (badge) badge.textContent = `第 ${index + 1} 题`;
  });
}

function renderQuestions(): void {
  const visibleQuestions = getCurrentQuestions();
  const fragment = document.createDocumentFragment();

  visibleQuestions.forEach((question, index) => {
    fragment.appendChild(createQuestionSection(question, index));
  });

  questionList.replaceChildren(fragment);
  updateProgress(visibleQuestions);
}

function selectOption(questionId: string, value: number): void {
  answers = { ...answers, [questionId]: value };

  if (questionId === 'drink_gate_q1' && value !== 3) {
    delete answers.drink_gate_q2;
  }

  saveTestSession(testSession.order, answers);

  const section = questionList.querySelector(`[data-question-id="${questionId}"]`);
  updateSectionSelection(section, value);

  if (questionId === 'drink_gate_q1') {
    const supplement = questionList.querySelector<HTMLElement>('[data-question-id="drink_gate_q2"]');

    if (value === 3 && !supplement && section) {
      const questions = getCurrentQuestions();
      const supplementIndex = questions.findIndex(question => question.id === 'drink_gate_q2');
      const supplementQuestion = questions[supplementIndex];

      if (supplementQuestion) {
        const supplementSection = createQuestionSection(supplementQuestion, supplementIndex);
        supplementSection.classList.add('question-enter');
        section.after(supplementSection);
        questionStatus.textContent = '已在当前题目后展开一道饮酒补充题。';
      }
    } else if (value !== 3 && supplement) {
      supplement.remove();
      questionStatus.textContent = '饮酒补充题已收起。';
    }

    updateQuestionNumbers();
  }

  updateProgress(getCurrentQuestions());
}

function focusFirstUnanswered(): void {
  const unanswered = getCurrentQuestions().find(question => answers[question.id] === undefined);
  if (!unanswered) return;

  const section = questionList.querySelector(`[data-question-id="${unanswered.id}"]`);
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  section?.scrollIntoView({ behavior, block: 'center' });
  section?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
}

submitButton.addEventListener('click', () => {
  if (!isTestComplete(testSession.order, answers)) {
    focusFirstUnanswered();
    return;
  }

  saveAnswers(answers);
  clearTestSession();
  window.location.href = 'result.html';
});

backButton.addEventListener('click', () => {
  saveTestSession(testSession.order, answers);
  window.location.href = 'index.html';
});

saveTestSession(testSession.order, answers);
renderQuestions();
