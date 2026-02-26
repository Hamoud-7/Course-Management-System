// - displayCourses() => cards with title, price, instructor
// - findCourseByName() => case-insensitive search
// - enrollStudent() => checks quota and increments enrolled

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const instructors = [
  { id: 1, name: "John Doe", bio: "Experienced programmer with over 10 years of industry experience." },
  { id: 2, name: "Jane Smith", bio: "Data scientist with a passion for teaching." },
  { id: 3, name: "Michael Johnson", bio: "Web development expert with a focus on frontend technologies." },
  { id: 4, name: "Emily Wilson", bio: "Experienced software engineer specializing in Java programming." },
  { id: 5, name: "David Brown", bio: "Machine learning researcher and educator." },
];

const courses = [
  {
    id: "cpp",
    title: "C++ Programming",
    category: "Programming",
    durationWeeks: 10,
    syllabus: "Learn C++ programming language from scratch.",
    price: 99.99,
    quota: 20,
    enrolled: 3,
    instructorId: 1,
    platform: null,
    students: [
      { name: "Alice", email: "alice@example.com" },
      { name: "Bob", email: "bob@example.com" },
      { name: "Charlie", email: "charlie@example.com" },
    ],
  },
  {
    id: "py",
    title: "Python Programming",
    category: "Programming",
    durationWeeks: 8,
    syllabus: "Learn Python programming language fundamentals.",
    price: 79.99,
    quota: 30,
    enrolled: 3,
    instructorId: 2,
    platform: null,
    students: [
      { name: "Emma", email: "emma@example.com" },
      { name: "Oliver", email: "oliver@example.com" },
      { name: "Sophia", email: "sophia@example.com" },
    ],
  },
  {
    id: "web",
    title: "Web Development",
    category: "Web Development",
    durationWeeks: 12,
    syllabus: "Master web development with HTML, CSS, and JavaScript.",
    price: 149.99,
    quota: 25,
    enrolled: 4,
    instructorId: 3,
    platform: null,
    students: [
      { name: "James", email: "james@example.com" },
      { name: "Lily", email: "lily@example.com" },
      { name: "William", email: "william@example.com" },
      { name: "Isabella", email: "isabella@example.com" },
    ],
  },
  {
    id: "java",
    title: "Java Programming",
    category: "Programming",
    durationWeeks: 10,
    syllabus: "Become proficient in Java programming.",
    price: 89.99,
    quota: 20,
    enrolled: 3,
    instructorId: 4,
    platform: null,
    students: [
      { name: "Alice", email: "alice@example.com" },
      { name: "Bob", email: "bob@example.com" },
      { name: "Charlie", email: "charlie@example.com" },
    ],
  },
  {
    id: "ml",
    title: "Machine Learning Fundamentals",
    category: "Machine Learning",
    durationWeeks: 14,
    syllabus: "Learn the basics of machine learning algorithms.",
    price: 129.99,
    quota: 35,
    enrolled: 7,
    instructorId: 5,
    platform: "Coursera",
    students: [
      { name: "Emma", email: "emma@example.com" },
      { name: "Oliver", email: "oliver@example.com" },
      { name: "Sophia", email: "sophia@example.com" },
      { name: "James", email: "james@example.com" },
      { name: "Lily", email: "lily@example.com" },
      { name: "William", email: "william@example.com" },
      { name: "Isabella", email: "isabella@example.com" },
    ],
  },
];

function getInstructor(course) {
  return instructors.find(i => i.id === course.instructorId);
}

function initials(name) {
  return name.split(/\s+/).slice(0,2).map(p => p[0]?.toUpperCase() ?? "").join("");
}

function money(n) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

function normalize(s) {
  return (s ?? "").trim().toLowerCase();
}

function findCourseByName(name) {
  const q = normalize(name);
  return courses.find(c => normalize(c.title) === q) ?? null;
}

function enrollStudent(courseId, name, email) {
  const course = courses.find(c => c.id === courseId);
  if (!course) return { ok: false, message: "Course not found." };

  if (course.enrolled >= course.quota) {
    return { ok: false, message: "Sorry, the course is already full." };
  }

  course.students.push({ name, email });
  course.enrolled += 1;
  return { ok: true, message: "Enrollment successful!" };
}

/** UI */
const els = {
  grid: $("#coursesGrid"),
  empty: $("#emptyState"),
  statCourses: $("#statCourses"),
  statCategories: $("#statCategories"),
  statInstructors: $("#statInstructors"),
  searchInput: $("#searchInput"),
  searchBtn: $("#searchBtn"),
  resetBtn: $("#resetBtn"),
  categoryFilter: $("#categoryFilter"),
  sortSelect: $("#sortSelect"),
  quickCourseSelect: $("#quickCourseSelect"),
  quickName: $("#quickName"),
  quickEmail: $("#quickEmail"),
  quickEnrollBtn: $("#quickEnrollBtn"),
  quickNotice: $("#quickNotice"),

  drawer: $("#drawer"),
  drawerTitle: $("#drawerTitle"),
  drawerCategory: $("#drawerCategory"),
  drawerMeta: $("#drawerMeta"),
  drawerDuration: $("#drawerDuration"),
  drawerQuota: $("#drawerQuota"),
  drawerPlatform: $("#drawerPlatform"),
  drawerSyllabus: $("#drawerSyllabus"),
  drawerInstructor: $("#drawerInstructor"),
  drawerBio: $("#drawerBio"),
  drawerAvatar: $("#drawerAvatar"),
  drawerStudents: $("#drawerStudents"),
  drawerStudentsEmpty: $("#drawerStudentsEmpty"),
  drawerPrice: $("#drawerPrice"),
  drawerEnrollBtn: $("#drawerEnrollBtn"),

  modal: $("#modal"),
  enrollForm: $("#enrollForm"),
  enrollCourseId: $("#enrollCourseId"),
  enrollCourseName: $("#enrollCourseName"),
  enrollName: $("#enrollName"),
  enrollEmail: $("#enrollEmail"),
  enrollNotice: $("#enrollNotice"),

  themeBtn: $("#themeBtn"),
};

let currentView = [...courses];
let activeCourseId = null;

function setNotice(el, msg, kind) {
  el.textContent = msg || "";
  el.classList.remove("ok", "bad");
  if (kind) el.classList.add(kind);
}

function renderStats() {
  const categories = new Set(courses.map(c => c.category));
  els.statCourses.textContent = String(courses.length);
  els.statCategories.textContent = String(categories.size);
  els.statInstructors.textContent = String(instructors.length);
}

function renderCategoryOptions() {
  const categories = Array.from(new Set(courses.map(c => c.category))).sort();
  for (const cat of categories) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    els.categoryFilter.appendChild(opt);
  }
}

function renderQuickSelect() {
  els.quickCourseSelect.innerHTML = "";
  for (const c of courses) {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.title} — ${money(c.price)}`;
    els.quickCourseSelect.appendChild(opt);
  }
}

function sortCourses(list, mode) {
  const arr = [...list];
  switch (mode) {
    case "priceAsc": return arr.sort((a,b) => a.price - b.price);
    case "priceDesc": return arr.sort((a,b) => b.price - a.price);
    case "enrolledDesc": return arr.sort((a,b) => b.enrolled - a.enrolled);
    case "title":
    default:
      return arr.sort((a,b) => a.title.localeCompare(b.title));
  }
}

function applyFilters() {
  const cat = els.categoryFilter.value;
  const sortMode = els.sortSelect.value;

  let list = [...courses];

  const q = normalize(els.searchInput.value);
  if (q) {
    // Soft search (contains)
    list = list.filter(c => normalize(c.title).includes(q));
  }

  if (cat !== "all") list = list.filter(c => c.category === cat);

  currentView = sortCourses(list, sortMode);
  renderGrid();
}

function renderGrid() {
  els.grid.innerHTML = "";

  if (currentView.length === 0) {
    els.empty.hidden = false;
    return;
  }
  els.empty.hidden = true;

  for (const c of currentView) {
    const inst = getInstructor(c);
    const card = document.createElement("article");
    card.className = "course";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open ${c.title}`);
    card.addEventListener("click", () => openDrawer(c.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDrawer(c.id); }
    });

    card.innerHTML = `
      <div class="course-top">
        <div class="badge">${c.category}</div>
        <div class="badge">${c.enrolled}/${c.quota} enrolled</div>
      </div>
      <h3>${c.title}</h3>
      <p>${inst.name}</p>
      <div class="course-meta">
        <div class="price-tag">${money(c.price)}</div>
        <div class="small">${c.durationWeeks} weeks</div>
      </div>
    `;
    els.grid.appendChild(card);
  }
}

function openDrawer(courseId) {
  const c = courses.find(x => x.id === courseId);
  if (!c) return;

  activeCourseId = c.id;
  const inst = getInstructor(c);

  els.drawerCategory.textContent = c.category;
  els.drawerTitle.textContent = c.title;
  els.drawerMeta.textContent = `${inst.name} • ${c.durationWeeks} weeks`;
  els.drawerDuration.textContent = `${c.durationWeeks} weeks`;
  els.drawerQuota.textContent = `${c.enrolled}/${c.quota} enrolled`;
  els.drawerSyllabus.textContent = c.syllabus;
  els.drawerInstructor.textContent = inst.name;
  els.drawerBio.textContent = inst.bio;
  els.drawerAvatar.textContent = initials(inst.name) || "IN";
  els.drawerPrice.textContent = money(c.price);

  if (c.platform) {
    els.drawerPlatform.hidden = false;
    els.drawerPlatform.textContent = `Platform: ${c.platform}`;
  } else {
    els.drawerPlatform.hidden = true;
  }

  els.drawerStudents.innerHTML = "";
  if (c.students.length === 0) {
    els.drawerStudentsEmpty.hidden = false;
  } else {
    els.drawerStudentsEmpty.hidden = true;
    for (const s of c.students) {
      const li = document.createElement("li");
      li.textContent = `${s.name} (${s.email})`;
      els.drawerStudents.appendChild(li);
    }
  }

  els.drawerEnrollBtn.disabled = c.enrolled >= c.quota;
  els.drawerEnrollBtn.textContent = (c.enrolled >= c.quota) ? "Course Full" : "Enroll";

  showOverlay("drawer", true);
}

function showOverlay(which, open) {
  const el = which === "drawer" ? els.drawer : els.modal;
  el.setAttribute("aria-hidden", open ? "false" : "true");
  document.body.style.overflow = open ? "hidden" : "";
}

function openEnrollModal(courseId) {
  const c = courses.find(x => x.id === courseId);
  if (!c) return;

  els.enrollCourseId.value = c.id;
  els.enrollCourseName.value = c.title;
  els.enrollName.value = "";
  els.enrollEmail.value = "";
  setNotice(els.enrollNotice, "", null);

  showOverlay("modal", true);
  els.enrollName.focus();
}

function closeAll() {
  showOverlay("modal", false);
  showOverlay("drawer", false);
}

function wireCloseHandlers() {
  $$("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
      closeAll();
    });
  });

  document.addEventListener("keydown", (e) => {
    const open = els.drawer.getAttribute("aria-hidden") === "false" || els.modal.getAttribute("aria-hidden") === "false";
    if (open && e.key === "Escape") closeAll();
  });
}

function updateAfterEnrollment(courseId, noticeEl) {
  if (activeCourseId === courseId) openDrawer(courseId);
  applyFilters();
  renderQuickSelect();
  if (noticeEl) setTimeout(() => setNotice(noticeEl, "", null), 3500);
}

function wireEvents() {
  els.searchBtn.addEventListener("click", () => applyFilters());
  els.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyFilters();
  });
  els.resetBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    els.categoryFilter.value = "all";
    els.sortSelect.value = "title";
    applyFilters();
  });

  els.categoryFilter.addEventListener("change", applyFilters);
  els.sortSelect.addEventListener("change", applyFilters);

  els.drawerEnrollBtn.addEventListener("click", () => {
    if (!activeCourseId) return;
    openEnrollModal(activeCourseId);
  });

  els.enrollForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const courseId = els.enrollCourseId.value;
    const name = els.enrollName.value.trim();
    const email = els.enrollEmail.value.trim();

    if (!name || !email) {
      setNotice(els.enrollNotice, "Please provide name and email.", "bad");
      return;
    }

    const res = enrollStudent(courseId, name, email);
    setNotice(els.enrollNotice, res.message, res.ok ? "ok" : "bad");

    if (res.ok) {
      updateAfterEnrollment(courseId, els.enrollNotice);
      setTimeout(() => showOverlay("modal", false), 700);
    }
  });

  els.quickEnrollBtn.addEventListener("click", () => {
    const courseId = els.quickCourseSelect.value;
    const name = els.quickName.value.trim();
    const email = els.quickEmail.value.trim();

    if (!name || !email) {
      setNotice(els.quickNotice, "Please enter your name and email.", "bad");
      return;
    }

    const res = enrollStudent(courseId, name, email);
    setNotice(els.quickNotice, res.message, res.ok ? "ok" : "bad");
    if (res.ok) {
      els.quickName.value = "";
      els.quickEmail.value = "";
      updateAfterEnrollment(courseId, els.quickNotice);
    }
  });
  els.searchBtn.addEventListener("click", () => {
    const exact = findCourseByName(els.searchInput.value);
    if (exact) openDrawer(exact.id);
  });
  
  els.themeBtn.addEventListener("click", () => {
    const root = document.documentElement;
    const cur = root.getAttribute("data-theme");
    root.setAttribute("data-theme", cur === "light" ? "dark" : "light");
    localStorage.setItem("edunity_theme", root.getAttribute("data-theme"));
  });
}

function restoreTheme() {
  const saved = localStorage.getItem("edunity_theme");
  if (saved === "light" || saved === "dark") {
    document.documentElement.setAttribute("data-theme", saved);
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
  }
}

function init() {
  restoreTheme();
  renderStats();
  renderCategoryOptions();
  renderQuickSelect();
  wireCloseHandlers();
  wireEvents();
  applyFilters();
}

init();
