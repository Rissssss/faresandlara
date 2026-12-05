(function () {
  var C = window.WEDDING || {};
  var $ = function (id) { return document.getElementById(id); };
  var code = (new URLSearchParams(location.search).get("g") || "").trim().toUpperCase();
  var invite = null;

  /* ---------- English / Arabic ---------- */
  var AR = {
    kicker: "بحضور عائلتيهما",
    famG: "<span>السيد والسيدة</span>ميخائيل ودينا<br>بشارة",
    famB: "<span>السيد والسيدة</span>جود وديانا<br>ساسين",
    invite: "يتشرّفون بدعوتكم<br>إلى حفل زفاف",
    names: "فارس <span>و</span> لارا",
    date: "الجمعة · ٢٥ حزيران ٢٠٢٧",
    forLabel: "هذه الدعوة مخصّصة لـ",
    verse: "«فَالَّذِي جَمَعَهُ اللهُ<br>لَا يُفَرِّقْهُ إِنْسَانٌ»",
    verseRef: "إنجيل مرقس ١٠:٩",
    cdTitle: "العدّ التنازلي", days: "أيام", hours: "ساعات", minutes: "دقائق", seconds: "ثوانٍ",
    dayTitle: "برنامج اليوم",
    t6: "٦:٠٠ مساءً", t7: "٧:٠٠ مساءً", t730: "٧:٣٠ مساءً", t1: "١:٠٠ فجراً",
    matrimony: "سرّ الإكليل", church: "كنيسة القديس جاورجيوس الأرثوذكسية",
    reception: "الاستقبال", hotel: "فندق البستان", maps: "افتح الخريطة",
    tl1: "الإكليل · كنيسة القديس جاورجيوس الأرثوذكسية", tl2: "مشروب الترحيب · فندق البستان",
    tl3: "العشاء · فندق البستان", tl4: "السهرة · حتى ساعات الصباح",
    stayTitle: "الإقامة",
    stayText: "خُصّصت غرف لضيوفنا في فندق البستان.<br>اتصلوا بالفندق واذكروا رمز الحجز:",
    copy: "انقر للنسخ", copied: "تمّ النسخ", call: "اتصل بفندق البستان",
    giftTitle: "الهدية",
    giftText: "حضوركم في يومنا هو أجمل هدية.<br>ولمن يرغب في تكريمنا بهدية،<br>ستُنشر التفاصيل هنا قريباً.",
    rsvpTitle: "تأكيد الحضور", by: "قبل ١٠ أيار ٢٠٢٧", who: "من سيحضر؟",
    wish: "شاركونا محبّتكم وتمنياتكم", optional: "اختياري", send: "إرسال الرد",
    note: "يمكن إرسال الرد مرة واحدة فقط. لتعديله لاحقاً، يُرجى التواصل مع فارس أو لارا.",
    yes: "نعم", no: "لا",
    thanks: "شكراً", thanksText: "لأنكم جزء من قصتنا", love: "مع محبّتنا، فارس ولارا",
    seat1: "مقعد واحد محجوز باسمك", seatN: "{n} مقاعد محجوزة بأسمائكم",
    missing: "يُرجى اختيار نعم أو لا لـ {x}.", sending: "جارٍ الإرسال…",
    failed: "تعذّر إرسال ردّكم. يُرجى المحاولة مجدداً بعد قليل.",
    noLink: "يُرجى فتح الرابط الشخصي الذي وصلكم للرد.",
    doneTitle: "شكراً على ردّكم", attending: "سيحضر:", declining: "يعتذر عن الحضور:",
    doneYes: "ننتظر بفارغ الصبر الاحتفال معكم.", doneNo: "سنفتقدكم.", sep: "، ", and: " و"
  };
  var EN = {
    copied: "Copied", optional: "Optional", yes: "Yes", no: "No",
    seat1: "1 seat reserved in your name", seatN: "{n} seats reserved in your names",
    missing: "Please answer Yes or No for {x}.", sending: "Sending…",
    failed: "Your reply could not be sent. Please try again in a moment.",
    noLink: "Please open the personal link you received to reply.",
    doneTitle: "Thank you for your reply", attending: "Attending:", declining: "Regretfully declining:",
    doneYes: "We can't wait to celebrate with you.", doneNo: "You will be missed.", sep: ", ", and: " & "
  };
  var lang = "en", lastDone = null;
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
    var k = el.getAttribute("data-i18n"); if (!(k in EN)) EN[k] = el.innerHTML;
  });
  function T(k) { return (lang === "ar" ? AR : EN)[k]; }
  function num(x) { return lang === "ar" ? String(x).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }) : String(x); }
  function list(a) { return a.length > 1 ? a.slice(0, -1).join(T("sep")) + T("and") + a[a.length - 1] : (a[0] || ""); }
  function setLang(l) {
    lang = l === "ar" ? "ar" : "en";
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("ar", lang === "ar");
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) { el.innerHTML = T(el.getAttribute("data-i18n")); });
    Array.prototype.forEach.call(document.querySelectorAll("#lang button"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    $("wish").placeholder = T("optional");
    Array.prototype.forEach.call(document.querySelectorAll(".yn label"), function (lb) { lb.textContent = T(lb.getAttribute("data-v")); });
    if (invite) $("for-count").textContent = invite.guests.length === 1 ? T("seat1") : T("seatN").replace("{n}", num(invite.guests.length));
    if (lastDone) showDone(lastDone);
    if (!invite && $("rsvp-done").getAttribute("data-nolink")) $("rsvp-done").innerHTML = "<p>" + T("noLink") + "</p>";
    $("rsvp-status").textContent = "";
    tick();
    try { localStorage.setItem("fl-lang", lang); } catch (e) {}
  }
  Array.prototype.forEach.call(document.querySelectorAll("#lang button"), function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  /* ---------- the invitation for this link ---------- */
  function sample() {   // demo mode, used when no API_URL is set
    return { ok: true, code: "DEMO", invitation: "Jana & Yara", guests: ["Jana", "Yara"], responded: false };
  }
  function loadInvite() {
    if (!C.API_URL) return Promise.resolve(code ? sample() : null);
    if (!code) return Promise.resolve(null);
    return fetch(C.API_URL + "?g=" + encodeURIComponent(code)).then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: "network" }; });
  }
  function showInvite(d) {
    invite = d && d.ok ? d : null;
    if (!invite) {
      $("rsvp").querySelector("form").hidden = true;
      $("rsvp-done").hidden = false;
      $("rsvp-done").setAttribute("data-nolink", "1");
      $("rsvp-done").innerHTML = "<p>" + T("noLink") + "</p>";
      return;
    }
    var names = list(invite.guests);
    $("for-block").hidden = false;
    $("for-names").textContent = invite.invitation || names;
    $("for-count").textContent = invite.guests.length === 1 ? T("seat1") : T("seatN").replace("{n}", num(invite.guests.length));
    var fs = $("rsvp-people");
    invite.guests.forEach(function (g, i) {
      var row = document.createElement("div");
      row.className = "person";
      row.innerHTML = '<span></span><div class="yn" role="radiogroup">' +
        '<input type="radio" name="p' + i + '" id="p' + i + 'y" value="yes"><label for="p' + i + 'y" data-v="yes">' + T("yes") + '</label>' +
        '<input type="radio" name="p' + i + '" id="p' + i + 'n" value="no"><label for="p' + i + 'n" data-v="no">' + T("no") + '</label></div>';
      row.querySelector("span").textContent = g;
      row.querySelector(".yn").setAttribute("aria-label", "Is " + g + " attending?");
      fs.appendChild(row);
    });
    if (invite.responded) showDone(invite.response || {});
  }
  function showDone(r) {
    lastDone = r;
    $("rsvp-form").hidden = true;
    var yes = (r.attending || []).join(T("sep")), no = (r.declining || []).join(T("sep"));
    var box = $("rsvp-done");
    box.hidden = false;
    box.innerHTML = '<p class="big">' + T("doneTitle") + '</p>' +
      (yes ? "<p>" + T("attending") + " <b></b></p>" : "") + (no ? "<p>" + T("declining") + " <i></i></p>" : "") +
      "<p>" + (yes ? T("doneYes") : T("doneNo")) + "</p>";
    if (yes) box.querySelector("b").textContent = yes;
    if (no) box.querySelector("i").textContent = no;
  }

  /* ---------- RSVP ---------- */
  $("wish").addEventListener("input", function () { $("wish-count").textContent = this.value.length + "/200"; });
  $("rsvp-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!invite) return;
    var st = $("rsvp-status"), att = [], dec = [], missing = [];
    invite.guests.forEach(function (g, i) {
      var v = (document.querySelector('input[name="p' + i + '"]:checked') || {}).value;
      if (v === "yes") att.push(g); else if (v === "no") dec.push(g); else missing.push(g);
    });
    if (missing.length) { st.textContent = T("missing").replace("{x}", list(missing)); return; }
    var body = { g: invite.code, attending: att, declining: dec, message: $("wish").value.trim() };
    $("rsvp-send").disabled = true; st.style.color = ""; st.textContent = T("sending");
    if (!C.API_URL) { setTimeout(function () { showDone(body); }, 600); return; }   // demo
    fetch(C.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok || d.error === "already") { showDone(d.response || body); }
        else { throw new Error(d.error || "error"); }
      })
      .catch(function () { $("rsvp-send").disabled = false; st.textContent = T("failed"); });
  });

  /* ---------- gates + music ---------- */
  var song = $("song"), btn = $("music"), playing = false;
  song.addEventListener("error", function () { btn.hidden = true; });
  function setMusic(on) {
    playing = on;
    btn.classList.toggle("on", on); btn.classList.toggle("off", !on);
    btn.setAttribute("aria-label", on ? "Pause music" : "Play music");
    if (on) { var p = song.play(); if (p && p.catch) p.catch(function () { setMusic(false); }); } else song.pause();
  }
  btn.addEventListener("click", function () { setMusic(!playing); });
  $("open-gates").addEventListener("click", function () {
    var g = $("gates");
    if (g.classList.contains("unlock")) return;
    var quick = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var t = quick ? [0, 0, 0, 300, 900] : [0, 550, 1150, 3700, 4800];
    if (!song.error) { btn.hidden = false; setMusic(true); }
    setTimeout(function () { g.classList.add("unlock"); }, t[0]);   // shackle lifts
    setTimeout(function () { g.classList.add("drop"); }, t[1]);     // lock falls away
    setTimeout(function () { g.classList.add("open"); }, t[2]);     // gates swing, walk into Al Bustan
    setTimeout(function () {
      $("site").setAttribute("aria-hidden", "false");
      document.body.classList.remove("locked"); g.classList.add("gone");
    }, t[3]);
    setTimeout(function () { $("lang").hidden = false; }, t[3]);
    setTimeout(function () { g.remove(); }, t[4]);
  });

  /* ---------- countdown ---------- */
  var start = new Date(C.START || "2027-06-25T18:00:00+03:00").getTime();
  function tick() {
    var s = Math.max(0, Math.floor((start - Date.now()) / 1000));
    $("cd-d").textContent = num(Math.floor(s / 86400));
    $("cd-h").textContent = num(Math.floor(s % 86400 / 3600));
    $("cd-m").textContent = num(Math.floor(s % 3600 / 60));
    $("cd-s").textContent = num(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- hotel ---------- */
  $("room-code").addEventListener("click", function () {
    var b = this, s = b.querySelector("small");
    (navigator.clipboard ? navigator.clipboard.writeText("2706WEDDIN-015") : Promise.reject()).then(function () {
      s.textContent = T("copied"); setTimeout(function () { s.textContent = T("copy"); }, 1800);
    }).catch(function () {});
  });
  if (C.HOTEL_PHONE) { var call = $("call-hotel"); call.href = "tel:" + C.HOTEL_PHONE.replace(/[^\d+]/g, ""); call.hidden = false; }

  /* ---------- sections fade in on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .15 }) : null;
  Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) { io ? io.observe(el) : el.classList.add("in"); });
  var tg = $("together");
  if (tg) {
    if ("IntersectionObserver" in window) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { tg.classList.add("in"); io2.disconnect(); } });
      }, { threshold: .55 });
      io2.observe(tg);
    } else tg.classList.add("in");
  }

  loadInvite().then(function (d) {
    showInvite(d);
    var pick = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
    if (!pick) { try { pick = localStorage.getItem("fl-lang") || ""; } catch (e) {} }
    if (pick === "ar") setLang("ar");
  });
})();
