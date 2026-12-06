/* Türkan — tiny site script: language switch + invite code box. No trackers. */
(function () {
  "use strict";

  var KEY = "turkan-lang";
  var root = document.documentElement;

  function store(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode: ignore */ }
  }

  function setMeta(lang) {
    var title = root.getAttribute("data-title-" + lang);
    if (title) document.title = title;
    var desc = root.getAttribute("data-desc-" + lang);
    var m = document.querySelector('meta[name="description"]');
    if (desc && m) m.setAttribute("content", desc);
  }

  function apply(lang) {
    var isEn = lang === "en";
    root.classList.toggle("en", isEn);
    root.setAttribute("lang", isEn ? "en" : "tr");
    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === lang ? "true" : "false");
    }
    setMeta(isEn ? "en" : "tr");
    for (var j = 0; j < langListeners.length; j++) langListeners[j]();
  }

  var langListeners = [];
  var current = root.classList.contains("en") ? "en" : "tr";
  apply(current);

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-set-lang]") : null;
    if (!t) return;
    var lang = t.getAttribute("data-set-lang") === "en" ? "en" : "tr";
    store(lang);
    apply(lang);
  });

  // ----- Open a FAQ <details> when linked to directly (#id) -----
  function openFromHash() {
    var id = decodeURIComponent((window.location.hash || "").slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === "DETAILS") {
      el.open = true;
      el.scrollIntoView({ block: "start" });
    }
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  // ----- Invite code from ?ref=CODE -----
  var box = document.getElementById("invite");
  if (!box) return;

  var raw = "";
  try { raw = new URLSearchParams(window.location.search).get("ref") || ""; } catch (e) { raw = ""; }
  var code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) return;

  var slots = box.querySelectorAll("[data-code]");
  for (var i = 0; i < slots.length; i++) slots[i].textContent = code;
  box.hidden = false;

  var status = box.querySelector(".copy-status");

  var lastKey = "";
  langListeners.push(function () { if (lastKey) say(lastKey); });

  function say(key) {
    if (!status) return;
    lastKey = key;
    var en = root.classList.contains("en");
    var msgs = {
      ok: en ? "Copied: " + code : "Kopyalandı: " + code,
      fail: en ? "Couldn't copy. Select the code and copy it manually." : "Kopyalanamadı. Kodu seçip elle kopyala."
    };
    status.textContent = msgs[key];
  }

  function fallbackCopy() {
    var ta = document.createElement("textarea");
    ta.value = code;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  var copyBtn = box.querySelector("[data-copy]");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(function () { say("ok"); }, function () {
          say(fallbackCopy() ? "ok" : "fail");
        });
      } else {
        say(fallbackCopy() ? "ok" : "fail");
      }
    });
  }
})();
