const categories = [
  {
    id: "HTML",
    label: "HTML",
    lessons: [
      {
        number: "01",
        title: "إنشاء صفحة إنترنت بسيطة",
        description: "تعرف على بنية صفحة HTML والعناصر الدلالية والعناوين واتجاه المحتوى.",
        folder: "الدرس الأول",
        topics: ["بنية HTML", "العناوين والعناصر", "الأقسام والتذييل"]
      },
      {
        number: "02",
        title: "العناصر النصية وتنظيم المحتوى",
        description: "تدرب على الفقرات والقوائم والروابط وعناصر تنسيق النصوص والحاويات.",
        folder: "الدرس الثاني",
        topics: ["الفقرات والقوائم", "الروابط", "تنسيق النصوص"]
      },
      {
        number: "03",
        title: "الوسائط المتعددة والجداول",
        description: "اعرض الصور والفيديو والصوت وأنشئ الجداول ودمج خلاياها.",
        folder: "الدرس الثالث",
        topics: ["الصور والوسائط", "الفيديو والصوت", "الجداول"]
      },
      {
        number: "04",
        title: "استخدام النماذج",
        description: "أنشئ نماذج إدخال وأنواع حقول وأزرار وقوائم للتسجيل والتواصل.",
        folder: "الدرس الرابع",
        topics: ["حقول الإدخال", "الأزرار والقوائم", "النماذج متعددة الصفحات"]
      }
    ]
  },
  {
    id: "CSS",
    label: "CSS",
    lessons: [
      {
        number: "01",
        title: "طرق إضافة CSS والمحددات",
        description: "تعرّف على التنسيق الخارجي والداخلي والمباشر، واستخدم class وid لتحديد العناصر.",
        folder: "الدرس الاول",
        topics: ["ربط ملف CSS", "Class و ID", "الألوان والخطوط"]
      },
      {
        number: "02",
        title: "تنسيق النصوص والصندوق والألوان",
        description: "طبّق خصائص النصوص والخطوط والحدود والمسافات، وتعرّف على طرق كتابة الألوان.",
        folder: "الدرس الثاني",
        topics: ["تنسيق النصوص", "الحدود والمسافات", "قيم الألوان"]
      },
      {
        number: "03",
        title: "الخلفيات والمواضع والعرض",
        description: "استكشف الخلفيات والمواضع وخصائص العرض والإخفاء ومؤشر الفأرة.",
        folder: "الدرس الثالث",
        topics: ["الخلفيات والصور", "Position و Overflow", "Display و Visibility"]
      },
      {
        number: "04",
        title: "القوائم والجداول وتخطيط الصفحة",
        description: "نسّق القوائم والجداول، وجرّب الأعمدة المتعددة وتخطيطات Grid.",
        folder: "الدرس الرابع",
        topics: ["القوائم وشريط التنقل", "الجداول والأعمدة", "Grid وتخطيط الموقع"]
      }
    ]
  },
  {
    id: "JS",
    label: "JavaScript",
    lessons: [
      {
        number: "01",
        title: "أساسيات JavaScript",
        description: "تعرف على طرق تضمين JavaScript واستخدام الإدخال والإخراج والدوال الحسابية البسيطة.",
        folder: "الدرس الأول",
        topics: ["تضمين JavaScript", "alert وprompt", "المتغيرات والحسابات"]
      },
      {
        number: "02",
        title: "الجمل الشرطية",
        description: "تدرب على if وelse وswitch لاتخاذ القرار وفحص الحالات المختلفة.",
        folder: "الدرس الثاني",
        topics: ["if وelse", "سلسلة الشروط", "switch وcase"]
      },
      {
        number: "03",
        title: "الحلقات والمصفوفات والدوال",
        description: "استخدم الحلقات والمصفوفات والدوال لتنفيذ التكرار وإجراء العمليات.",
        folder: "الدرس الثالث",
        topics: ["الحلقات", "المصفوفات", "الدوال والاستدعاء الذاتي"]
      },
      {
        number: "04",
        title: "التعامل مع نماذج HTML",
        description: "اقرأ حقول النماذج وتحقق من المدخلات وتعامل مع الأحداث والحاسبة.",
        folder: "الدرس الرابع",
        topics: ["حقول النماذج", "التحقق والأحداث", "مشاريع تفاعلية"]
      }
    ]
  },
  {
    id: "Bootstrap",
    label: "Bootstrap",
    lessons: [
      {
        number: "01",
        title: "Bootstrap 4.3.1 — أمثلة عملية",
        description: "تصفّح دروس الشبكات والنصوص والأزرار والنماذج والبطاقات ومكوّنات Bootstrap.",
        folder: "Bootstrap 4.3.1",
        file: "resources/bootstrap 4.3.1/index.html",
        zip: "download/Bootstrap/Bootstrap 4.3.1.zip",
        topics: ["نظام الشبكة", "المكوّنات", "البطاقات والنماذج"]
      }
    ]
  }
];

const lessonGrid = document.getElementById("lessonGrid");
const lessonSearch = document.getElementById("lessonSearch");
const lessonTotal = document.getElementById("lessonTotal");
const clearSearchButton = document.getElementById("clearSearch");
const sortLessons = document.getElementById("sortLessons");
const filterButtons = document.querySelectorAll(".filter-button");
const examPicker = document.getElementById("examPicker");
const examUnit = document.getElementById("examUnit");
const examLesson = document.getElementById("examLesson");
const examSelection = document.getElementById("examSelection");
const showContentLink = document.querySelector('.hero-button[href="#lessons"]');

function revealPageContent(targetId) {
  const selectedSection = document.getElementById(targetId);
  if (!selectedSection || !selectedSection.classList.contains("reveal-on-start")) {
    return;
  }

  document.querySelectorAll(".reveal-on-start").forEach((section) => {
    section.hidden = section !== selectedSection
      && !(targetId === "lessons" && section.id === "lessonHelp");
  });
  showContentLink.setAttribute("aria-expanded", "true");
}

document.querySelectorAll(".topbar-nav a, .footer-nav a, .hero-button[href='#lessons']").forEach((link) => {
  link.addEventListener("click", () => revealPageContent(link.hash.slice(1)));
});

let activeCategory = "all";
let sortOrder = "default";

document.querySelectorAll("[data-count]").forEach((counter) => {
  const categoryId = counter.dataset.count;
  const count = categoryId === "all"
    ? categories.reduce((total, category) => total + category.lessons.length, 0)
    : categories.find((category) => category.id === categoryId).lessons.length;
  counter.textContent = count;
});

categories.forEach((category) => {
  const option = document.createElement("option");
  option.value = category.id;
  option.textContent = category.label;
  examUnit.appendChild(option);
});

examUnit.addEventListener("change", () => {
  examLesson.replaceChildren();
  examSelection.textContent = "";

  const category = categories.find((item) => item.id === examUnit.value);
  if (!category) {
    examLesson.disabled = true;
    examLesson.add(new Option("اختر الوحدة أولاً", ""));
    return;
  }

  examLesson.disabled = false;
  examLesson.add(new Option("اختر الدرس", ""));
  category.lessons.forEach((lesson) => {
    examLesson.add(new Option(lesson.title, lesson.number));
  });
});

examLesson.addEventListener("change", () => {
  examSelection.textContent = "";
});

examPicker.addEventListener("submit", (event) => {
  event.preventDefault();
  const category = categories.find((item) => item.id === examUnit.value);
  const lesson = category && category.lessons.find((item) => item.number === examLesson.value);

  if (!lesson) {
    examSelection.textContent = "اختر الوحدة والدرس أولاً.";
    return;
  }

  examSelection.textContent = `تم اختيار «${lesson.title}». سيتم إضافة أسئلة الامتحان لاحقاً.`;
});

function lessonFileUrl(lesson, filename) {
  return encodeURI(lesson.file || `resources/${lesson.category}/${lesson.folder}/${filename}`);
}

function lessonZipUrl(category, lesson) {
  return encodeURI(lesson.zip || `download/${category.id}/${lesson.folder}.zip`);
}

function createLessonCard(category, lesson) {
  const resourceLesson = { ...lesson, category: category.id };
  const card = document.createElement("article");
  card.className = "lesson-card";

  const top = document.createElement("div");
  top.className = "card-top";
  top.innerHTML = `
    <span class="lesson-number">${lesson.number}</span>
    <span class="category-pill">${category.label}</span>
  `;

  const heading = document.createElement("h3");
  heading.textContent = lesson.title;

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = lesson.description;

  const topics = document.createElement("div");
  topics.className = "topic-list";
  lesson.topics.forEach((topic) => {
    const tag = document.createElement("span");
    tag.className = "topic-tag";
    tag.textContent = topic;
    topics.appendChild(tag);
  });

  const openLink = document.createElement("a");
  openLink.className = "open-lesson";
  openLink.href = lessonFileUrl(resourceLesson, "index.html");
  openLink.target = "_blank";
  openLink.rel = "noopener";
  openLink.innerHTML = '<span>افتح الدرس</span><span aria-hidden="true">↗</span>';

  const downloadLink = document.createElement("a");
  downloadLink.className = "download-zip btn btn-primary";
  downloadLink.href = lessonZipUrl(category, lesson);
  downloadLink.download = lesson.downloadName || `${lesson.folder}.zip`;
  downloadLink.setAttribute("aria-label", `تنزيل ${lesson.title} كملف ZIP`);
  downloadLink.innerHTML = '<span class="zip-icon" aria-hidden="true">ZIP</span><span>تنزيل الدرس</span><span aria-hidden="true">↓</span>';

  const actions = document.createElement("div");
  actions.className = "card-actions";
  actions.append(openLink, downloadLink);

  card.append(top, heading, description, topics, actions);
  return card;
}

function renderLessons() {
  const query = lessonSearch.value.trim().toLocaleLowerCase("ar");
  const selectedCategories = activeCategory === "all"
    ? categories
    : categories.filter((category) => category.id === activeCategory);
  const lessons = selectedCategories.flatMap((category) =>
    category.lessons
      .filter((lesson) => `${lesson.title} ${lesson.description} ${category.label}`.toLocaleLowerCase("ar").includes(query))
      .map((lesson) => ({ category, lesson }))
  );

  if (sortOrder !== "default") {
    lessons.sort((first, second) => {
      const direction = sortOrder === "az" ? 1 : -1;
      return direction * first.lesson.title.localeCompare(second.lesson.title, "ar");
    });
  }

  lessonGrid.replaceChildren();
  lessonTotal.textContent = `${lessons.length} ${lessons.length === 1 ? "درس" : "دروس"}`;
  clearSearchButton.hidden = !lessonSearch.value;

  if (lessons.length) {
    lessons.forEach(({ category, lesson }) => {
      lessonGrid.appendChild(createLessonCard(category, lesson));
    });
    return;
  }

  const empty = document.createElement("div");
  empty.className = "empty-message";
  empty.innerHTML = query
    ? '<span class="empty-icon" aria-hidden="true">⌕</span><h3>ما لقينا دروس بهذا الاسم</h3><p>جرّب كلمة بحث مختلفة أو اختر مادة أخرى.</p>'
    : '<span class="empty-icon" aria-hidden="true">✦</span><h3>الدروس قيد الإضافة</h3><p>سيتم نشر الدروس هنا عند تجهيز ملفاتها.</p>';
  lessonGrid.appendChild(empty);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderLessons();
  });
});

lessonSearch.addEventListener("input", renderLessons);
clearSearchButton.addEventListener("click", () => {
  lessonSearch.value = "";
  renderLessons();
  lessonSearch.focus();
});
sortLessons.addEventListener("change", () => {
  sortOrder = sortLessons.value;
  renderLessons();
});
renderLessons();
