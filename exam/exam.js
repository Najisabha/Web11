const EXAM_STORAGE = {
  current: "web11_exam_current",
  result: "web11_exam_result",
  records: "web11_exam_records"
};

const DATA_FILES = {
  mcq: (subjectId) => `data/MCQ/${subjectId}.json`,
  trueFalse: (subjectId) => `data/TrueFalse/${subjectId}.json`,
  fixCode: (subjectId) => `data/FixCode/${subjectId}.json`
};

function makeTrueFalseQuestions(bank, lessonId = "all") {
  const questions = bank.questionTypes.trueFalse.lessons
    .filter((lesson) => lessonId === "all" || lesson.id === Number(lessonId))
    .flatMap((lesson) => lesson.questions);
  return questions.map((item) => ({
    ...item,
    options: ["صح", "خطأ"],
    correctAnswer: item.correctAnswer ? 0 : 1,
    type: "true-false"
  }));
}

function buildComprehensiveQuestions(bank) {
  const choice = shuffle(bank.lessons.flatMap((lesson) => lesson.questions))
    .slice(0, 15)
    .map((question) => ({ ...question, type: "choice", mark: 2 }));
  const trueFalse = shuffle(makeTrueFalseQuestions(bank))
    .slice(0, 15)
    .map((question) => ({ ...question, mark: 2 }));
  const fixCode = shuffle(makeFixCodeQuestions(bank))
    .slice(0, 4)
    .map((question) => ({ ...question, mark: 10 }));
  return [...choice, ...trueFalse, ...fixCode];
}

function makeFixCodeQuestions(bank, lessonId = "all") {
  return bank.questionTypes.fixCode.questions
    .filter((question) => lessonId === "all" || question.lesson === Number(lessonId))
    .map((question) => ({ ...question, type: "fix-code" }));
}

function isQuestionAnswered(question) {
  if (question.type === "fix-code") return typeof question.answer === "string" && question.answer.trim().length > 0;
  return question.selectedIndex !== null;
}

// HTML correction exercises ask students to preserve the intended elements,
// text and attribute values. Compare source tokens rather than a few regexes:
// browsers repair broken HTML, so comparing only parsed DOMs would hide errors.
// Never render or execute a student's answer.
const HTML_VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const HTML_BOOLEAN_ATTRIBUTES = new Set(["autoplay", "checked", "controls", "disabled", "hidden", "loop", "multiple", "muted", "readonly", "required", "selected"]);

function normalizeHtmlExerciseSpace(value) {
  return value.replace(/[\t\n\f\r ]+/g, " ").trim();
}

function decodeHtmlExerciseEntities(value) {
  if (!value.includes("&")) return value;
  // Decode character references in an unattached textarea, not live markup.
  // Escaping '<' prevents any tag from being interpreted.
  const decoder = document.createElement("textarea");
  decoder.innerHTML = value.replace(/</g, "&lt;");
  return decoder.value;
}

function normalizeHtmlExerciseAttribute(tag, name, value) {
  if (HTML_BOOLEAN_ATTRIBUTES.has(name)) {
    // HTML boolean attributes are enabled by presence; accept their valid spellings.
    if (value === "" || value.toLowerCase() === name) return "";
    return value;
  }
  if (name === "dir" || name === "lang" ||
      (tag === "form" && ["method", "enctype"].includes(name)) ||
      (["input", "button", "source"].includes(tag) && name === "type") ||
      (tag === "marquee" && ["direction", "behavior"].includes(name))) {
    return value.toLowerCase();
  }
  if (name === "class" || (tag === "output" && name === "for")) {
    return normalizeHtmlExerciseSpace(value).split(" ").sort().join(" ");
  }
  // The calculator exercise uses this simple expression; whitespace and a
  // trailing semicolon are immaterial. Do not evaluate JavaScript.
  if (tag === "form" && name === "oninput" &&
      /^\s*result\.value\s*=\s*a\.valueAsNumber\s*\+\s*b\.valueAsNumber\s*;?\s*$/.test(value)) {
    return "result.value=a.valueAsNumber+b.valueAsNumber";
  }
  return value;
}

function tokenizeHtmlExercise(html) {
  const source = html.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const tokens = [];
  const comments = [];
  const space = /[\t\n\f\r ]/;
  const tagPattern = /<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)/y;
  const attrPattern = /[^\t\n\f\r "'<>/=]+/y;
  const doctypePattern = /<!doctype[\t\n\f\r ]+html[\t\n\f\r ]*>/iy;
  const unquotedPattern = /[^\t\n\f\r "'=\x60<>]+/y;
  let cursor = 0;

  function skipSpace() {
    while (cursor < source.length && space.test(source[cursor])) cursor++;
  }

  function addText(value) {
    const decoded = decodeHtmlExerciseEntities(value);
    const previous = tokens[tokens.length - 1];
    if (previous?.kind === "text") previous.value += decoded;
    else tokens.push({ kind: "text", value: decoded });
  }

  while (cursor < source.length) {
    if (source.startsWith("<!--", cursor)) {
      const end = source.indexOf("-->", cursor + 4);
      if (end < 0) return null;
      const value = source.slice(cursor + 4, end);
      if (value.includes("<!--") || value.includes("--!>") || value.startsWith(">") || value.startsWith("->")) return null;
      comments.push(normalizeHtmlExerciseSpace(value));
      cursor = end + 3;
      continue;
    }
    if (source[cursor] !== "<") {
      let end = source.indexOf("<", cursor);
      if (end < 0) end = source.length;
      addText(source.slice(cursor, end));
      cursor = end;
      continue;
    }
    doctypePattern.lastIndex = cursor;
    const doctype = doctypePattern.exec(source);
    if (doctype) {
      tokens.push({ kind: "doctype" });
      cursor = doctypePattern.lastIndex;
      continue;
    }
    tagPattern.lastIndex = cursor;
    const match = tagPattern.exec(source);
    if (!match) return null;
    const tag = match[2].toLowerCase();
    cursor = tagPattern.lastIndex;
    if (match[1]) {
      skipSpace();
      if (source[cursor] !== ">" || HTML_VOID_TAGS.has(tag)) return null;
      cursor++;
      tokens.push({ kind: "end", tag });
      continue;
    }
    const attributes = new Map();
    let ended = false;
    while (cursor < source.length) {
      const beforeSpace = cursor;
      skipSpace();
      if (source[cursor] === ">") {
        cursor++;
        ended = true;
        break;
      }
      if (source.startsWith("/>", cursor)) {
        if (!HTML_VOID_TAGS.has(tag)) return null;
        cursor += 2;
        ended = true;
        break;
      }
      if (cursor === beforeSpace) return null;
      attrPattern.lastIndex = cursor;
      const attribute = attrPattern.exec(source);
      if (!attribute) return null;
      const name = attribute[0].toLowerCase();
      if (attributes.has(name)) return null;
      cursor = attrPattern.lastIndex;
      const afterName = cursor;
      skipSpace();
      let value = "";
      if (source[cursor] === "=") {
        cursor++;
        skipSpace();
        const quote = source[cursor];
        if (quote === '"' || quote === "'") {
          const end = source.indexOf(quote, cursor + 1);
          if (end < 0) return null;
          value = source.slice(cursor + 1, end);
          cursor = end + 1;
        } else {
          unquotedPattern.lastIndex = cursor;
          const unquoted = unquotedPattern.exec(source);
          if (!unquoted) return null;
          value = unquoted[0];
          cursor = unquotedPattern.lastIndex;
        }
      } else {
        // Restore separator for the next attribute, e.g. controls loop.
        cursor = afterName;
      }
      attributes.set(name, normalizeHtmlExerciseAttribute(tag, name, decodeHtmlExerciseEntities(value)));
    }
    if (!ended) return null;
    tokens.push({ kind: "start", tag, attributes });
  }
  return {
    tokens: tokens.map(token => token.kind === "text"
      ? { ...token, value: normalizeHtmlExerciseSpace(token.value) }
      : token).filter(token => token.kind !== "text" || token.value),
    comments
  };
}

function htmlExerciseTokensMatch(reference, candidate) {
  if (!reference || !candidate) return false;
  // A comment is required in the corresponding exercises. Extra explanatory
  // comments are fine; commented-out required elements do not become tokens.
  const remainingComments = candidate.comments.slice();
  for (const comment of reference.comments) {
    const index = remainingComments.findIndex(value => value === comment ||
      (tokenizeHtmlExercise(comment) && tokenizeHtmlExercise(value) &&
        htmlExerciseTokensMatch(tokenizeHtmlExercise(comment), tokenizeHtmlExercise(value))));
    if (index < 0) return false;
    remainingComments.splice(index, 1);
  }

  // An option inside a datalist may have an explicit or omitted end tag.
  function normalizeDatalistOptions(tokens) {
    let insideDatalist = false;
    let optionOpen = false;
    return tokens.filter(token => {
      if (token.kind === "start" && token.tag === "datalist") insideDatalist = true;
      if (insideDatalist && token.kind === "start" && token.tag === "option") optionOpen = true;
      if (insideDatalist && token.kind === "end" && token.tag === "option" && optionOpen) {
        optionOpen = false;
        return false;
      }
      if (token.kind === "end" && token.tag === "datalist") {
        insideDatalist = false;
        optionOpen = false;
      }
      return true;
    });
  }
  const expected = normalizeDatalistOptions(reference.tokens);
  const actual = normalizeDatalistOptions(candidate.tokens);
  if (expected.length !== actual.length) return false;
  return expected.every((token, index) => {
    const answer = actual[index];
    if (token.kind !== answer.kind || token.tag !== answer.tag) return false;
    if (token.kind === "text") return token.value === answer.value;
    if (token.kind !== "start") return true;
    for (const [name, value] of token.attributes) {
      if (!answer.attributes.has(name) || answer.attributes.get(name) !== value) return false;
    }
    for (const [name, value] of answer.attributes) {
      if (token.attributes.has(name)) continue;
      // Accept optional valid language/direction metadata on the document root
      // when the question does not already specify it.
      if (token.tag === "html" && name === "lang" && /^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(value)) continue;
      if (token.tag === "html" && name === "dir" && ["ltr", "rtl", "auto"].includes(value)) continue;
      return false;
    }
    return true;
  });
}

function evaluateFixCodeAnswer(question, answer) {
  if (typeof answer !== "string" || !answer.trim() || answer === question.starterCode) return false;
  if (question.language === "html" && typeof question.solution === "string" && question.solution.trim()) {
    try {
      return htmlExerciseTokensMatch(tokenizeHtmlExercise(question.solution), tokenizeHtmlExercise(answer));
    } catch (error) {
      return false;
    }
  }
  // Keep the existing grading rules for CSS, JavaScript and other question types.
  return Array.isArray(question.required)
    && question.required.length > 0
    && question.required.every((pattern) => {
      try {
        return new RegExp(pattern, "m").test(answer);
      } catch (error) {
        return false;
      }
    });
}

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
  if (!Object.prototype.hasOwnProperty.call(DATA_FILES, "mcq")
    || !["html", "css", "javascript", "bootstrap"].includes(subjectId)) {
    return Promise.reject(new Error("المادة المختارة غير معروفة."));
  }

  if (!bankCache.has(subjectId)) {
    const request = Promise.all(Object.entries(DATA_FILES).map(async ([type, getPath]) => {
      // Resolve data beside this script so nested routes and a site's base URL
      // cannot redirect requests away from exam/data.
      const dataUrl = new URL(getPath(subjectId), document.currentScript?.src || window.location.href);
      const response = await fetch(dataUrl);
      if (!response.ok) throw new Error(`تعذر تحميل بنك ${type} (${response.status}).`);
      return [type, await response.json()];
    })).then((entries) => {
      const banks = Object.fromEntries(entries);
      const bank = validateBank(banks.mcq, subjectId);
      if (banks.fixCode?.subjectId !== subjectId || !Array.isArray(banks.fixCode.questions)) {
        throw new Error(`بنية بنك تصحيح الكود لمادة ${subjectId} غير صحيحة.`);
      }
      bank.questionTypes = {
        trueFalse: banks.trueFalse,
        fixCode: banks.fixCode
      };
      return bank;
    }).catch((error) => {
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
  const modeSelect = document.getElementById("questionMode");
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
  countSelect.disabled = modeSelect.value === "comprehensive";

  function getAvailableQuestions() {
    if (!currentBank || !lessonSelect.value) {
      return [];
    }
    if (modeSelect.value === "true-false") {
      const questions = makeTrueFalseQuestions(currentBank, lessonSelect.value);
      return difficultySelect.value === "mixed"
        ? questions
        : questions.filter((question) => question.difficulty === difficultySelect.value);
    }
    if (modeSelect.value === "comprehensive") {
      return buildComprehensiveQuestions(currentBank);
    }
    if (modeSelect.value === "fix-code") {
      const questions = makeFixCodeQuestions(currentBank, lessonSelect.value);
      return difficultySelect.value === "mixed"
        ? questions
        : questions.filter((question) => question.difficulty === difficultySelect.value);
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
    if (modeSelect.value === "comprehensive") {
      availabilityMessage.classList.remove("is-warning");
      availabilityMessage.textContent = "الامتحان الشامل لجميع الدروس.";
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
    if (modeSelect.value === "comprehensive") lessonSelect.value = "all";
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
        lessonSelect.replaceChildren(new Option("تعذر تحميل الدروس — أعد اختيار المادة", ""));
        // Keep the failure visible and let the user retry without refreshing.
        lessonSelect.disabled = true;
        const localFileHint = window.location.protocol === "file:"
          ? " افتح المشروع عبر خادم محلي مثل Live Server؛ المتصفح يمنع قراءة ملفات JSON عند فتح الصفحة مباشرة من الجهاز."
          : " تأكد من تشغيل الموقع من مجلد المشروع وأن ملفات exam/data موجودة.";
        showPageError(`تعذر تحميل أسئلة المادة: ${error.message}.${localFileHint}`);
      }
    }
  }

  function showResumeNotice() {
    const notice = document.getElementById("resumeNotice");
    try {
      const current = readStoredValue(EXAM_STORAGE.current);
      if (current && current.status === "in-progress") {
        const supportedModes = ["choice", "true-false", "fix-code", "comprehensive"];
        if (!supportedModes.includes(current.config?.mode)
          || current.questions.some((question) => question.type === "fix-code"
            ? typeof question.starterCode !== "string" || !Array.isArray(question.required)
            : !Array.isArray(question.options))) {
          localStorage.removeItem(EXAM_STORAGE.current);
          return;
        }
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
  modeSelect.addEventListener("change", () => {
    difficultySelect.disabled = !["choice", "true-false", "fix-code"].includes(modeSelect.value);
    countSelect.disabled = modeSelect.value === "comprehensive";
    if (modeSelect.value === "comprehensive" && !lessonSelect.disabled) lessonSelect.value = "all";
    updateAvailability();
  });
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
      lessonId: modeSelect.value === "comprehensive" || lessonSelect.value === "all" ? "all" : Number(lessonSelect.value),
      mode: modeSelect.value,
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
      if (!["choice", "true-false", "fix-code", "comprehensive"].includes(config.mode || "choice")) {
        throw new Error("تعذرت إعادة هذا الامتحان. ابدأ امتحاناً جديداً.");
      }
      subjectSelect.value = config.subjectId;
      timerEnabled.checked = Boolean(config.timeEnabled);
      durationMinutes.disabled = !timerEnabled.checked;
      durationMinutes.value = config.durationMinutes || 20;
      countSelect.value = String(config.requestedCount);
      difficultySelect.value = config.difficulty;
      modeSelect.value = config.mode || "choice";
      countSelect.disabled = modeSelect.value === "comprehensive";
      difficultySelect.disabled = !["choice", "true-false", "fix-code"].includes(modeSelect.value);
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
  } else if (subjectSelect.value) {
    // Browsers can restore the subject selection without firing its change event.
    selectSubject(subjectSelect.value);
  }
}

function startExam(bank, config) {
  const available = config.mode === "comprehensive"
    ? buildComprehensiveQuestions(bank)
    : config.mode === "fix-code"
      ? makeFixCodeQuestions(bank, config.lessonId)
        .filter((question) => config.difficulty === "mixed" || question.difficulty === config.difficulty)
    : config.mode === "true-false"
      ? makeTrueFalseQuestions(bank, config.lessonId)
        .filter((question) => config.difficulty === "mixed" || question.difficulty === config.difficulty)
      : bank.lessons
      .filter((lesson) => config.lessonId === "all" || lesson.id === Number(config.lessonId))
      .flatMap((lesson) => lesson.questions)
      .filter((question) => config.difficulty === "mixed" || question.difficulty === config.difficulty);
  if (!available.length) {
    showPageError("لا توجد أسئلة متاحة لهذه الإعدادات. اختر مستوى صعوبة أو درساً آخر.");
    return;
  }

  const questionLimit = config.mode === "comprehensive" ? available.length : config.requestedCount;
  const selectedQuestions = shuffle(available).slice(0, Math.min(questionLimit, available.length));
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
      const randomizedOptions = question.type === "fix-code"
        ? []
        : shuffle(question.options.map((text, originalIndex) => ({ text, originalIndex })));
      return {
        id: question.id,
        lesson: question.lesson,
        type: question.type || "choice",
        question: question.question,
        ...(question.type === "fix-code" ? {
          starterCode: question.starterCode,
          required: question.required,
          solution: question.solution,
          language: question.language,
          answer: null
        } : {
          options: randomizedOptions.map((option) => option.text),
          correctIndex: randomizedOptions.findIndex((option) => option.originalIndex === question.correctAnswer)
        }),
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
    const answered = isQuestionAnswered(question);
    question.isCorrect = answered && (question.type === "fix-code"
      ? evaluateFixCodeAnswer(question, question.answer)
      : question.selectedIndex === question.correctIndex);
    if (!answered) {
      unansweredCount += 1;
    } else if (question.isCorrect) {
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
  const markForReviewButton = document.getElementById("markForReview");
  const autoAdvanceButton = document.getElementById("autoAdvanceToggle");
  const verifyAnswerButton = document.getElementById("verifyAnswer");
  const reviewLaterPanel = document.getElementById("reviewLaterPanel");
  const reviewLaterItems = document.getElementById("reviewLaterItems");
  let state;
  let timerInterval;
  let advanceTimeout;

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
  state.autoAdvance = state.autoAdvance === true;
  state.questions.forEach((question) => {
    question.reviewLater = question.reviewLater === true;
    question.verified = question.verified === true;
  });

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

  function updateQuestionProgress() {
    const unanswered = state.questions.filter((item) => !isQuestionAnswered(item)).length;
    document.getElementById("unansweredCount").textContent =
      unanswered ? `بقي ${unanswered} سؤالاً دون إجابة.` : "تمت الإجابة عن جميع الأسئلة.";
    Array.from(questionMap.children).forEach((button, index) => {
      const answered = isQuestionAnswered(state.questions[index]);
      button.classList.toggle("answered", answered);
      button.classList.toggle("verified-correct", state.questions[index].verified && state.questions[index].isCorrect === true);
      button.classList.toggle("verified-wrong", state.questions[index].verified && state.questions[index].isCorrect === false);
      button.classList.toggle("marked-for-review", state.questions[index].reviewLater);
      button.setAttribute("aria-label", `انتقل إلى السؤال ${index + 1}${answered ? "، تمت الإجابة" : "، غير مجاب"}`);
    });
    const currentQuestionMarked = state.questions[state.currentIndex].reviewLater;
    const currentQuestion = state.questions[state.currentIndex];
    const questionPanel = document.querySelector(".question-panel");
    questionPanel.classList.toggle("is-marked-for-review", currentQuestionMarked);
    questionPanel.classList.toggle("is-answer-correct", currentQuestion.verified && currentQuestion.isCorrect === true);
    questionPanel.classList.toggle("is-answer-wrong", currentQuestion.verified && currentQuestion.isCorrect === false);
    const verificationFeedback = document.getElementById("verificationFeedback");
    verificationFeedback.hidden = !currentQuestion.verified;
    verificationFeedback.textContent = currentQuestion.verified
      ? currentQuestion.isCorrect ? "إجابة صحيحة" : "إجابة خاطئة"
      : "";
    markForReviewButton.setAttribute("aria-pressed", String(currentQuestionMarked));
    markForReviewButton.classList.toggle("is-marked", currentQuestionMarked);
    markForReviewButton.setAttribute("aria-label", currentQuestionMarked
      ? "إزالة السؤال من المراجعة"
      : "أضف السؤال إلى المراجعة لاحقاً");
    markForReviewButton.title = currentQuestionMarked
      ? "إزالة السؤال من المراجعة"
      : "أضف السؤال إلى المراجعة لاحقاً";
    markForReviewButton.querySelector(".review-star-icon").textContent = currentQuestionMarked ? "★" : "☆";
    autoAdvanceButton.setAttribute("aria-pressed", String(state.autoAdvance));
    autoAdvanceButton.setAttribute("aria-checked", String(state.autoAdvance));
    autoAdvanceButton.classList.toggle("is-active", state.autoAdvance);
    autoAdvanceButton.setAttribute("aria-label", state.autoAdvance
      ? "إيقاف الانتقال التلقائي بعد الإجابة"
      : "تفعيل الانتقال التلقائي بعد الإجابة");
    autoAdvanceButton.title = state.autoAdvance
      ? "إيقاف الانتقال التلقائي"
      : "تفعيل الانتقال التلقائي";
    verifyAnswerButton.disabled = currentQuestion.verified || !isQuestionAnswered(currentQuestion);
    verifyAnswerButton.classList.toggle("is-verified", currentQuestion.verified);
    verifyAnswerButton.textContent = currentQuestion.verified ? "تم التحقق من الإجابة" : "تحقق من الإجابة";

    const markedQuestions = state.questions
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.reviewLater);
    reviewLaterPanel.hidden = markedQuestions.length === 0;
    reviewLaterItems.replaceChildren();
    markedQuestions.forEach(({ index }) => {
      const jumpButton = document.createElement("button");
      jumpButton.type = "button";
      jumpButton.className = "review-later-item";
      jumpButton.textContent = `السؤال ${index + 1}`;
      jumpButton.addEventListener("click", () => {
        state.currentIndex = index;
        saveState();
        renderQuestion();
        document.getElementById("questionText").scrollIntoView({ block: "center", behavior: "smooth" });
      });
      reviewLaterItems.appendChild(jumpButton);
    });
  }

  function advanceAfterAnswer() {
    if (!state.autoAdvance || state.status !== "in-progress" || !finishDialog.hidden
      || state.currentIndex >= state.questions.length - 1) return;
    state.currentIndex += 1;
    saveState();
    renderQuestion();
  }

  function renderQuestion() {
    window.clearTimeout(advanceTimeout);
    const question = state.questions[state.currentIndex];
    const questionNumber = state.currentIndex + 1;
    const progress = Math.round((questionNumber / state.questions.length) * 100);
    document.getElementById("questionCounter").textContent = `السؤال ${questionNumber} من ${state.questions.length}`;
    document.getElementById("progressPercent").textContent = `${progress}%`;
    document.getElementById("progressBar").style.width = `${progress}%`;
    document.getElementById("progressTrack").setAttribute("aria-valuenow", progress);
    document.querySelector(".question-label").textContent = question.type === "true-false"
      ? "صح أو خطأ"
      : question.type === "fix-code" ? "تصحيح الكود" : "ضع دائرة";
    window.ExamCodeFormatter.render(document.getElementById("questionText"), question.question);
    answerOptions.replaceChildren();

    if (question.type === "fix-code") {
      const editorLabel = document.createElement("label");
      editorLabel.className = "code-answer-label";
      editorLabel.textContent = "عدّل الكود ليحقق المطلوب:";
      const editor = document.createElement("textarea");
      editor.className = "code-answer-editor";
      editor.dir = "ltr";
      editor.spellcheck = false;
      editor.setAttribute("aria-label", "محرر تصحيح الكود");
      editor.value = question.answer ?? question.starterCode;
      editor.disabled = question.verified;
      editor.addEventListener("input", () => {
        question.answer = editor.value;
        saveState();
        updateQuestionProgress();
      });
      answerOptions.append(editorLabel, editor);
    } else question.options.forEach((optionText, optionIndex) => {
      const label = document.createElement("label");
      label.className = `answer-option${question.selectedIndex === optionIndex ? " selected" : ""}`;
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "answer";
      radio.value = optionIndex;
      radio.checked = question.selectedIndex === optionIndex;
      radio.disabled = question.verified;
      const text = document.createElement("div");
      text.className = "answer-option-text";
      window.ExamCodeFormatter.render(text, optionText);
      radio.addEventListener("change", () => {
        question.selectedIndex = optionIndex;
        saveState();
        renderQuestion();
        advanceAfterAnswer();
      });
      label.append(radio, text);
      answerOptions.appendChild(label);
    });

    previousButton.disabled = state.currentIndex === 0;
    nextButton.disabled = state.currentIndex === state.questions.length - 1;
    questionMap.replaceChildren();
    state.questions.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = index + 1;
      button.setAttribute("aria-label", `انتقل إلى السؤال ${index + 1}${isQuestionAnswered(item) ? "، تمت الإجابة" : "، غير مجاب"}${item.verified ? "، تم التحقق" : ""}${item.reviewLater ? "، معلّم للمراجعة" : ""}`);
      if (isQuestionAnswered(item)) button.classList.add("answered");
      if (item.reviewLater) button.classList.add("marked-for-review");
      if (item.verified) button.classList.add(item.isCorrect ? "verified-correct" : "verified-wrong");
      if (index === state.currentIndex) button.classList.add("current");
      button.addEventListener("click", () => {
        state.currentIndex = index;
        saveState();
        renderQuestion();
      });
      questionMap.appendChild(button);
    });
    updateQuestionProgress();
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
  markForReviewButton.addEventListener("click", () => {
    const question = state.questions[state.currentIndex];
    question.reviewLater = !question.reviewLater;
    saveState();
    updateQuestionProgress();
  });
  autoAdvanceButton.addEventListener("click", () => {
    state.autoAdvance = !state.autoAdvance;
    window.clearTimeout(advanceTimeout);
    saveState();
    updateQuestionProgress();
    const question = state.questions[state.currentIndex];
    if (question.verified || (question.options && isQuestionAnswered(question))) {
      advanceAfterAnswer();
    }
  });
  verifyAnswerButton.addEventListener("click", () => {
    const question = state.questions[state.currentIndex];
    if (question.verified || !isQuestionAnswered(question)) return;
    question.verified = true;
    question.isCorrect = question.type === "fix-code"
      ? evaluateFixCodeAnswer(question, question.answer)
      : question.selectedIndex === question.correctIndex;
    saveState();
    renderQuestion();
    if (state.autoAdvance) {
      advanceTimeout = window.setTimeout(advanceAfterAnswer, 900);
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
    window.clearTimeout(advanceTimeout);
    const unanswered = state.questions.filter((question) => !isQuestionAnswered(question)).length;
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
