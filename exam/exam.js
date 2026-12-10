const EXAM_STORAGE = {
  current: "web11_exam_current",
  result: "web11_exam_result",
  records: "web11_exam_records"
};

const DATA_FILES = {
  html: "data/html.json",
  css: "data/css.json",
  javascript: "data/javascript.json",
  bootstrap: "data/bootstrap.json"
};

const bankCache = new Map();
const examPage = document.body.dataset.examPage;

function readStoredValue(key) {
  const value = localStorage.getItem(key);
  return value ? JSON.parse(value) : null;
}

function writeStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    showPageError(`تعذر الحفظ في التخزين المحلي: ${error.message}`);
    return false;
  }
}

function showPageError(message) {
  const errorElement = document.getElementById(examPage === "setup" ? "setupMessage" : "quizError");
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.setAttribute("role", "alert");
    errorElement.hidden = false;
  }
}

function shuffle(items) {
  const shuffled = items.slice();
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function validateBank(bank, subjectId) {
  if (!bank || bank.subjectId !== subjectId || !Array.isArray(bank.lessons)) {
    throw new Error(`بنية بنك أسئلة ${subjectId} غير صحيحة.`);
  }

  const lessonIds = new Set();
  const questionIds = new Set();
  bank.lessons.forEach((lesson) => {
    if (!Number.isInteger(lesson.id) || lessonIds.has(lesson.id) || !Array.isArray(lesson.questions)) {
      throw new Error(`بيانات أحد دروس ${bank.subject} غير صحيحة.`);
    }
    lessonIds.add(lesson.id);
    lesson.questions.forEach((question) => {
      if (
        !question.id
        || questionIds.has(question.id)
        || question.lesson !== lesson.id
        || typeof question.question !== "string"
        || !question.question.trim()
        || !Array.isArray(question.options)
        || question.options.length !== 4
        || question.options.some((option) => typeof option !== "string")
        || !Number.isInteger(question.correctAnswer)
        || question.correctAnswer < 0
        || question.correctAnswer > 3
        || !Number.isFinite(question.mark)
        || question.mark <= 0
        || !["easy", "medium", "hard"].includes(question.difficulty)
      ) {
        throw new Error(`السؤال ${question.id || "بدون رقم"} في ${bank.subject} غير مكتمل.`);
      }
      questionIds.add(question.id);
    });
  });

  return bank;
}

function loadBank(subjectId) {
  if (!DATA_FILES[subjectId]) {
    return Promise.reject(new Error("المادة المختارة غير معروفة."));
  }

  if (!bankCache.has(subjectId)) {
    const request = fetch(DATA_FILES[subjectId]).then((response) => {
      if (!response.ok) {
        throw new Error(`تعذر تحميل بنك الأسئلة (${response.status}).`);
      }
      return response.json();
    }).then((bank) => validateBank(bank, subjectId)).catch((error) => {
      bankCache.delete(subjectId);
      throw error;
    });
    bankCache.set(subjectId, request);
  }

  return bankCache.get(subjectId);
}

function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const parts = [minutes, seconds].map((part) => String(part).padStart(2, "0"));
  return hours ? `${String(hours).padStart(2, "0")}:${parts[0]}:${parts[1]}` : parts.join(":");
}

function getRemainingSeconds(state, now = Date.now()) {
  return state.deadlineAt === null
    ? null
    : Math.max(0, Math.ceil((state.deadlineAt - now) / 1000));
}

function getRecords() {
  const records = readStoredValue(EXAM_STORAGE.records);
  if (!records) {
    return { history: [], bestBySubject: {}, attemptsBySubject: {} };
  }
  if (!Array.isArray(records.history) || !records.bestBySubject || !records.attemptsBySubject) {
    throw new Error("سجل المحاولات المحفوظ غير صالح. احذف السجل لإعادة تهيئته.");
  }
  return records;
}

function renderHistory() {
  const historyList = document.getElementById("historyList");
  const historyMessage = document.getElementById("historyMessage");
  const recordSummary = document.getElementById("recordSummary");
  const subjectId = document.getElementById("subjectSelect").value;
  historyList.replaceChildren();
  recordSummary.replaceChildren();

  let records;
  try {
    records = getRecords();
  } catch (error) {
    showPageError(error.message);
    return;
  }

  const subjectNames = {
    html: "HTML",
    css: "CSS",
    javascript: "JavaScript",
    bootstrap: "Bootstrap 4.3.1"
  };
  const subjectHistory = subjectId
    ? records.history.filter((attempt) => attempt.subjectId === subjectId)
    : records.history;
  const best = subjectId ? records.bestBySubject[subjectId] : null;
  const attempts = subjectId
    ? records.attemptsBySubject[subjectId] || 0
    : records.history.length;

  [
    { label: subjectId ? `محاولات ${subjectNames[subjectId]}` : "إجمالي المحاولات", value: attempts },
    { label: subjectId ? "أفضل نتيجة" : "المواد التي جُرّبت", value: subjectId ? `${best ? best.percentage : 0}%` : new Set(records.history.map((item) => item.subjectId)).size }
  ].forEach((stat) => {
    const card = document.createElement("div");
    card.className = "record-stat";
    const label = document.createElement("span");
    label.textContent = stat.label;
    const value = document.createElement("strong");
    value.textContent = stat.value;
    card.append(label, value);
    recordSummary.appendChild(card);
  });

  const attemptsToShow = subjectHistory.slice(-10).reverse();
  historyMessage.hidden = attemptsToShow.length > 0;
  attemptsToShow.forEach((attempt) => {
    const item = document.createElement("article");
    item.className = "history-item";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = `${attempt.subjectName} — ${attempt.lessonTitle}`;
    const metadata = document.createElement("p");
    metadata.textContent = `${new Intl.DateTimeFormat("ar", { dateStyle: "medium", timeStyle: "short" }).format(new Date(attempt.completedAt))} · ${attempt.correctCount}/${attempt.totalQuestions} صحيحة`;
    const score = document.createElement("strong");
    score.className = "history-score";
    score.textContent = `${attempt.percentage}%`;
    details.append(title, metadata);
    item.append(details, score);
    historyList.appendChild(item);
  });
}

function setupExamPage() {
  const subjectSelect = document.getElementById("subjectSelect");
  const lessonSelect = document.getElementById("lessonSelect");
  const countSelect = document.getElementById("questionCount");
  const difficultySelect = document.getElementById("difficultySelect");
  const timerEnabled = document.getElementById("timerEnabled");
  const durationMinutes = document.getElementById("durationMinutes");
  const availabilityMessage = document.getElementById("availabilityMessage");
  const setupMessage = document.getElementById("setupMessage");
  const setupForm = document.getElementById("examSetupForm");
  const clearHistoryButton = document.getElementById("clearHistory");
  let currentBank = null;
  let loadToken = 0;

  function getAvailableQuestions() {
    if (!currentBank || !lessonSelect.value) {
      return [];
    }
    const questions = currentBank.lessons
      .filter((lesson) => lessonSelect.value === "all" || lesson.id === Number(lessonSelect.value))
      .flatMap((lesson) => lesson.questions);
    return difficultySelect.value === "mixed"
      ? questions
      : questions.filter((question) => question.difficulty === difficultySelect.value);
  }

  function updateAvailability() {
    const questions = getAvailableQuestions();
    if (!currentBank || !lessonSelect.value) {
      availabilityMessage.textContent = "اختر المادة والدرس لعرض عدد الأسئلة المتاحة.";
      availabilityMessage.classList.remove("is-warning");
      return;
    }

    const requested = Number(countSelect.value);
    availabilityMessage.classList.toggle("is-warning", questions.length < requested);
    availabilityMessage.textContent = questions.length < requested
      ? `المتاح ${questions.length} سؤالاً فقط بهذا الاختيار؛ سيحتوي الامتحان على العدد المتاح.`
      : `يتوفر ${questions.length} سؤالاً بهذا الاختيار.`;
  }

  function applyBank(bank) {
    currentBank = bank;
    lessonSelect.replaceChildren(new Option("اختر الدرس", ""));
    bank.lessons.forEach((lesson) => {
      lessonSelect.add(new Option(`الدرس ${lesson.id}: ${lesson.title}`, String(lesson.id)));
    });
    lessonSelect.add(new Option("امتحان شامل لجميع الدروس", "all"));
    lessonSelect.disabled = false;
    updateAvailability();
  }

  async function selectSubject(subjectId) {
    const requestToken = ++loadToken;
    currentBank = null;
    lessonSelect.replaceChildren(new Option("جارٍ تحميل الدروس...", ""));
    lessonSelect.disabled = true;
    setupMessage.textContent = "";
    updateAvailability();
    if (!subjectId) {
      lessonSelect.replaceChildren(new Option("اختر المادة أولاً", ""));
      return;
    }
    try {
      const bank = await loadBank(subjectId);
      if (requestToken === loadToken) {
        applyBank(bank);
      }
    } catch (error) {
      if (requestToken === loadToken) {
        lessonSelect.replaceChildren(new Option("تعذر تحميل الدروس", ""));
        showPageError(error.message);
      }
    }
  }

  function showResumeNotice() {
    const notice = document.getElementById("resumeNotice");
    try {
      const current = readStoredValue(EXAM_STORAGE.current);
      if (current && current.status === "in-progress") {
        document.getElementById("resumeDescription").textContent =
          `${current.subjectName} — ${current.lessonTitle} · ${current.questions.length} أسئلة`;
        notice.hidden = false;
      }
    } catch (error) {
      showPageError(`تعذر قراءة الامتحان المحفوظ: ${error.message}`);
    }
  }

  subjectSelect.addEventListener("change", () => {
    renderHistory();
    selectSubject(subjectSelect.value);
  });
  lessonSelect.addEventListener("change", updateAvailability);
  countSelect.addEventListener("change", updateAvailability);
  difficultySelect.addEventListener("change", updateAvailability);
  timerEnabled.addEventListener("change", () => {
    durationMinutes.disabled = !timerEnabled.checked;
  });
  clearHistoryButton.addEventListener("click", () => {
    if (!window.confirm("سيتم حذف سجل المحاولات وأفضل النتائج من هذا الجهاز. هل تريد المتابعة؟")) {
      return;
    }
    try {
      localStorage.removeItem(EXAM_STORAGE.records);
      setupMessage.textContent = "تم حذف سجل المحاولات.";
      renderHistory();
    } catch (error) {
      showPageError(`تعذر حذف سجل المحاولات: ${error.message}`);
    }
  });

  setupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setupMessage.textContent = "";
    if (!currentBank || !lessonSelect.value) {
      showPageError("اختر المادة والدرس أولاً.");
      return;
    }

    let existing;
    try {
      existing = readStoredValue(EXAM_STORAGE.current);
    } catch (error) {
      showPageError(`تعذر قراءة الامتحان السابق: ${error.message}`);
      return;
    }
    if (existing && existing.status === "in-progress"
      && !window.confirm("بدء امتحان جديد سيستبدل الامتحان غير المكتمل. هل تريد المتابعة؟")) {
      return;
    }

    const config = {
      subjectId: subjectSelect.value,
      lessonId: lessonSelect.value === "all" ? "all" : Number(lessonSelect.value),
      requestedCount: Number(countSelect.value),
      difficulty: difficultySelect.value,
      timeEnabled: timerEnabled.checked,
      durationMinutes: timerEnabled.checked ? Number(durationMinutes.value) : null
    };
    startExam(currentBank, config);
  });

  clearHistoryButton.disabled = false;
  renderHistory();
  showResumeNotice();

  const retryRequested = new URLSearchParams(window.location.search).get("retry") === "1";
  if (retryRequested) {
    try {
      const previousResult = readStoredValue(EXAM_STORAGE.result);
      if (!previousResult || !previousResult.config) {
        throw new Error("بيانات إعادة الامتحان غير متوفرة.");
      }
      const config = previousResult.config;
      subjectSelect.value = config.subjectId;
      timerEnabled.checked = Boolean(config.timeEnabled);
      durationMinutes.disabled = !timerEnabled.checked;
      durationMinutes.value = config.durationMinutes || 20;
      countSelect.value = String(config.requestedCount);
      difficultySelect.value = config.difficulty;
      selectSubject(config.subjectId).then(() => {
        if (!currentBank) {
          return;
        }
        lessonSelect.value = String(config.lessonId);
        updateAvailability();
        startExam(currentBank, config);
      });
    } catch (error) {
      showPageError(error.message);
    }
  }
}

function startExam(bank, config) {
  const available = bank.lessons
    .filter((lesson) => config.lessonId === "all" || lesson.id === Number(config.lessonId))
    .flatMap((lesson) => lesson.questions)
    .filter((question) => config.difficulty === "mixed" || question.difficulty === config.difficulty);
  if (!available.length) {
    showPageError("لا توجد أسئلة متاحة لهذه الإعدادات. اختر مستوى صعوبة أو درساً آخر.");
    return;
  }

  const selectedQuestions = shuffle(available).slice(0, Math.min(config.requestedCount, available.length));
  const now = Date.now();
  const durationSeconds = config.timeEnabled ? config.durationMinutes * 60 : null;
  const state = {
    version: 1,
    status: "in-progress",
    subjectId: bank.subjectId,
    subjectName: bank.subject,
    lessonId: config.lessonId,
    lessonTitle: config.lessonId === "all"
      ? "امتحان شامل لجميع الدروس"
      : bank.lessons.find((lesson) => lesson.id === Number(config.lessonId)).title,
    config,
    startedAt: now,
    durationSeconds,
    deadlineAt: durationSeconds ? now + durationSeconds * 1000 : null,
    remainingSeconds: durationSeconds,
    currentIndex: 0,
    questions: selectedQuestions.map((question) => {
      const randomizedOptions = shuffle(question.options.map((text, originalIndex) => ({ text, originalIndex })));
      return {
        id: question.id,
        lesson: question.lesson,
        question: question.question,
        options: randomizedOptions.map((option) => option.text),
        correctIndex: randomizedOptions.findIndex((option) => option.originalIndex === question.correctAnswer),
        mark: question.mark,
        difficulty: question.difficulty,
        explanation: question.explanation,
        selectedIndex: null
      };
    })
  };

  if (!writeStoredValue(EXAM_STORAGE.current, state)) {
    return;
  }
  window.location.href = "quiz.html";
}

function calculateResult(state, completedAt) {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  let score = 0;
  const totalMarks = state.questions.reduce((total, question) => total + question.mark, 0);

  state.questions.forEach((question) => {
    if (question.selectedIndex === null) {
      unansweredCount += 1;
    } else if (question.selectedIndex === question.correctIndex) {
      correctCount += 1;
      score += question.mark;
    } else {
      wrongCount += 1;
    }
  });

  const elapsedSeconds = state.durationSeconds
    ? Math.min(state.durationSeconds, Math.floor((completedAt - state.startedAt) / 1000))
    : Math.max(0, Math.floor((completedAt - state.startedAt) / 1000));
  const roundedScore = Math.round(score * 100) / 100;
  const percentage = totalMarks ? Math.round((score / totalMarks) * 10000) / 100 : 0;
  return {
    correctCount,
    wrongCount,
    unansweredCount,
    score: roundedScore,
    totalMarks,
    percentage,
    totalQuestions: state.questions.length,
    elapsedSeconds
  };
}

function finishExam(state) {
  if (!state || state.status !== "in-progress") {
    return;
  }
  state.status = "submitting";
  const completedAt = Date.now();
  const summary = calculateResult(state, completedAt);
  const result = { ...state, status: "completed", completedAt, summary };

  try {
    const records = getRecords();
    const historyEntry = {
      id: `${state.startedAt}-${state.subjectId}`,
      subjectId: state.subjectId,
      subjectName: state.subjectName,
      lessonId: state.lessonId,
      lessonTitle: state.lessonTitle,
      ...summary,
      completedAt
    };
    const previousAttemptIndex = records.history.findIndex((attempt) => attempt.id === historyEntry.id);
    if (previousAttemptIndex === -1) {
      records.history.push(historyEntry);
      records.attemptsBySubject[state.subjectId] = (records.attemptsBySubject[state.subjectId] || 0) + 1;
    } else {
      records.history[previousAttemptIndex] = historyEntry;
    }
    const best = records.bestBySubject[state.subjectId];
    if (!best || summary.percentage > best.percentage) {
      records.bestBySubject[state.subjectId] = {
        percentage: summary.percentage,
        score: summary.score,
        totalMarks: summary.totalMarks
      };
    }
    localStorage.setItem(EXAM_STORAGE.records, JSON.stringify(records));
    localStorage.setItem(EXAM_STORAGE.result, JSON.stringify(result));
    localStorage.removeItem(EXAM_STORAGE.current);
    window.location.href = "result.html";
  } catch (error) {
    state.status = "in-progress";
    showPageError(`تعذر حفظ النتيجة: ${error.message}`);
  }
}

function setupQuizPage() {
  const quizContent = document.getElementById("quizContent");
  const quizFallback = document.getElementById("quizFallback");
  const quizError = document.getElementById("quizError");
  const answerOptions = document.getElementById("answerOptions");
  const questionMap = document.getElementById("questionMap");
  const previousButton = document.getElementById("previousQuestion");
  const nextButton = document.getElementById("nextQuestion");
  const finishButton = document.getElementById("finishExam");
  const finishDialog = document.getElementById("finishDialog");
  const dialogText = document.getElementById("finishDialogText");
  let state;
  let timerInterval;

  try {
    state = readStoredValue(EXAM_STORAGE.current);
  } catch (error) {
    quizFallback.hidden = false;
    quizFallback.querySelector("p").textContent = `تعذر استعادة الامتحان المحفوظ: ${error.message}`;
    return;
  }
  if (!state || state.status !== "in-progress" || !Array.isArray(state.questions) || !state.questions.length) {
    quizFallback.hidden = false;
    return;
  }

  quizContent.hidden = false;
  document.getElementById("quizSubject").textContent = state.subjectName;
  document.getElementById("quizTitle").textContent = state.lessonTitle;

  function saveState() {
    if (state.status !== "in-progress") {
      return;
    }
    try {
      localStorage.setItem(EXAM_STORAGE.current, JSON.stringify(state));
    } catch (error) {
      quizError.textContent = `تعذر حفظ تقدمك: ${error.message}`;
      quizError.hidden = false;
    }
  }

  function renderQuestion() {
    const question = state.questions[state.currentIndex];
    const questionNumber = state.currentIndex + 1;
    const progress = Math.round((questionNumber / state.questions.length) * 100);
    document.getElementById("questionCounter").textContent = `السؤال ${questionNumber} من ${state.questions.length}`;
    document.getElementById("progressPercent").textContent = `${progress}%`;
    document.getElementById("progressBar").style.width = `${progress}%`;
    document.getElementById("progressTrack").setAttribute("aria-valuenow", progress);
    window.ExamCodeFormatter.render(document.getElementById("questionText"), question.question);
    answerOptions.replaceChildren();

    question.options.forEach((optionText, optionIndex) => {
      const label = document.createElement("label");
      label.className = `answer-option${question.selectedIndex === optionIndex ? " selected" : ""}`;
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "answer";
      radio.value = optionIndex;
      radio.checked = question.selectedIndex === optionIndex;
      const text = document.createElement("div");
      text.className = "answer-option-text";
      window.ExamCodeFormatter.render(text, optionText);
      radio.addEventListener("change", () => {
        question.selectedIndex = optionIndex;
        saveState();
        renderQuestion();
      });
      label.append(radio, text);
      answerOptions.appendChild(label);
    });

    previousButton.disabled = state.currentIndex === 0;
    nextButton.disabled = state.currentIndex === state.questions.length - 1;
    const unanswered = state.questions.filter((item) => item.selectedIndex === null).length;
    document.getElementById("unansweredCount").textContent =
      unanswered ? `بقي ${unanswered} سؤالاً دون إجابة.` : "تمت الإجابة عن جميع الأسئلة.";

    questionMap.replaceChildren();
    state.questions.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = index + 1;
      button.setAttribute("aria-label", `انتقل إلى السؤال ${index + 1}${item.selectedIndex === null ? "، غير مجاب" : "، تمت الإجابة"}`);
      if (item.selectedIndex !== null) button.classList.add("answered");
      if (index === state.currentIndex) button.classList.add("current");
      button.addEventListener("click", () => {
        state.currentIndex = index;
        saveState();
        renderQuestion();
      });
      questionMap.appendChild(button);
    });
  }

  function updateTimer() {
    const timerCard = document.getElementById("timerCard");
    const timerValue = document.getElementById("timerValue");
    let seconds;
    if (state.deadlineAt) {
      seconds = getRemainingSeconds(state);
      state.remainingSeconds = seconds;
      timerCard.classList.toggle("is-low", seconds <= 60);
      timerValue.textContent = formatDuration(seconds);
      if (seconds === 0) {
        finishExam(state);
        return;
      }
    } else {
      seconds = Math.floor((Date.now() - state.startedAt) / 1000);
      timerValue.textContent = formatDuration(seconds);
      timerCard.classList.remove("is-low");
    }
    saveState();
  }

  previousButton.addEventListener("click", () => {
    if (state.currentIndex > 0) {
      state.currentIndex -= 1;
      saveState();
      renderQuestion();
    }
  });
  nextButton.addEventListener("click", () => {
    if (state.currentIndex < state.questions.length - 1) {
      state.currentIndex += 1;
      saveState();
      renderQuestion();
    }
  });
  finishButton.addEventListener("click", () => {
    const unanswered = state.questions.filter((question) => question.selectedIndex === null).length;
    dialogText.textContent = unanswered
      ? `ما زال هناك ${unanswered} سؤال دون إجابة. هل تريد تسليم الامتحان الآن؟`
      : "أجبت عن جميع الأسئلة. هل تريد تسليم الامتحان الآن؟";
    finishDialog.hidden = false;
    document.getElementById("cancelFinish").focus();
  });
  document.getElementById("cancelFinish").addEventListener("click", () => {
    finishDialog.hidden = true;
    finishButton.focus();
  });
  document.getElementById("confirmFinish").addEventListener("click", () => finishExam(state));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !finishDialog.hidden) {
      finishDialog.hidden = true;
      finishButton.focus();
    }
  });
  window.addEventListener("pagehide", saveState);

  renderQuestion();
  updateTimer();
  timerInterval = window.setInterval(updateTimer, 1000);
  window.addEventListener("pagehide", () => window.clearInterval(timerInterval), { once: true });
}

if (examPage === "setup") {
  setupExamPage();
} else if (examPage === "quiz") {
  setupQuizPage();
}
