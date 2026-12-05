/* عالم التكنولوجيا الذكي: منطق التطبيق */
(function () {
  "use strict";
  var D = window.DATA, KEY = "stw_progress_v1";
  var app = document.getElementById("app");

  /* ---------- الحالة والحفظ المحلي ---------- */
  function defState() { return { name: "", lessons: [], quiz: {}, games: {}, played: [], points: 0, badges: [], sound: true }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); return Object.assign(defState(), s || {}); } catch (e) { return defState(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* التخزين غير متاح: يستمر التطبيق بدون حفظ */ } }

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function stars(n, total) { total = total || 3; var h = ""; for (var i = 0; i < total; i++) h += i < n ? "★" : '<span class="off">★</span>'; return '<span class="stars" aria-label="' + n + ' من ' + total + ' نجوم">' + h + "</span>"; }
  function starsFor(pct) { return pct >= 85 ? 3 : pct >= 60 ? 2 : 1; }
  function totalStars() {
    var t = 0, k;
    for (k in S.games) t += S.games[k];
    for (k in S.quiz) t += starsFor(S.quiz[k]);
    return t;
  }
  function msgFor(pct) {
    if (pct === 100) return "ممتاز جداً! علامة كاملة، أنت بطل التكنولوجيا! 🌟";
    if (pct >= 80) return "رائع! أداء مميز، استمر على هذا المستوى! 👏";
    if (pct >= 60) return "جيد جداً! قليل من المراجعة وستصل للقمة 💪";
    if (pct >= 40) return "محاولة جيدة! راجع الدرس وجرّب مرة أخرى، أنت قادر 😊";
    return "لا تقلق، التعلم يحتاج محاولات. راجع الدرس وأعد المحاولة! 🌱";
  }
  var OKMSG = ["أحسنت! 🎉", "إجابة صحيحة! ⭐", "رائع! 👏", "ممتاز! 🌟", "عظيم! 💪"];
  var NOMSG = ["حاول مرة أخرى 💡", "ليست هذه الإجابة 🤔", "لا بأس، تعلّم منها 🌱"];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- الصوت (اختياري) ---------- */
  var actx = null;
  function tone(freq, start, dur, type) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine"; o.frequency.value = freq; o.connect(g); g.connect(actx.destination);
      var t = actx.currentTime + start; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* لا صوت */ }
  }
  function sfx(kind) {
    if (!S.sound) return;
    if (kind === "ok") { tone(660, 0, 0.12); tone(880, 0.1, 0.18); }
    else if (kind === "no") { tone(220, 0, 0.25, "triangle"); }
    else if (kind === "win") { tone(523, 0, 0.14); tone(659, 0.14, 0.14); tone(784, 0.28, 0.14); tone(1047, 0.42, 0.3); }
    else if (kind === "click") { tone(500, 0, 0.05); }
  }
  function updateSoundBtn() { var b = document.getElementById("soundBtn"); b.textContent = S.sound ? "🔊" : "🔇"; b.setAttribute("aria-pressed", S.sound ? "true" : "false"); }

  /* ---------- مكافآت وشارات ---------- */
  function toast(msg) {
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  function confetti() {
    var c = document.createElement("div"); c.className = "confetti"; var em = ["🎉", "⭐", "✨", "🌟", "💜", "💙"];
    for (var i = 0; i < 24; i++) { var s = document.createElement("i"); s.textContent = em[i % em.length]; s.style.left = Math.random() * 100 + "%"; s.style.animationDelay = Math.random() * 0.8 + "s"; c.appendChild(s); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 3500);
  }
  function checkBadges() { return;
    var have = S.badges, now = [];
    function give(id, cond) { if (cond && have.indexOf(id) < 0) { have.push(id); now.push(id); } }
    var qv = Object.keys(S.quiz).map(function (k) { return S.quiz[k]; });
    give("first", S.lessons.length >= 1);
    give("alllessons", S.lessons.length >= D.lessons.length);
    give("quiz80", qv.some(function (v) { return v >= 80; }));
    give("perfect", qv.some(function (v) { return v === 100; }));
    give("allquizzes", D.lessons.every(function (l) { return (S.quiz[l.id] || 0) >= 60; }));
    give("gamer", S.played.length >= 4);
    give("points100", S.points >= 100);
    give("points300", S.points >= 300);
    give("stars12", totalStars() >= 12);
    if (now.length) {
      var names = now.map(function (id) { return D.badges.filter(function (b) { return b.id === id; })[0]; });
      toast("🏆 شارة جديدة: " + names.map(function (b) { return b.icon + " " + b.name; }).join(" و "));
      confetti(); sfx("win");
    }
  }
  function addPoints(n) { S.points = Math.max(0, S.points + n); save(); }
  function commit() { save(); checkBadges(); save(); }

  /* ---------- الرسوم التوضيحية للدروس (SVG) ---------- */
  var SV = {
    tech: '<svg viewBox="0 0 300 160" role="img" aria-label="تكنولوجيا"><circle cx="150" cy="80" r="46" fill="#fde68a"/><path d="M150 46a28 28 0 0 0-14 52v10h28V98a28 28 0 0 0-14-52z" fill="#fff"/><rect x="136" y="110" width="28" height="6" rx="3" fill="#7c3aed"/><rect x="140" y="119" width="20" height="6" rx="3" fill="#7c3aed"/><g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M150 16v14M92 36l10 10M208 36l-10 10M70 80H56M244 80h-14"/></g><g fill="#fff"><circle cx="40" cy="130" r="14"/><circle cx="262" cy="128" r="16"/></g><path d="M34 130h12M40 124v12" stroke="#14b8a6" stroke-width="3"/><path d="M255 128h14M262 121v14" stroke="#7c3aed" stroke-width="3"/></svg>',
    computer: '<svg viewBox="0 0 300 160" role="img" aria-label="الكمبيوتر"><rect x="70" y="14" width="160" height="100" rx="10" fill="#fff"/><rect x="78" y="22" width="144" height="84" rx="6" fill="#0ea5e9"/><circle cx="150" cy="64" r="20" fill="#fde68a"/><path d="M141 64l6 6 12-13" stroke="#7c3aed" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="138" y="114" width="24" height="14" fill="#fff"/><rect x="112" y="128" width="76" height="8" rx="4" fill="#fff"/><rect x="14" y="60" width="38" height="78" rx="8" fill="#a78bfa"/><circle cx="33" cy="78" r="5" fill="#fde68a"/><rect x="22" y="96" width="22" height="4" fill="#fff"/><rect x="22" y="106" width="22" height="4" fill="#fff"/><rect x="78" y="142" width="110" height="12" rx="4" fill="#5eead4"/><ellipse cx="230" cy="148" rx="12" ry="8" fill="#fde68a"/></svg>',
    io: '<svg viewBox="0 0 300 160" role="img" aria-label="الإدخال والإخراج"><rect x="14" y="50" width="86" height="50" rx="8" fill="#fff"/><g fill="#14b8a6"><rect x="22" y="58" width="12" height="10" rx="2"/><rect x="38" y="58" width="12" height="10" rx="2"/><rect x="54" y="58" width="12" height="10" rx="2"/><rect x="70" y="58" width="12" height="10" rx="2"/><rect x="26" y="74" width="48" height="10" rx="2"/></g><path d="M104 75h40" stroke="#fde68a" stroke-width="6" stroke-linecap="round"/><path d="M138 66l12 9-12 9" fill="none" stroke="#fde68a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="156" y="40" width="64" height="48" rx="5" fill="#fff"/><rect x="161" y="45" width="54" height="36" rx="3" fill="#a78bfa"/><rect x="180" y="88" width="16" height="8" fill="#fff"/><rect x="170" y="96" width="36" height="5" rx="2" fill="#fff"/><rect x="232" y="56" width="52" height="34" rx="6" fill="#fff"/><rect x="240" y="40" width="36" height="18" fill="#fde68a"/><rect x="240" y="80" width="36" height="22" fill="#fff" stroke="#14b8a6" stroke-width="2"/><text x="57" y="132" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">إدخال</text><text x="188" y="132" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">إخراج</text></svg>',
    internet: '<svg viewBox="0 0 300 160" role="img" aria-label="الإنترنت"><circle cx="150" cy="80" r="56" fill="#fff"/><circle cx="150" cy="80" r="50" fill="#0ea5e9"/><g fill="none" stroke="#fff" stroke-width="3"><ellipse cx="150" cy="80" rx="22" ry="50"/><path d="M100 80h100M108 56h84M108 104h84"/></g><path d="M118 52c10-8 22-4 24 6s-10 12-6 22-16 8-22-2-6-18 4-26zM170 90c8-4 18 2 18 12s-10 12-18 6-8-14 0-18z" fill="#14b8a6" opacity=".9"/><g fill="#fde68a"><circle cx="46" cy="40" r="10"/><circle cx="254" cy="44" r="10"/><circle cx="52" cy="124" r="10"/><circle cx="250" cy="122" r="10"/></g><g stroke="#fde68a" stroke-width="3"><path d="M54 44l50 20M246 48l-50 20M58 120l48-18M242 118l-48-14"/></g></svg>',
    security: '<svg viewBox="0 0 300 160" role="img" aria-label="الأمان الرقمي"><path d="M150 12l62 22v42c0 38-26 62-62 74-36-12-62-36-62-74V34z" fill="#fff"/><path d="M150 24l50 18v34c0 30-20 50-50 60-30-10-50-30-50-60V42z" fill="#7c3aed"/><rect x="128" y="74" width="44" height="36" rx="6" fill="#fde68a"/><path d="M135 74V64a15 15 0 0 1 30 0v10" fill="none" stroke="#fde68a" stroke-width="7"/><circle cx="150" cy="90" r="5" fill="#7c3aed"/><g fill="#5eead4"><circle cx="40" cy="50" r="7"/><circle cx="262" cy="108" r="7"/></g></svg>',
    ai: '<svg viewBox="0 0 300 160" role="img" aria-label="الذكاء الاصطناعي"><line x1="150" y1="14" x2="150" y2="34" stroke="#fff" stroke-width="5"/><circle cx="150" cy="12" r="8" fill="#fde68a"/><rect x="92" y="34" width="116" height="92" rx="24" fill="#fff"/><rect x="104" y="48" width="92" height="52" rx="16" fill="#7c3aed"/><circle cx="130" cy="74" r="11" fill="#5eead4"/><circle cx="170" cy="74" r="11" fill="#5eead4"/><circle cx="130" cy="74" r="4" fill="#1e1b4b"/><circle cx="170" cy="74" r="4" fill="#1e1b4b"/><path d="M134 112q16 10 32 0" stroke="#7c3aed" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="72" y="62" width="14" height="30" rx="6" fill="#fde68a"/><rect x="214" y="62" width="14" height="30" rx="6" fill="#fde68a"/><g fill="#fff" opacity=".9"><circle cx="40" cy="40" r="5"/><circle cx="260" cy="130" r="6"/><circle cx="256" cy="36" r="4"/></g></svg>'
  };

  /* ---------- التنقل ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, ""); var p = h.split("/");
    return { name: p[0] || "home", id: p[1], raw: h };
  }
  function go(h) { location.hash = h; }
  function setActive(name) {
    var map = { home: "home", lessons: "lessons", lesson: "lessons", quizzes: "quizzes", quiz: "quizzes", games: "games", game: "games", about: "home" };
    var cur = map[name] || "home";
    [].forEach.call(document.querySelectorAll("[data-r]"), function (a) { a.classList.toggle("on", a.getAttribute("data-r") === cur); });
  }
  function mount(html) {
    app.innerHTML = html; app.classList.remove("view"); void app.offsetWidth; app.classList.add("view");
    if (window.__pg) { window.__pg.run(true); setTimeout(function(){ window.__pg.run(true); }, 80); }
    window.scrollTo(0, 0);
  }

  var cleanup = null;
  function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    var r = route(); setActive(r.name);
    document.body.classList.toggle("paging", r.name === "lesson");
    document.body.classList.toggle("vcenter", r.name === "lesson" || r.name === "quiz" || r.name === "game");
    if (r.name !== "lesson") { LSN_ID = null; }
    var logged = false; try { logged = sessionStorage.getItem("stw_in") === "1"; } catch (e) { logged = !!window.__in; }
    document.body.classList.toggle("login", !logged);
    if (!logged) { vLogin(); document.title = "تسجيل الدخول | عالم التكنولوجيا الذكي"; return; }
    var V = { home: vHome, lessons: vLessons, lesson: vLesson, quizzes: vQuizzes, quiz: vQuiz, games: vGames, game: vGame, about: vAbout };
    (V[r.name] || vHome)(r);
    document.title = "عالم التكنولوجيا الذكي | Smart Technology World";
  }

  /* ---------- تسجيل الدخول ---------- */
  function vLogin() {
    mount(VIS.loginBg() + '<div class="loginbox">' + VIS.hero() + '<h1>عالم التكنولوجيا الذكي</h1><div class="en">Smart Technology World</div>' +
      '<div class="lcard">' + VIS.userIcon() + '<h2>تسجيل الدخول</h2><label for="nameIn">اسم الطالب</label>' +
      '<input id="nameIn" type="text" maxlength="20" placeholder="اكتب اسمك هنا" value="' + esc(S.name || "") + '" autocomplete="off">' +
      '<button class="btn big" data-act="login">دخول ←</button></div></div>');
    var inp = document.getElementById("nameIn");
    if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") actions.login(); });
  }

  /* ---------- الصفحة الرئيسية ---------- */
  function progressPct() { return Math.round(S.lessons.length / D.lessons.length * 100); }
  function nextLesson() { var n = D.lessons.filter(function (l) { return S.lessons.indexOf(l.id) < 0; })[0]; return n ? n.id : 1; }
  function vHome() {
    var hello = S.name ? "أهلاً بك يا " + esc(S.name) + "! 👋" : "أهلاً بك يا بطل التكنولوجيا! 👋";
    var nameBox = S.name ? "" : '<div class="namebox"><input id="nameIn" type="text" maxlength="20" placeholder="اكتب اسمك (اختياري)" aria-label="اسم الطالب"><button class="btn yellow" data-act="saveName">حفظ الاسم</button></div>';
    mount(
      '<h2 class="hello">' + (S.name ? "أهلاً يا " + esc(S.name) : "أهلاً بك") + '</h2>' + VIS.banner("home") +
      '<div class="menu">' +
      '<a class="btn big yellow" href="#/lesson/' + nextLesson() + '">🚀 ابدأ التعلم</a>' +
      '<a class="btn" href="#/lessons">📖 الدروس</a><a class="btn teal" href="#/quizzes">✏️ الاختبارات</a>' +
      '<a class="btn purple" href="#/games">🎮 الألعاب</a><a class="btn ghost" href="#/about">ℹ️ معلومات التطبيق</a><button class="btn ghost" data-act="logout" style="grid-column:1/-1">تسجيل الخروج</button></div>' +
      '<div class="stats"><div class="stat"><b>' + S.points + '</b><span>نقطة</span></div><div class="stat"><b>' + totalStars() + '</b><span>نجمة</span></div></div>' +
      '<div class="card"><div class="row" style="justify-content:space-between"><b>تقدمك في الدروس</b><span class="pill">' + S.lessons.length + " من " + D.lessons.length + '</span></div><div class="bar" style="margin-top:8px" role="progressbar" aria-valuenow="' + progressPct() + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + progressPct() + '%"></i></div></div>'
    );
  }

  /* ---------- الدروس ---------- */
  function vLessons() {
    var h = VIS.banner("lessons") + '<div class="pagehead"><h1>📖 الدروس</h1></div><p class="sub">اختر درساً لتبدأ. الدروس المكتملة تظهر بعلامة خضراء.</p><div class="grid">';
    D.lessons.forEach(function (l) {
      var done = S.lessons.indexOf(l.id) >= 0;
      h += '<a class="tile" style="--c:' + l.color + '" href="#/lesson/' + l.id + '"><span class="tag' + (done ? "" : " gray") + '">' + (done ? "✓ مكتمل" : "جديد") + '</span><div class="ic">' + VIS.ico(l.svg) + "</div><h3>" + l.id + ". " + l.title + "</h3><p>" + l.summary + "</p></a>";
    });
    mount(h + "</div>");
  }
  /* ---------- الدرس: شريحة واحدة في كل شاشة ---------- */
  var LSN = 0, LSN_ID = null, LSN_END = false;

  function lessonSlides(l) {
    var out = [{ k: "hero" }];
    l.sections.forEach(function (s, i) { out.push({ k: "sec", i: i }); });
    out.push({ k: "ex" });
    out.push({ k: "fact" });
    return out;
  }

  function vLesson(r) {
    var id = parseInt(r.id, 10), l = D.lessons.filter(function (x) { return x.id === id; })[0];
    if (!l) return go("#/lessons");
    var list = lessonSlides(l);
    if (LSN_ID !== id) { LSN_ID = id; LSN = LSN_END ? list.length - 1 : 0; LSN_END = false; }
    if (LSN < 0) LSN = 0;
    if (LSN > list.length - 1) LSN = list.length - 1;
    var cur = list[LSN], h = "";
    if (cur.k === "hero") {
      h += '<div class="lesson-hero" style="--c:' + l.color + '"><div class="pill" style="background:rgba(255,255,255,.3);color:#fff">الدرس ' + l.id + " من " + D.lessons.length + "</div><h1>" + l.icon + " " + l.title + "</h1>" + SV[l.svg] + "</div>";
      h += '<p class="sub" style="margin-top:12px">' + l.summary + "</p>";
    } else if (cur.k === "sec") {
      var s = l.sections[cur.i];
      h += '<section class="sec"><h3>' + s.h + "</h3><p>" + s.p + "</p></section>";
    } else if (cur.k === "ex") {
      h += '<section class="ex"><h3>🔎 أمثلة</h3><ul>' + l.examples.map(function (e) { return "<li>" + e + "</li>"; }).join("") + "</ul></section>";
    } else {
      h += '<section class="fact"><b>💡 هل تعلم؟</b><br>' + l.fact + "</section>";
      var done = S.lessons.indexOf(l.id) >= 0;
      h += '<div class="nav-row">' +
        '<button class="btn teal" data-act="doneLesson" data-id="' + l.id + '" id="doneBtn"' + (done ? " disabled" : "") + ">" + (done ? "✓ أنهيت هذا الدرس" : "✅ أنهيت الدرس (+20 نقطة)") + "</button>" +
        '<a class="btn yellow" href="#/quiz/' + l.id + '">✏️ اختبر نفسك</a></div>';
      h += '<div class="dots">' + D.lessons.map(function (x) { return '<i class="' + (x.id === l.id ? "on" : "") + '"></i>'; }).join("") + "</div>";
    }
    var last = (LSN === list.length - 1);
    var nextLabel = last ? (l.id < D.lessons.length ? "الدرس التالي ←" : "إلى الألعاب 🎮") : "التالي ←";
    h += '<div class="pager"><button class="btn ghost" data-act="lPrev">→ السابق</button><span class="cnt">' + (LSN + 1) + " / " + list.length + '</span><button class="btn purple" data-act="lNext">' + nextLabel + "</button></div>";
    mount(h);
  }

  /* ---------- الاختبارات ---------- */
  var Q = null;
  function vQuizzes() {
    var h = VIS.banner("quizzes") + '<div class="pagehead"><h1>✏️ الاختبارات</h1></div><p class="sub">أسئلة اختيار من متعدد، التصحيح فوري، وتحصل على نقاط عن كل إجابة صحيحة.</p><div class="grid">';
    D.lessons.forEach(function (l) {
      var best = S.quiz[l.id];
      h += '<a class="tile" style="--c:' + l.color + '" href="#/quiz/' + l.id + '"><div class="ic">' + VIS.ico(l.svg) + "</div><h3>اختبار: " + l.title + "</h3><p>" + D.quizzes[l.id].length + " أسئلة " + (best != null ? " · أفضل نتيجة " + best + "% " + stars(starsFor(best)) : "") + "</p></a>";
    });
    var b = S.quiz.all;
    h += '<a class="tile" style="--c:#facc15" href="#/quiz/all"><div class="ic">' + VIS.ico("flag") + '</div><h3>الاختبار الشامل</h3><p>10 أسئلة من كل الدروس' + (b != null ? " · أفضل نتيجة " + b + "% " + stars(starsFor(b)) : "") + "</p></a></div>";
    mount(h);
  }
  function buildQuiz(id) {
    var list;
    if (id === "all") {
      var all = []; D.lessons.forEach(function (l) { D.quizzes[l.id].forEach(function (q) { all.push(q); }); });
      list = shuffle(all).slice(0, 10);
    } else list = shuffle(D.quizzes[id] || []);
    return list.map(function (q) {
      var opts = shuffle(q.o.map(function (t, i) { return { t: t, ok: i === q.a }; }));
      return { q: q.q, opts: opts, why: q.why };
    });
  }
  function vQuiz(r) {
    var id = r.id === "all" ? "all" : parseInt(r.id, 10);
    if (id !== "all" && !D.quizzes[id]) return go("#/quizzes");
    Q = { id: id, list: buildQuiz(id), i: 0, score: 0, answered: false };
    quizStep();
  }
  function quizTitle() { return Q.id === "all" ? "الاختبار الشامل" : "اختبار: " + D.lessons.filter(function (l) { return l.id === Q.id; })[0].title; }
  function quizStep() {
    if (Q.i >= Q.list.length) return quizEnd();
    var q = Q.list[Q.i];
    var h = '<div class="pagehead"><h1>' + quizTitle() + '</h1></div><div class="card"><div class="qhead"><span>السؤال ' + (Q.i + 1) + " من " + Q.list.length + '</span><span class="pill">النقاط: ' + Q.score * 10 + '</span></div><div class="bar" style="margin-top:8px"><i style="width:' + (Q.i / Q.list.length * 100) + '%"></i></div>' +
      '<div class="qtext">' + q.q + '</div><div class="opts">' +
      q.opts.map(function (o, i) { return '<button class="opt" data-act="answer" data-i="' + i + '">' + o.t + "</button>"; }).join("") +
      '</div><div id="fb"></div><div class="nav-row" id="nextRow" style="display:none"><button class="btn purple" data-act="nextQ">' + (Q.i + 1 >= Q.list.length ? "عرض النتيجة 🏁" : "السؤال التالي ←") + "</button></div></div>";
    mount(h);
  }
  function quizEnd() {
    var pct = Math.round(Q.score / Q.list.length * 100), st = starsFor(pct);
    var prev = S.quiz[Q.id]; S.quiz[Q.id] = prev == null ? pct : Math.max(prev, pct); commit();
    if (pct >= 60) { confetti(); sfx("win"); }
    mount('<div class="card result"><div class="big">' + (pct >= 80 ? "🏆" : pct >= 60 ? "🎉" : "💪") + "</div><h2>انتهى الاختبار</h2><div class=\"score\">" + Q.score + " / " + Q.list.length + "</div><div>" + pct + "%</div><div class=\"stars\">" + stars(st) + "</div><p><b>" + msgFor(pct) + "</b></p><p class=\"sub\">حصلت على " + Q.score * 10 + " نقطة في هذا الاختبار.</p>" +
      '<div class="nav-row"><button class="btn yellow" data-act="retryQ">🔁 أعد الاختبار</button>' + (Q.id !== "all" ? '<a class="btn ghost" href="#/lesson/' + Q.id + '">📖 راجع الدرس</a>' : "") + '<a class="btn purple" href="#/quizzes">كل الاختبارات</a></div></div>');
  }

  /* ---------- الألعاب ---------- */
  var GAMES = [
    { id: "match", icon: "🔗", c: "#38bdf8", title: "وصّل أجزاء الكمبيوتر بوظائفها", d: "اضغط على الجزء ثم على وظيفته." },
    { id: "choose", icon: "🎯", c: "#7c3aed", title: "اختر الإجابة", d: "أسئلة سريعة، لديك 3 قلوب فقط!" },
    { id: "error", icon: "🔍", c: "#14b8a6", title: "اكتشف الخطأ", d: "في كل جولة عبارة خاطئة واحدة، اكتشفها." },
    { id: "order", icon: "🔢", c: "#f59e0b", title: "رتّب خطوات الأمان الرقمي", d: "اضغط على الخطوات بالترتيب الصحيح." }
  ];
  function vGames() {
    var h = VIS.banner("games") + '<div class="pagehead"><h1>🎮 الألعاب</h1></div><p class="sub">اجمع النقاط والنجوم، وافتح الشارات!</p><div class="grid">';
    GAMES.forEach(function (g) {
      var s = S.games[g.id];
      h += '<a class="tile" style="--c:' + g.c + '" href="#/game/' + g.id + '"><div class="ic">' + VIS.ico(g.id) + "</div><h3>" + g.title + "</h3><p>" + g.d + "</p><p>" + (s ? stars(s) : '<span class="pill">لم تُلعب بعد</span>') + "</p></a>";
    });
    mount(h + "</div>");
  }
  var G = null;
  function gameHead(title, extra) { return '<div class="pagehead"><h1>' + title + '</h1></div><div class="qhead card" style="margin-top:6px"><span>النقاط: <b id="gp">' + (G.pts || 0) + "</b></span><span>" + (extra || "") + "</span></div>"; }
  function gameEnd(pct, title) {
    var st = starsFor(pct); S.games[G.id] = Math.max(S.games[G.id] || 0, st);
    if (S.played.indexOf(G.id) < 0) S.played.push(G.id);
    commit(); if (pct >= 60) { confetti(); sfx("win"); }
    var bonus = st * 5; addPoints(bonus); checkBadges(); save();
    mount('<div class="card result"><div class="big">' + (st === 3 ? "🏆" : st === 2 ? "🎉" : "💪") + "</div><h2>" + title + "</h2><div class=\"score\">" + G.pts + ' نقطة</div><div class="stars">' + stars(st) + "</div><p><b>" + msgFor(pct) + "</b></p><p class=\"sub\">+" + bonus + " نقطة مكافأة على النجوم</p>" +
      '<div class="nav-row"><button class="btn yellow" data-act="retryG">🔁 العب مرة أخرى</button><a class="btn purple" href="#/games">كل الألعاب</a></div></div>');
  }
  function vGame(r) {
    var id = r.id;
    if (!GAMES.some(function (g) { return g.id === id; })) return go("#/games");
    G = { id: id, pts: 0, mistakes: 0 };
    if (id === "match") gMatch(); else if (id === "choose") gChoose(); else if (id === "error") gError(); else gOrder();
  }
  /* 1) التوصيل */
  function gMatch() {
    if (!G.pairs) { G.pairs = shuffle(D.pairs).slice(0, 6); G.left = shuffle(G.pairs.map(function (p, i) { return i; })); G.right = shuffle(G.pairs.map(function (p, i) { return i; })); G.done = {}; G.sel = null; G.total = 6; }
    var h = gameHead("🔗 وصّل أجزاء الكمبيوتر", "المحاولات الخاطئة: <b id='gm'>" + G.mistakes + "</b>") + '<p class="sub">اضغط على الجزء ثم على الوظيفة المناسبة له.</p><div class="twocol"><div class="opts" id="colL">';
    h += G.left.map(function (i) { return '<button class="cell' + (G.done[i] ? " done" : "") + '" data-act="mL" data-i="' + i + '">' + G.pairs[i].part + "</button>"; }).join("");
    h += '</div><div class="opts" id="colR">' + G.right.map(function (i) { return '<button class="cell' + (G.done[i] ? " done" : "") + '" data-act="mR" data-i="' + i + '">' + G.pairs[i].fn + "</button>"; }).join("") + "</div></div>";
    mount(h);
  }
  /* 2) اختر الإجابة */
  function gChoose() {
    if (!G.qs) { G.qs = shuffle(D.quick).slice(0, 8).map(function (q) { return { q: q.q, opts: shuffle(q.o.map(function (t, i) { return { t: t, ok: i === q.a }; })) }; }); G.i = 0; G.lives = 3; G.streak = 0; G.right = 0; G.answered = false; }
    var q = G.qs[G.i];
    var hearts = ""; for (var k = 0; k < 3; k++) hearts += k < G.lives ? "❤️" : "🖤";
    var h = gameHead("🎯 اختر الإجابة", '<span class="hearts" aria-label="القلوب المتبقية ' + G.lives + '">' + hearts + "</span>") + '<div class="card"><div class="qhead"><span>سؤال ' + (G.i + 1) + " من " + G.qs.length + "</span><span>🔥 تتابع: " + G.streak + '</span></div><div class="qtext">' + q.q + '</div><div class="opts">' +
      q.opts.map(function (o, i) { return '<button class="opt" data-act="cAns" data-i="' + i + '">' + o.t + "</button>"; }).join("") + '</div><div id="fb"></div><div class="nav-row" id="nextRow" style="display:none"><button class="btn purple" data-act="cNext">التالي ←</button></div></div>';
    mount(h);
  }
  /* 3) اكتشف الخطأ */
  function gError() {
    if (!G.rounds) { G.rounds = shuffle(D.errors).slice(0, 5).map(function (r) { var idx = shuffle([0, 1, 2, 3]); return { s: idx.map(function (i) { return r.s[i]; }), w: idx.indexOf(r.w), fix: r.fix }; }); G.i = 0; G.right = 0; G.answered = false; }
    var r = G.rounds[G.i];
    var h = gameHead("🔍 اكتشف الخطأ", "جولة " + (G.i + 1) + " من " + G.rounds.length) + '<div class="card"><div class="qtext">أي عبارة من هذه العبارات خاطئة؟</div><div class="opts">' +
      r.s.map(function (t, i) { return '<button class="opt" data-act="eAns" data-i="' + i + '">' + t + "</button>"; }).join("") + '</div><div id="fb"></div><div class="nav-row" id="nextRow" style="display:none"><button class="btn purple" data-act="eNext">' + (G.i + 1 >= G.rounds.length ? "النتيجة 🏁" : "الجولة التالية ←") + "</button></div></div>";
    mount(h);
  }
  /* 4) ترتيب الخطوات */
  function gOrder() {
    if (!G.seqs) { G.seqs = shuffle(D.orders).slice(0, 3); G.i = 0; G.right = 0; G.total = 0; G.mix = null; }
    var s = G.seqs[G.i];
    if (!G.mix) { G.mix = shuffle(s.steps.map(function (t, i) { return i; })); if (G.mix.every(function (v, i) { return v === i; })) G.mix.reverse(); G.next = 0; G.fails = 0; }
    var h = gameHead("🔢 رتّب الخطوات", "مرحلة " + (G.i + 1) + " من " + G.seqs.length) + '<div class="card"><h3>' + s.title + '</h3><p class="sub">اضغط على الخطوات بالترتيب الصحيح، من الأولى إلى الأخيرة.</p><div class="order-list">' +
      G.mix.map(function (si) { var d = si < G.next; return '<button class="step' + (d ? " done" : "") + '" data-act="oPick" data-i="' + si + '"><span class="n">' + (d ? si + 1 : "؟") + "</span><span>" + s.steps[si] + "</span></button>"; }).join("") + '</div><div id="fb"></div><div class="nav-row" id="nextRow" style="display:none"><button class="btn purple" data-act="oNext">' + (G.i + 1 >= G.seqs.length ? "النتيجة 🏁" : "المرحلة التالية ←") + "</button></div></div>";
    mount(h);
  }

  function setPts() { var e = document.getElementById("gp"); if (e) e.textContent = G.pts; }
  function fb(ok, text) { var e = document.getElementById("fb"); if (e) e.innerHTML = '<div class="feedback ' + (ok ? "ok" : "no") + '">' + text + "</div>"; }
  function showNext() { var e = document.getElementById("nextRow"); if (e) e.style.display = ""; }

  /* ---------- معلومات التطبيق ---------- */
  function vAbout() {
    mount('<div class="pagehead"><h1>ℹ️ معلومات التطبيق</h1></div>' +
      '<div class="card"><h2>عالم التكنولوجيا الذكي</h2><p><b>Smart Technology World</b> · الإصدار 1.0</p><p>مشروع تعليمي تفاعلي لطلاب المرحلة الإعدادية. يشرح مفاهيم التكنولوجيا في 6 دروس، ويقيس فهمك باختبارات فورية، ويجعل التعلم ممتعاً بأربع ألعاب.</p></div>' +
      '<div class="card"><h3>كيف تستخدمه؟</h3><ul><li>اضغط <b>ابدأ التعلم</b> لتبدأ من أول درس لم تنهه.</li><li>بعد كل درس جرّب الاختبار الخاص به.</li><li>العب الألعاب لجمع النجوم وفتح الشارات.</li><li>يُحفظ تقدمك تلقائياً على جهازك، ويعمل الموقع بدون إنترنت بعد أول فتح.</li></ul></div>' +
      '<div class="card"><h3>الإعدادات</h3><div class="row"><button class="switch' + (S.sound ? " on" : "") + '" data-act="toggleSound" id="soundSw">' + (S.sound ? "🔊 الصوت: مفعّل" : "🔇 الصوت: متوقف") + '</button><button class="danger" data-act="reset" id="resetBtn">🗑️ مسح تقدمي</button></div></div>' +
      '<div class="card"><h3>التقنيات</h3><p>HTML5 وCSS3 وJavaScript، بدون أي مكتبات خارجية. يحفظ التقدم عبر localStorage ويعمل دون اتصال عبر Service Worker.</p></div>');
  }

  /* ---------- معالجة الأحداث ---------- */
  var actions = {
    login: function () { var el = document.getElementById("nameIn"), v = el ? el.value.trim() : ""; if (!v) { toast("اكتب اسمك أولاً"); return; } S.name = v.slice(0, 20); save(); try { sessionStorage.setItem("stw_in", "1"); } catch (e) { window.__in = true; } sfx("ok"); location.hash = "#/"; render(); },
    logout: function () { try { sessionStorage.removeItem("stw_in"); } catch (e) { window.__in = false; } location.hash = "#/"; render(); },
    saveName: function () { var v = document.getElementById("nameIn").value.trim(); if (v) { S.name = v.slice(0, 20); save(); sfx("ok"); render(); } },
    doneLesson: function (el) { var id = +el.dataset.id; if (S.lessons.indexOf(id) < 0) { S.lessons.push(id); addPoints(20); commit(); sfx("ok"); toast("أحسنت! +20 نقطة ⭐"); el.disabled = true; el.textContent = "✓ أنهيت هذا الدرس"; } },
    answer: function (el) {
      if (Q.answered) return; Q.answered = true; var q = Q.list[Q.i], i = +el.dataset.i, ok = q.opts[i].ok;
      var all = document.querySelectorAll(".opt"); [].forEach.call(all, function (b, k) { b.disabled = true; if (q.opts[k].ok) b.classList.add("right"); });
      if (ok) { Q.score++; addPoints(10); sfx("ok"); } else { el.classList.add("wrong"); sfx("no"); }
      fb(ok, (ok ? pick(OKMSG) + " +10 نقاط" : pick(NOMSG)) + "<br>" + q.why); showNext();
    },
    lNext: function () {
      var l = D.lessons.filter(function (x) { return x.id === LSN_ID; })[0]; if (!l) return go("#/lessons");
      var list = lessonSlides(l);
      if (LSN < list.length - 1) { LSN++; sfx("click"); vLesson({ id: String(l.id) }); return; }
      if (l.id < D.lessons.length) { LSN_ID = null; go("#/lesson/" + (l.id + 1)); } else { go("#/games"); }
    },
    lPrev: function () {
      var l = D.lessons.filter(function (x) { return x.id === LSN_ID; })[0]; if (!l) return go("#/lessons");
      if (LSN > 0) { LSN--; sfx("click"); vLesson({ id: String(l.id) }); return; }
      if (l.id > 1) { LSN_END = true; LSN_ID = null; go("#/lesson/" + (l.id - 1)); } else { go("#/lessons"); }
    },
    nextQ: function () { Q.i++; Q.answered = false; quizStep(); },
    retryQ: function () { Q = { id: Q.id, list: buildQuiz(Q.id), i: 0, score: 0, answered: false }; quizStep(); },
    retryG: function () { vGame({ id: G.id }); },
    /* التوصيل */
    mL: function (el) { if (G.done[+el.dataset.i]) return; sfx("click"); G.sel = +el.dataset.i; [].forEach.call(document.querySelectorAll("#colL .cell"), function (c) { c.classList.toggle("sel", c === el); }); },
    mR: function (el) {
      if (G.sel == null) { toast("اختر الجزء أولاً من العمود الأيمن 👉"); return; }
      var i = +el.dataset.i;
      if (G.done[i]) return;
      if (i === G.sel) { G.done[i] = true; G.pts += 10; addPoints(10); sfx("ok"); G.sel = null; var n = Object.keys(G.done).length; matchRefresh(); if (n === G.total) setTimeout(function () { gameEnd(Math.max(0, Math.round((1 - G.mistakes / (G.mistakes + G.total)) * 100)), "أكملت التوصيل!"); }, 700); }
      else { G.mistakes++; G.pts = Math.max(0, G.pts - 2); addPoints(-2); sfx("no"); el.classList.add("bad"); setTimeout(function () { el.classList.remove("bad"); }, 450); var m = document.getElementById("gm"); if (m) m.textContent = G.mistakes; setPts(); }
    },
    /* اختر الإجابة */
    cAns: function (el) {
      if (G.answered) return; G.answered = true; var q = G.qs[G.i], ok = q.opts[+el.dataset.i].ok;
      [].forEach.call(document.querySelectorAll(".opt"), function (b, k) { b.disabled = true; if (q.opts[k].ok) b.classList.add("right"); });
      if (ok) { G.right++; G.streak++; var gain = 10 + (G.streak >= 3 ? 5 : 0); G.pts += gain; addPoints(gain); sfx("ok"); fb(true, pick(OKMSG) + " +" + gain + (G.streak >= 3 ? " (مكافأة التتابع 🔥)" : "")); }
      else { el.classList.add("wrong"); G.lives--; G.streak = 0; sfx("no"); fb(false, pick(NOMSG) + " خسرت قلباً 💔"); }
      setPts(); showNext();
    },
    cNext: function () {
      if (G.lives <= 0 || G.i + 1 >= G.qs.length) { var pct = Math.round(G.right / G.qs.length * 100); gameEnd(G.lives <= 0 ? Math.min(pct, 55) : pct, G.lives <= 0 ? "انتهت القلوب!" : "أنهيت الأسئلة!"); }
      else { G.i++; G.answered = false; gChoose(); }
    },
    /* اكتشف الخطأ */
    eAns: function (el) {
      if (G.answered) return; G.answered = true; var r = G.rounds[G.i], i = +el.dataset.i, ok = i === r.w;
      [].forEach.call(document.querySelectorAll(".opt"), function (b, k) { b.disabled = true; if (k === r.w) b.classList.add("right"); });
      if (ok) { G.right++; G.pts += 20; addPoints(20); sfx("ok"); fb(true, "وجدت الخطأ! 🔍 +20<br>" + r.fix); } else { el.classList.add("wrong"); sfx("no"); fb(false, "ليست هذه العبارة 🤔<br>" + r.fix); }
      setPts(); showNext();
    },
    eNext: function () { if (G.i + 1 >= G.rounds.length) gameEnd(Math.round(G.right / G.rounds.length * 100), "انتهت الجولات!"); else { G.i++; G.answered = false; gError(); } },
    /* ترتيب الخطوات */
    oPick: function (el) {
      var si = +el.dataset.i; if (si < G.next || G.next >= G.seqs[G.i].steps.length) return;
      if (si === G.next) {
        G.next++; G.pts += 5; addPoints(5); sfx("ok"); el.classList.add("done"); el.querySelector(".n").textContent = si + 1; setPts();
        if (G.next === G.seqs[G.i].steps.length) { G.pts += 10; addPoints(10); setPts(); G.total++; if (G.fails === 0) G.right++; fb(true, "ترتيب صحيح! 🎉 +10 مكافأة"); showNext(); }
      } else { G.fails++; G.pts = Math.max(0, G.pts - 1); addPoints(-1); sfx("no"); el.classList.add("bad"); setTimeout(function () { el.classList.remove("bad"); }, 450); fb(false, "ليست هذه الخطوة الآن، فكّر: ماذا يأتي أولاً؟"); setPts(); }
    },
    oNext: function () { if (G.i + 1 >= G.seqs.length) gameEnd(Math.round(G.right / G.seqs.length * 100), "أنهيت كل المراحل!"); else { G.i++; G.mix = null; gOrder(); } },
    toggleSound: function () { S.sound = !S.sound; save(); updateSoundBtn(); if (S.sound) sfx("ok"); var b = document.getElementById("soundSw"); b.classList.toggle("on", S.sound); b.textContent = S.sound ? "🔊 الصوت: مفعّل" : "🔇 الصوت: متوقف"; },
    reset: function (el) {
      if (!el.dataset.sure) { el.dataset.sure = "1"; el.textContent = "⚠️ اضغط مرة أخرى للتأكيد"; setTimeout(function () { if (el.isConnected) { delete el.dataset.sure; el.textContent = "🗑️ مسح تقدمي"; } }, 4000); return; }
      S = defState(); save(); updateSoundBtn(); toast("تم مسح التقدم"); go("#/");
    }
  };
  function matchRefresh() {
    [].forEach.call(document.querySelectorAll("#colL .cell, #colR .cell"), function (c) { var i = +c.dataset.i; c.classList.remove("sel"); if (G.done[i]) c.classList.add("done"); });
    setPts();
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el) return;
    var f = actions[el.dataset.act]; if (f) f(el);
  });
  document.getElementById("soundBtn").addEventListener("click", function () { S.sound = !S.sound; save(); updateSoundBtn(); if (S.sound) sfx("ok"); });
  window.addEventListener("hashchange", render);

  updateSoundBtn(); render();
  window.__stw = { state: function () { return S; } };
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) { var hadCtl = !!navigator.serviceWorker.controller; navigator.serviceWorker.register("sw.js").then(function (r) { try { r.update(); } catch (e) {} }).catch(function () {}); navigator.serviceWorker.addEventListener("controllerchange", function () { if (hadCtl && !window.__rl) { window.__rl = 1; location.reload(); } }); }
})();
