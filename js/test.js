const questionList = document.getElementById('questionList');
const progressElement = document.getElementById('progress');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const hint = document.getElementById('hint');
const submitButton = document.getElementById('submitButton');
const backButton = document.getElementById('backButton');

const savedSession = window.SBTI.getTestSession();
const testSession = savedSession || window.SBTI.createTestSession();
let answers = { ...testSession.answers };

function getVisibleQuestions() {
  return window.SBTI.getVisibleQuestions(testSession.order, answers);
}

function updateProgress(visibleQuestions) {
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

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderQuestions() {
  const visibleQuestions = getVisibleQuestions();
  const fragment = document.createDocumentFragment();
  questionList.replaceChildren();

  visibleQuestions.forEach((question, index) => {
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
    fragment.appendChild(questionSection);
  });

  questionList.appendChild(fragment);
  updateProgress(visibleQuestions);
}

function selectOption(questionId, value) {
  answers = { ...answers, [questionId]: value };

  if (questionId === 'drink_gate_q1' && value !== 3) {
    delete answers.drink_gate_q2;
  }

  window.SBTI.saveTestSession(testSession.order, answers);

  if (questionId === 'drink_gate_q1') {
    renderQuestions();
    return;
  }

  const section = questionList.querySelector(`[data-question-id="${questionId}"]`);
  section?.querySelectorAll('.option').forEach(label => {
    const input = label.querySelector('input');
    const selected = Number(input.value) === value;
    input.checked = selected;
    label.classList.toggle('selected', selected);
  });
  updateProgress(getVisibleQuestions());
}

function focusFirstUnanswered() {
  const unanswered = getVisibleQuestions().find(question => answers[question.id] === undefined);
  if (!unanswered) return;

  const section = questionList.querySelector(`[data-question-id="${unanswered.id}"]`);
  section?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  section?.querySelector('input')?.focus({ preventScroll: true });
}

submitButton.addEventListener('click', () => {
  if (!window.SBTI.isTestComplete(testSession.order, answers)) {
    focusFirstUnanswered();
    return;
  }

  window.SBTI.saveAnswers(answers);
  window.SBTI.clearTestSession();
  window.location.href = 'result.html';
});

backButton.addEventListener('click', () => {
  window.SBTI.saveTestSession(testSession.order, answers);
  window.location.href = 'index.html';
});

window.SBTI.saveTestSession(testSession.order, answers);
renderQuestions();
