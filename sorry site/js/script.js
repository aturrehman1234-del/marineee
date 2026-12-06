/* MERINE ❤️ — Long Distance Love Website (optimized JS) */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---- Opening overlay ---- */
  const openingOverlay = $("#openingOverlay");
  const openHeartBtn = $("#openHeartBtn");
  const siteWrapper = $("#siteWrapper");
  const bgMusic = $("#bgMusic");
  const musicToggle = $("#musicToggle");
  const musicToggleText = $("#musicToggleText");

  // Low background music, attempt autoplay (may be blocked until gesture)
  function tryPlayMusic() {
    if (!bgMusic) return Promise.resolve(false);
    bgMusic.volume = 0.18; // low BGM
    const p = bgMusic.play();
    if (p && typeof p.then === "function") {
      return p.then(() => {
        if (musicToggle) musicToggle.setAttribute("aria-pressed", "true");
        if (musicToggleText) musicToggleText.textContent = "Music: On";
        return true;
      }).catch(() => {
        if (musicToggle) musicToggle.setAttribute("aria-pressed", "false");
        if (musicToggleText) musicToggleText.textContent = "Music: Off";
        return false;
      });
    }
    if (musicToggle) musicToggle.setAttribute("aria-pressed", "true");
    if (musicToggleText) musicToggleText.textContent = "Music: On";
    return Promise.resolve(true);
  }
  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    if (musicToggle) musicToggle.setAttribute("aria-pressed", "false");
    if (musicToggleText) musicToggleText.textContent = "Music: Off";
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", async () => {
      if (!bgMusic) return;
      if (bgMusic.paused) {
        await tryPlayMusic();
      } else {
        pauseMusic();
      }
    });
  }

  // Attempt autoplay as early as possible (smooth: low volume, preload auto)
  if (bgMusic) {
    bgMusic.volume = 0.18;
    // Try immediately
    tryPlayMusic();
    // Also retry on first user interaction if blocked
    const unlock = () => {
      tryPlayMusic();
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
      document.removeEventListener("touchstart", unlock);
    };
    document.addEventListener("pointerdown", unlock, { passive: true });
    document.addEventListener("touchstart", unlock, { passive: true });
    document.addEventListener("keydown", unlock);
  }

  if (openHeartBtn && openingOverlay) {
    openHeartBtn.addEventListener("click", async () => {
      await tryPlayMusic();
      openingOverlay.classList.add("hidden");
      document.body.focus();
      setTimeout(() => { openingOverlay.style.display = "none"; }, 700);
    });
  }

  // If user interacts anywhere after load, attempt music once (helps some browsers)
  document.addEventListener("pointerdown", function onceMusic() {
    tryPlayMusic();
    document.removeEventListener("pointerdown", onceMusic);
  }, { passive: true, once: true });

  /* ---- Custom cursor (desktop only, no particles) ---- */
  const cursor = $("#customCursor");
  if (finePointer && cursor && !reduceMotion) {
    document.body.classList.add("no-cursor");
    cursor.classList.add("visible");
    let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    let tx = cx, ty = cy;
    let rafId = null;

    function onMove(e) {
      tx = e.clientX; ty = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(updateCursor);
    }
    function updateCursor() {
      cx += (tx - cx) * 0.25;
      cy += (ty - cy) * 0.25;
      cursor.style.transform = `translate3d(${cx - 14}px, ${cy - 14}px, 0)`;
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) {
        rafId = requestAnimationFrame(updateCursor);
      } else {
        rafId = null;
      }
    }
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", () => { cursor.classList.remove("visible"); });
    document.addEventListener("pointerenter", () => { cursor.classList.add("visible"); });
  }

  /* ---- Background stars canvas (lightweight, paused when hidden) ---- */
  (function bgSky() {
    const canvas = $("#bgSky");
    if (!canvas || reduceMotion) { if (canvas) canvas.style.display = "none"; return; }
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, stars = [], rafId = null, running = false, visible = !document.hidden;

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    }
    function buildStars() {
      stars = [];
      const count = Math.min(60, Math.floor((w * h) / 18000));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.7,
          r: Math.random() * 1.5 + 0.5,
          a: Math.random() * 0.5 + 0.3,
          tw: Math.random() * Math.PI * 2
        });
      }
    }
    function draw(time) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      const t = time * 0.001;
      for (const s of stars) {
        const alpha = s.a + Math.sin(t * 1.5 + s.tw) * 0.2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0.1, alpha)})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }
    function start() { if (running || !visible) return; running = true; rafId = requestAnimationFrame(draw); }
    function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = null; }

    let resizeTimer;
    window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 300); }, { passive: true });
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; visible ? start() : stop(); });
    resize();
    start();
  })();

  /* ---- Opening sky canvas (small, lightweight) ---- */
  (function openingSky() {
    const canvas = $("#openingSky");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    let w, h, stars = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width; h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = [];
      for (let i = 0; i < 30; i++) {
        stars.push({ x: Math.random() * w, y: Math.random() * h * 0.6, r: Math.random() * 1.5 + 0.5, a: Math.random() * 0.6 + 0.2 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.a})`;
        ctx.fill();
      }
    }
    resize();
    draw();
    window.addEventListener("resize", () => { resize(); draw(); }, { passive: true });
  })();

  /* ---- Reveal on scroll ---- */
  (function revealOnScroll() {
    const els = $$(".reveal-on-scroll");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("visible"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
    els.forEach(el => obs.observe(el));
  })();

  /* ---- Heart messages modal ---- */
  const HEART_MESSAGES = [
    { icon: "❤️", title: "I wish you were here.", msg: "There are moments every day when I look around and wish you were right beside me. Even the smallest things feel incomplete without you." },
    { icon: "🥺", title: "I miss talking to you every day.", msg: "I miss our long conversations, the random laughs, and even the quiet moments. Talking to you is my favorite part of the day." },
    { icon: "💌", title: "I have a thousand things to tell you.", msg: "Every day I think of things I want to share with you — little stories, silly thoughts, and big dreams. I can't wait to tell you all of them in person." },
    { icon: "🌙", title: "We look at the same moon, even from different places.", msg: "No matter how far apart we are, we share the same sky. When I look at the moon, I imagine you looking at it too, and somehow that makes the distance feel smaller." },
    { icon: "🧸", title: "I wish I could hug you right now.", msg: "On tough days and on happy days, all I want is to wrap my arms around you and stay there. Until then, consider this message the warmest hug I can send." },
    { icon: "💗", title: "Distance cannot erase what you mean to me.", msg: "No amount of miles can change how deeply I care about you. You are in my thoughts, my prayers, and my heart — always." },
    { icon: "🫂", title: "One day, no more goodbyes through a screen.", msg: "I dream of the day we won't need video calls to see each other. Until then, I'll keep holding on to us with all my heart." }
  ];

  const heartModal = $("#heartModal");
  const heartModalIcon = $("#heartModalIcon");
  const heartModalTitle = $("#heartModalTitle");
  const heartModalMessage = $("#heartModalMessage");
  const heartModalClose = $("#heartModalClose");
  const heartModalBtn = $("#heartModalBtn");

  function openHeartModal(idx) {
    const data = HEART_MESSAGES[idx];
    if (!data || !heartModal) return;
    heartModalIcon.textContent = data.icon;
    heartModalTitle.textContent = data.title;
    heartModalMessage.textContent = data.msg;
    heartModal.showModal();
    document.body.classList.add("modal-open");
  }
  function closeHeartModal() {
    if (!heartModal) return;
    heartModal.close();
    document.body.classList.remove("modal-open");
  }
  $$(".heart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.heart, 10);
      openHeartModal(idx);
    });
  });
  if (heartModalClose) heartModalClose.addEventListener("click", closeHeartModal);
  if (heartModalBtn) heartModalBtn.addEventListener("click", closeHeartModal);
  if (heartModal) {
    heartModal.addEventListener("click", (e) => { if (e.target === heartModal) closeHeartModal(); });
  }

  /* ---- Voice narration (Web Speech API) ---- */
  const voicePlayBtn = $("#voicePlayBtn");
  const voicePauseBtn = $("#voicePauseBtn");
  const voiceReplayBtn = $("#voiceReplayBtn");
  const voiceSpeed = $("#voiceSpeed");
  const voiceSpeedLabel = $("#voiceSpeedLabel");
  const voiceCaptionText = $("#voiceCaptionText");
  const voiceNote = $("#voiceNote");

  const VOICE_TEXT = `Hey, my love. I don't know how to explain everything I feel, but I want you to understand. Even though I cannot see you every day, you are still a part of my everyday life. I miss our conversations, your presence, and even the smallest moments we share. Every day I wish I could close this distance and sit beside you. Distance does not make my love smaller. You are special to me in ways words cannot fully explain. Until the day we finally meet, remember that someone far away is thinking about you. With all my love, Marine.`;

  let synth = window.speechSynthesis;
  let currentUtterance = null;
  let isSpeaking = false;

  function updateVoiceButtons() {
    if (!voicePlayBtn || !voicePauseBtn) return;
    voicePlayBtn.disabled = isSpeaking;
    voicePauseBtn.disabled = !isSpeaking;
  }

  if (voiceSpeed && voiceSpeedLabel) {
    voiceSpeed.addEventListener("input", () => {
      voiceSpeedLabel.textContent = parseFloat(voiceSpeed.value).toFixed(2) + "×";
    });
  }

  function speakVoice() {
    if (!synth) {
      if (voiceNote) voiceNote.textContent = "Voice narration is not supported on this browser. Please read the letter above.";
      return;
    }
    // Cancel any ongoing
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(VOICE_TEXT);
    utter.lang = "en-US";
    utter.rate = voiceSpeed ? parseFloat(voiceSpeed.value) : 0.95;
    utter.pitch = 1.1;
    // Try to pick a female voice
    const voices = synth.getVoices();
    const female = voices.find(v => /female|woman|samantha|karen|victoria|zira|google uk english female/i.test(v.name));
    if (female) utter.voice = female;

    utter.onstart = () => { isSpeaking = true; updateVoiceButtons(); if (voiceCaptionText) voiceCaptionText.textContent = VOICE_TEXT; };
    utter.onend = () => { isSpeaking = false; updateVoiceButtons(); };
    utter.onerror = () => { isSpeaking = false; updateVoiceButtons(); if (voiceNote) voiceNote.textContent = "Voice narration could not play. Please read the letter above."; };

    currentUtterance = utter;
    synth.speak(utter);
  }

  if (voicePlayBtn) {
    voicePlayBtn.addEventListener("click", () => {
      if (isSpeaking) return;
      speakVoice();
    });
  }
  if (voicePauseBtn) {
    voicePauseBtn.addEventListener("click", () => {
      if (!synth) return;
      if (synth.speaking && !synth.paused) {
        synth.pause();
        voicePauseBtn.textContent = "▶ Resume";
      } else if (synth.paused) {
        synth.resume();
        voicePauseBtn.textContent = "⏸ Pause";
      }
    });
  }
  if (voiceReplayBtn) {
    voiceReplayBtn.addEventListener("click", () => {
      if (!synth) return;
      synth.cancel();
      isSpeaking = false;
      updateVoiceButtons();
      setTimeout(speakVoice, 150);
    });
  }
  // Load voices async (some browsers need this)
  if (synth && synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => { synth.getVoices(); };
  }

  /* ---- Pause non-essential animations when tab hidden ---- */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && synth && synth.speaking) {
      synth.pause();
    }
  });

})();