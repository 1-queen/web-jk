/* ==========================================================================
   main.js —— 全站交互脚本（原生 JavaScript，无第三方框架）
   模块：1 移动端菜单 / 2 滚动淡入动画 / 3 音频播放器 / 4 月下寄语表单
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 1 移动端菜单 ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.querySelector(".site-nav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    // 点击菜单项后自动收起
    siteNav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- 2 滚动淡入动画 ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  /* ---------- 3 音频播放器（首页《月满人间》） ---------- */
  var audio = document.getElementById("song");
  if (audio) {
    var card = audio.closest(".audio-card");
    var playBtn = document.getElementById("song-play");
    var fill = document.getElementById("song-fill");
    var bar = document.getElementById("song-bar");
    var curEl = document.getElementById("song-cur");
    var durEl = document.getElementById("song-dur");

    function fmt(sec) {
      if (!isFinite(sec) || sec < 0) { return "--:--"; }
      var m = Math.floor(sec / 60);
      var s = Math.floor(sec % 60);
      return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
    }

    function paint() {
      var total = audio.duration;
      var pct = (total && isFinite(total)) ? (audio.currentTime / total) * 100 : 0;
      if (fill) { fill.style.width = pct + "%"; }
      if (bar) { bar.setAttribute("aria-valuenow", String(Math.round(pct))); }
      if (curEl) { curEl.textContent = fmt(audio.currentTime); }
      if (durEl) { durEl.textContent = fmt(total); }
    }

    function setPlaying(state) {
      if (!card || !playBtn) { return; }
      card.classList.toggle("is-playing", state);
      playBtn.textContent = state ? "❚❚" : "▶";
      playBtn.setAttribute("aria-label", state ? "暂停《月满人间》" : "播放《月满人间》");
    }

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (audio.paused) {
          var p = audio.play();
          if (p && p.then) { p.then(function () { setPlaying(true); }).catch(function () { setPlaying(false); }); }
        } else {
          audio.pause();
        }
      });
    }

    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("timeupdate", paint);
    audio.addEventListener("loadedmetadata", paint);
    audio.addEventListener("durationchange", paint);

    if (bar) {
      bar.addEventListener("click", function (e) {
        var total = audio.duration;
        if (!total || !isFinite(total)) { return; }
        var rect = bar.getBoundingClientRect();
        var ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        audio.currentTime = ratio * total;
        paint();
      });
    }
  }

  /* ---------- 4 月下寄语表单（wishes.html） ---------- */
  var wishForm = document.getElementById("wish-form");
  if (wishForm) {
    var wishInput = document.getElementById("wish-input");
    var wishList = document.getElementById("wish-list");
    var wishStatus = document.getElementById("wish-status");
    var seeded = [
      "愿爸妈身体安康，每年都能一起吃月饼。",
      "在外地加班，也想抬头看看同一轮月亮。"
    ];

    function today() {
      var d = new Date();
      function pad(n) { return n < 10 ? "0" + n : String(n); }
      return pad(d.getMonth() + 1) + "/" + pad(d.getDate());
    }

    function addWish(text, silent) {
      var li = document.createElement("li");
      var span = document.createElement("span");
      var time = document.createElement("time");
      span.textContent = text;
      time.textContent = today();
      li.appendChild(span);
      li.appendChild(time);
      wishList.insertBefore(li, wishList.firstChild);
      if (!silent && wishStatus) {
        wishStatus.textContent = "已把祝福挂上月亮，愿它被看见。";
      }
    }

    // 预置两条示例寄语
    seeded.slice().reverse().forEach(function (t) { addWish(t, true); });

    wishForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = wishInput.value.trim();
      if (!value) { wishInput.focus(); return; }
      addWish(value, false);
      wishForm.reset();
    });
  }

  /* ---------- 5 版权年份自动更新 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }
})();
