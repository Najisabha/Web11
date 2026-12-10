const RESULT_KEY = "web11_exam_result";
const DIFFICULTY_LABELS = {
  easy: "سهل",
  medium: "متوسط",
  hard: "صعب"
};

function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const parts = [minutes, seconds].map((part) => String(part).padStart(2, "0"));
  return hours ? `${String(hours).padStart(2, "0")}:${parts[0]}:${parts[1]}` : parts.join(":");
}

function getAssessment(percentage) {
  if (percentage >= 90) return "ممتاز";
  if (percentage >= 80) return "جيد جداً";
  if (percentage >= 70) return "جيد";
  if (percentage >= 60) return "مقبول";
  return "يحتاج إلى المزيد من التدريب";
}

function appendReviewItem(question, index) {
  const isUnanswered = question.selectedIndex === null;
  const isCorrect = !isUnanswered && question.selectedIndex === question.correctIndex;
  const card = document.createElement("article");
  card.className = `review-card ${isUnanswered ? "is-unanswered" : isCorrect ? "is-correct" : "is-wrong"}`;

  const title = document.createElement("div");
  title.className = "review-question";
  window.ExamCodeFormatter.render(title, `${index + 1}. ${question.question}`);
  const metadata = document.createElement("div");
  metadata.className = "review-meta";
  const status = document.createElement("span");
  status.className = "review-badge";
  status.textContent = isUnanswered ? "غير مجاب" : isCorrect ? "إجابة صحيحة" : "إجابة خاطئة";
  const difficulty = document.createElement("span");
  difficulty.className = "review-badge";
  difficulty.textContent = `الصعوبة: ${DIFFICULTY_LABELS[question.difficulty] || question.difficulty}`;
  metadata.append(status, difficulty);

  const options = document.createElement("ol");
  options.className = "review-options";
  question.options.forEach((optionText, optionIndex) => {
    const option = document.createElement("li");
    option.className = "review-option";
    if (optionIndex === question.correctIndex) {
      option.classList.add("is-answer");
    }
    if (optionIndex === question.selectedIndex && !isCorrect) {
      option.classList.add("is-selected-wrong");
    }
    const label = optionIndex === question.correctIndex
      ? isCorrect ? "إجابتك والإجابة الصحيحة: " : "الإجابة الصحيحة: "
      : optionIndex === question.selectedIndex
        ? "إجابتك: "
        : "";
    if (label) {
      const prefix = document.createElement("strong");
      prefix.className = "review-option-label";
      prefix.textContent = label;
      option.appendChild(prefix);
    }
    const formattedOption = document.createElement("div");
    formattedOption.className = "review-option-text";
    window.ExamCodeFormatter.render(formattedOption, optionText);
    option.appendChild(formattedOption);
    options.appendChild(option);
  });

  const explanation = document.createElement("div");
  explanation.className = "review-explanation";
  window.ExamCodeFormatter.render(explanation, question.explanation);
  card.append(title, metadata, options, explanation);
  return card;
}

function showResult() {
  const fallback = document.getElementById("resultFallback");
  const content = document.getElementById("resultContent");
  let result;
  try {
    const stored = localStorage.getItem(RESULT_KEY);
    result = stored ? JSON.parse(stored) : null;
  } catch (error) {
    fallback.hidden = false;
    fallback.querySelector("p").textContent = `تعذر قراءة النتيجة المحفوظة: ${error.message}`;
    return;
  }

  if (!result || result.status !== "completed" || !result.summary || !Array.isArray(result.questions)) {
    fallback.hidden = false;
    return;
  }

  content.hidden = false;
  document.getElementById("resultSubtitle").textContent =
    `${result.subjectName} — ${result.lessonTitle}`;
  document.getElementById("scoreValue").textContent =
    `${result.summary.score} / ${result.summary.totalMarks}`;
  const percentage = result.summary.percentage;
  document.getElementById("percentageValue").textContent =
    `${Number.isInteger(percentage) ? percentage : percentage.toFixed(2)}%`;
  document.getElementById("performanceRating").textContent = getAssessment(percentage);
  document.getElementById("correctCount").textContent = result.summary.correctCount;
  document.getElementById("wrongCount").textContent = result.summary.wrongCount;
  document.getElementById("unansweredCount").textContent = result.summary.unansweredCount;
  document.getElementById("elapsedTime").textContent = formatDuration(result.summary.elapsedSeconds);
  document.getElementById("reviewCount").textContent = `${result.questions.length} أسئلة`;

  const reviewList = document.getElementById("reviewList");
  reviewList.replaceChildren();
  result.questions.forEach((question, index) => {
    reviewList.appendChild(appendReviewItem(question, index));
  });
  document.getElementById("retryExam").addEventListener("click", () => {
    window.location.href = "index.html?retry=1";
  });
}

showResult();
