/* رسومات وأيقونات SVG مضمنة (بدون صور خارجية) */
window.VIS = (function () {
  var G = {
    tech: '<path d="M24 11a9 9 0 0 0-5 16.500V31h10v-3.500A9 9 0 0 0 24 11z" fill="#fff"/><rect x="19" y="33" width="10" height="3" rx="1.500" fill="#fff"/><rect x="21" y="37" width="6" height="2.500" rx="1.200" fill="#fff"/>',
    computer: '<rect x="11" y="12" width="26" height="18" rx="3" fill="#fff"/><rect x="14" y="15" width="20" height="12" rx="1.500" fill="var(--c)" opacity=".55"/><rect x="21" y="30" width="6" height="4" fill="#fff"/><rect x="15" y="34" width="18" height="3.500" rx="1.700" fill="#fff"/>',
    io: '<rect x="8" y="19" width="32" height="16" rx="3" fill="#fff"/><g fill="var(--c)" opacity=".6"><rect x="11" y="22" width="4" height="3.500"/><rect x="17" y="22" width="4" height="3.500"/><rect x="23" y="22" width="4" height="3.500"/><rect x="29" y="22" width="4" height="3.500"/><rect x="35" y="22" width="2.500" height="3.500"/><rect x="13" y="28" width="22" height="3.500"/></g><circle cx="36" cy="14" r="4.500" fill="#fff"/>',
    internet: '<circle cx="24" cy="24" r="13" fill="none" stroke="#fff" stroke-width="3"/><ellipse cx="24" cy="24" rx="5.500" ry="13" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M11 24h26M13 17h22M13 31h22" stroke="#fff" stroke-width="2.500" fill="none"/>',
    security: '<path d="M24 9l12 4.500v9c0 8-5.500 13-12 16-6.500-3-12-8-12-16v-9z" fill="#fff"/><path d="M18 24l4.500 4.500L31 19" stroke="var(--c)" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    ai: '<rect x="12" y="16" width="24" height="19" rx="5" fill="#fff"/><circle cx="19" cy="25" r="3" fill="var(--c)"/><circle cx="29" cy="25" r="3" fill="var(--c)"/><rect x="19" y="30" width="10" height="2.500" rx="1.200" fill="var(--c)" opacity=".6"/><rect x="22.500" y="9" width="3" height="7" fill="#fff"/><circle cx="24" cy="8.500" r="2.500" fill="#fff"/><rect x="8" y="22" width="4" height="8" rx="2" fill="#fff"/><rect x="36" y="22" width="4" height="8" rx="2" fill="#fff"/>',
    flag: '<rect x="13" y="10" width="3.500" height="28" rx="1.500" fill="#fff"/><path d="M17 11h19l-5 7 5 7H17z" fill="#fff"/>',
    match: '<circle cx="14" cy="24" r="5.500" fill="#fff"/><circle cx="34" cy="24" r="5.500" fill="#fff"/><path d="M19 24h10" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>',
    choose: '<circle cx="24" cy="24" r="14" fill="#fff"/><circle cx="24" cy="24" r="9" fill="var(--c)" opacity=".5"/><circle cx="24" cy="24" r="4.500" fill="#fff"/>',
    error: '<circle cx="21" cy="21" r="10" fill="none" stroke="#fff" stroke-width="3.500"/><path d="M29 29l9 9" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>',
    order: '<g fill="#fff"><circle cx="13" cy="15" r="3.500"/><circle cx="13" cy="24" r="3.500"/><circle cx="13" cy="33" r="3.500"/><rect x="20" y="13" width="17" height="4" rx="2"/><rect x="20" y="22" width="17" height="4" rx="2"/><rect x="20" y="31" width="17" height="4" rx="2"/></g>'
  };
  function ico(n) { return '<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="var(--c,#3b9ddd)"/>' + (G[n] || G.tech) + "</svg>"; }

  function dots(c1, c2) { return '<circle cx="30" cy="22" r="40" fill="' + c1 + '" opacity=".35"/><circle cx="350" cy="96" r="48" fill="' + c2 + '" opacity=".35"/><circle cx="170" cy="10" r="4" fill="#fff" opacity=".7"/><circle cx="214" cy="96" r="3" fill="#fff" opacity=".7"/><circle cx="96" cy="86" r="3.500" fill="#fff" opacity=".6"/>'; }
  var star = function (x, y, s, f) { return '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0-10l3 7 7.500.700-5.700 5 1.800 7.300L0 5.300-6.600 10l1.800-7.300-5.700-5L-3-3z" fill="' + (f || "#ffe08a") + '"/>'; };
  var ART = {
    home: '<rect x="118" y="26" width="124" height="62" rx="8" fill="#fff"/><rect x="126" y="34" width="108" height="46" rx="4" fill="#1fae9f"/><path d="M158 46l-12 11 12 11M202 46l12 11-12 11M186 44l-12 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="170" y="88" width="20" height="8" fill="#fff"/><rect x="152" y="96" width="56" height="6" rx="3" fill="#fff"/>' + star(274, 36, 1.400) + star(84, 40, 1) + '<circle cx="300" cy="74" r="10" fill="#ffe08a"/><ellipse cx="300" cy="74" rx="22" ry="6" fill="none" stroke="#fff" stroke-width="2.500" transform="rotate(-20 300 74)"/>',
    lessons: '<rect x="130" y="62" width="100" height="16" rx="3" fill="#fff"/><rect x="138" y="46" width="88" height="16" rx="3" fill="#ffe08a"/><rect x="146" y="30" width="76" height="16" rx="3" fill="#fff"/><rect x="156" y="35" width="30" height="3.500" rx="1.700" fill="#6a4fc9" opacity=".5"/><rect x="146" y="67" width="40" height="3.500" rx="1.700" fill="#3b9ddd" opacity=".6"/><path d="M262 28a14 14 0 0 0-8 25v6h16v-6a14 14 0 0 0-8-25z" fill="#ffe08a"/><rect x="255" y="62" width="14" height="5" rx="2.500" fill="#fff"/>' + star(88, 44, 1.200, "#fff"),
    quizzes: '<rect x="128" y="18" width="84" height="84" rx="8" fill="#fff"/><g fill="#1fae9f"><path d="M140 40l5 5 9-10" stroke="#1fae9f" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="162" y="38" width="38" height="5" rx="2.500" fill="#c9d8e8"/><path d="M140 66l5 5 9-10" stroke="#1fae9f" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="162" y="64" width="38" height="5" rx="2.500" fill="#c9d8e8"/><rect x="140" y="82" width="12" height="9" rx="2" fill="#ffe08a"/><rect x="162" y="85" width="26" height="5" rx="2.500" fill="#c9d8e8"/><rect x="236" y="30" width="10" height="56" rx="3" fill="#ffe08a" transform="rotate(25 241 58)"/><path d="M226 84l-3 12 11-5z" fill="#fff" transform="rotate(0)"/>',
    games: '<rect x="128" y="38" width="104" height="52" rx="26" fill="#fff"/><rect x="146" y="58" width="22" height="7" rx="3" fill="#6a4fc9"/><rect x="153.500" y="50" width="7" height="22" rx="3" fill="#6a4fc9"/><circle cx="198" cy="54" r="6" fill="#f5b82e"/><circle cx="212" cy="68" r="6" fill="#1fae9f"/><circle cx="198" cy="74" r="0" fill="#fff"/>' + star(88, 40, 1.300) + star(274, 46, 1) + star(262, 84, 1.500, "#fff"),
    rewards: '<path d="M150 24h60v22a30 30 0 0 1-60 0z" fill="#ffe08a"/><path d="M150 32h-14a14 14 0 0 0 16 20M210 32h14a14 14 0 0 1-16 20" stroke="#ffe08a" stroke-width="5" fill="none"/><rect x="172" y="76" width="16" height="12" fill="#ffe08a"/><rect x="158" y="88" width="44" height="9" rx="3" fill="#fff"/>' + star(180, 48, 1.300, "#f5b82e") + star(104, 40, 1.200, "#fff") + star(258, 50, 1.500) + star(284, 86, 0.900, "#fff")
  };
  var BG = { home: ["#3b9ddd", "#6a4fc9", "#1fae9f"], lessons: ["#6a4fc9", "#3b9ddd", "#1fae9f"], quizzes: ["#1fae9f", "#3b9ddd", "#6a4fc9"], games: ["#6a4fc9", "#1fae9f", "#3b9ddd"], rewards: ["#3b9ddd", "#6a4fc9", "#f5b82e"] };
  function banner(k) {
    var c = BG[k] || BG.home;
    return '<svg class="banner" viewBox="0 0 360 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="110" fill="' + c[0] + '"/>' + dots(c[1], c[2]) + (ART[k] || "") + "</svg>";
  }

  /* شاشة الدخول: خلفية داكنة بدوائر وخطوط دوائر إلكترونية + رسمة طالب مع لابتوب */
  function loginBg() {
    var lines = "";
    [[0, 120, 60, 120, 90, 150, 150, 150], [360, 300, 300, 300, 270, 330, 200, 330], [0, 520, 50, 520, 80, 490, 140, 490], [360, 560, 310, 560, 280, 590, 230, 590], [360, 90, 320, 90, 296, 66, 250, 66]].forEach(function (p) {
      lines += '<polyline points="' + p.join(" ") + '" fill="none" stroke="#4b7be0" stroke-width="2" opacity=".45"/><circle cx="' + p[6] + '" cy="' + p[7] + '" r="4" fill="#38bdf8" opacity=".8"/>';
    });
    return '<svg class="loginbg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="640" fill="#241e6e"/>' +
      '<circle cx="320" cy="40" r="110" fill="#3a2fa0" opacity=".7"/><circle cx="20" cy="600" r="130" fill="#2f4fb8" opacity=".5"/><circle cx="330" cy="470" r="70" fill="#6a4fc9" opacity=".4"/>' + lines +
      '<g fill="#fff" opacity=".7"><circle cx="40" cy="60" r="2"/><circle cx="120" cy="30" r="1.500"/><circle cx="250" cy="20" r="2"/><circle cx="60" cy="300" r="1.800"/><circle cx="310" cy="220" r="2"/><circle cx="90" cy="420" r="1.500"/><circle cx="270" cy="400" r="2"/></g>' +
      '<g transform="translate(40 24)">' + star(0, 0, 1.100, "#ffe08a") + "</g>" + star(318, 160, 1.300, "#ffe08a") + star(36, 360, 1, "#38bdf8") + star(326, 620, 1.200, "#ffe08a") + "</svg>";
  }
  function hero() {
    return '<svg class="loginhero" viewBox="0 0 300 190" aria-hidden="true">' +
      '<rect x="60" y="30" width="150" height="96" rx="9" fill="#e6eefb"/><rect x="68" y="38" width="134" height="76" rx="4" fill="#1b1a55"/><path d="M110 60l-16 16 16 16M160 60l16 16-16 16M143 56l-14 40" stroke="#38bdf8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="126" width="190" height="10" rx="5" fill="#c9d8f2"/>' +
      '<g transform="translate(218 36)"><circle cx="30" cy="22" r="19" fill="#f6c9a0"/><path d="M11 20c0-14 9-20 20-20s19 6 19 19c-6-6-14-8-22-7-8 1-13 4-17 8z" fill="#3a2a1a"/><circle cx="24" cy="23" r="2" fill="#24304a"/><circle cx="37" cy="23" r="2" fill="#24304a"/><path d="M25 31q6 5 12 0" stroke="#24304a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 100c0-22 10-40 24-40s24 18 24 40z" fill="#6a4fc9"/><rect x="-6" y="82" width="40" height="12" rx="6" fill="#6a4fc9"/></g>' +
      '<g transform="translate(18 26)"><circle r="16" fill="#38bdf8"/><path d="M-7 -2h14v4h-14zM-5 5h10v3h-10zM0 -10a7 7 0 0 0-4 12.500h8A7 7 0 0 0 0 -10z" fill="#fff" transform="scale(.8)"/></g>' +
      '<g transform="translate(250 150)"><circle r="16" fill="#1fae9f"/><path d="M0 -9l9 3.500v6c0 6-4 9-9 11-5-2-9-5-9-11v-6z" fill="#fff"/></g>' +
      '<g transform="translate(24 120)"><circle r="14" fill="#f5b82e"/><circle r="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M0-11v4M0 7v4M-11 0h4M7 0h4" stroke="#fff" stroke-width="3"/></g>' + "</svg>";
  }
  function userIcon() { return '<svg class="uicon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#e6eefb" stroke="#38bdf8" stroke-width="3"/><circle cx="32" cy="25" r="10" fill="#6a4fc9"/><path d="M13 52c3-12 12-16 19-16s16 4 19 16a28 28 0 0 1-38 0z" fill="#6a4fc9"/></svg>'; }
  return { ico: ico, banner: banner, loginBg: loginBg, hero: hero, userIcon: userIcon };
})();
