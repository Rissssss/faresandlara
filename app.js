(function () {
  var C = window.WEDDING || {};
  var $ = function (id) { return document.getElementById(id); };
  var code = (new URLSearchParams(location.search).get("g") || "").trim().toUpperCase();
  var invite = null;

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
      $("rsvp-done").innerHTML = "<p>Please open the personal link you received to reply.</p>";
      return;
    }
    var names = invite.guests.length > 1 ? invite.guests.slice(0, -1).join(", ") + " & " + invite.guests[invite.guests.length - 1] : invite.guests[0];
    $("for-block").hidden = false;
    $("for-names").textContent = invite.invitation || names;
    $("for-count").textContent = invite.guests.length === 1 ? "1 seat reserved in your name" : invite.guests.length + " seats reserved in your names";
    var fs = $("rsvp-people");
    invite.guests.forEach(function (g, i) {
      var row = document.createElement("div");
      row.className = "person";
      row.innerHTML = '<span></span><div class="yn" role="radiogroup">' +
        '<input type="radio" name="p' + i + '" id="p' + i + 'y" value="yes"><label for="p' + i + 'y">Yes</label>' +
        '<input type="radio" name="p' + i + '" id="p' + i + 'n" value="no"><label for="p' + i + 'n">No</label></div>';
      row.querySelector("span").textContent = g;
      row.querySelector(".yn").setAttribute("aria-label", "Is " + g + " attending?");
      fs.appendChild(row);
    });
    if (invite.responded) showDone(invite.response || {});
  }
  function showDone(r) {
    $("rsvp-form").hidden = true;
    var yes = (r.attending || []).join(", "), no = (r.declining || []).join(", ");
    var box = $("rsvp-done");
    box.hidden = false;
    box.innerHTML = '<p class="big">Thank you for your reply</p>' +
      (yes ? "<p>Attending: <b></b></p>" : "") + (no ? "<p>Regretfully declining: <i></i></p>" : "") +
      "<p>" + (yes ? "We can't wait to celebrate with you." : "You will be missed.") + "</p>";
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
    if (missing.length) { st.textContent = "Please answer Yes or No for " + missing.join(", ") + "."; return; }
    var body = { g: invite.code, attending: att, declining: dec, message: $("wish").value.trim() };
    $("rsvp-send").disabled = true; st.style.color = ""; st.textContent = "Sending…";
    if (!C.API_URL) { setTimeout(function () { showDone(body); }, 600); return; }   // demo
    fetch(C.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok || d.error === "already") { showDone(d.response || body); }
        else { throw new Error(d.error || "error"); }
      })
      .catch(function () { $("rsvp-send").disabled = false; st.textContent = "Your reply could not be sent. Please try again in a moment."; });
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
    setTimeout(function () { g.remove(); }, t[4]);
  });

  /* ---------- countdown ---------- */
  var start = new Date(C.START || "2027-07-25T18:00:00+03:00").getTime();
  function tick() {
    var s = Math.max(0, Math.floor((start - Date.now()) / 1000));
    $("cd-d").textContent = Math.floor(s / 86400);
    $("cd-h").textContent = Math.floor(s % 86400 / 3600);
    $("cd-m").textContent = Math.floor(s % 3600 / 60);
    $("cd-s").textContent = s % 60;
  }
  tick(); setInterval(tick, 1000);

  /* ---------- hotel ---------- */
  $("room-code").addEventListener("click", function () {
    var b = this, s = b.querySelector("small");
    (navigator.clipboard ? navigator.clipboard.writeText("2706WEDDIN-015") : Promise.reject()).then(function () {
      s.textContent = "Copied"; setTimeout(function () { s.textContent = "Tap to copy"; }, 1800);
    }).catch(function () {});
  });
  if (C.HOTEL_PHONE) { var call = $("call-hotel"); call.href = "tel:" + C.HOTEL_PHONE.replace(/[^\d+]/g, ""); call.hidden = false; }

  /* ---------- sections fade in on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .15 }) : null;
  Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) { io ? io.observe(el) : el.classList.add("in"); });

  loadInvite().then(showInvite);
})();
