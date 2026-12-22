/* =========================================================
   CUPID'S PROPOSAL — INTERACTIVE ENGINE
   1. Name Entry -> 2. Interactive Bow & Arrow -> Heart Blast
   -> 3. Proposal Letter & Gifts -> 4. 5-Press Disappearing "No"
   -> 5. Celebration Finale Page
   ========================================================= */

(function () {
  "use strict";

  const CFG = window.PROPOSAL_CONFIG;
  let userName = "My Love";
  let noAttempts = 0;
  let arrowShot = false;
  let isDragging = false;
  let pullX = 0; // 0 to 120 (pixels pulled left in SVG coords)
  const MAX_PULL = 115;

  const REST_X = 192;
  const REST_Y = 210;
  const HEART_X = 720;
  const HEART_Y = 210;

  /* ---------------- Audio (Gentle Music Box + Bow Twang) ---------------- */
  let audioCtx = null;
  let musicTimer = null;
  let isMusicOn = false;
  let melodyIdx = 0;
  const soundBtn = document.getElementById("sound-btn");
  const soundLabel = document.getElementById("sound-label");

  const notes = [
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
    329.63, 392.0, 493.88, 587.33, 493.88, 392.0,
    293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
    261.63, 329.63, 392.0, 493.88, 392.0, 329.63,
  ];

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function tone(freq, dur = 1.6, vol = 0.028, type = "sine", slideTo = null) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function playBowReleaseSound() {
    ensureAudio();
    tone(180, 0.35, 0.075, "triangle", 72);
    tone(660, 0.28, 0.025, "sine", 260);
  }

  function playHeartBlastSound() {
    ensureAudio();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => tone(f, 0.9, 0.045, "sine"), i * 65);
    });
  }

  function playPopSound() {
    ensureAudio();
    tone(520, 0.16, 0.04, "sine", 880);
  }

  function startMusic() {
    ensureAudio();
    if (isMusicOn) return;
    isMusicOn = true;
    soundBtn.classList.add("is-playing");
    soundBtn.setAttribute("aria-pressed", "true");
    soundLabel.textContent = "Playing";
    const playStep = () => {
      if (!isMusicOn) return;
      tone(notes[melodyIdx % notes.length], 2.0, 0.022, "sine");
      melodyIdx++;
    };
    playStep();
    musicTimer = setInterval(playStep, 640);
  }

  function stopMusic() {
    isMusicOn = false;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    soundBtn.classList.remove("is-playing");
    soundBtn.setAttribute("aria-pressed", "false");
    soundLabel.textContent = "Music";
  }

  soundBtn.addEventListener("click", () => {
    if (isMusicOn) stopMusic();
    else startMusic();
  });

  /* ---------------- Ambient Petals Canvas ---------------- */
  function startPetals() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const petals = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2.5 + Math.random() * 4.8,
      vy: 0.28 + Math.random() * 0.52,
      vx: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.24,
      color: Math.random() > 0.3 ? "194, 77, 88" : "196, 155, 86",
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.phase += 0.015;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.3;
        if (p.y > h + 16) { p.y = -14; p.x = Math.random() * w; }
        if (p.x > w + 16) p.x = -14;
        if (p.x < -16) p.x = w + 14;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase * 0.6);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------- Confetti / Heart / Gift Burst ---------------- */
  const burstLayer = document.getElementById("burst-layer");

  function spawnBurst(x, y, count = 24, glyphs = ["♥", "♡", "✦", "🌹", "·"]) {
    const colors = ["#c24d58", "#e37981", "#c49b56", "#7e927a", "#f0a2a8"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "burst-item";
      const g = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.textContent = g;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 70 + Math.random() * 210;
      const startX = x;
      const startY = y;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 48;
      const rot = (Math.random() - 0.5) * 320;
      const scale = 0.85 + Math.random() * 0.75;
      const dur = 950 + Math.random() * 650;
      el.style.left = `${startX}px`;
      el.style.top = `${startY}px`;
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      el.style.fontSize = `${14 + Math.random() * 18}px`;
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--dy", `${dy}px`);
      el.style.setProperty("--rot", `${rot}deg`);
      el.style.setProperty("--scale", `${scale}`);
      el.style.setProperty("--dur", `${dur}ms`);
      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), dur + 120);
    }
  }

  /* ---------------- Full-Screen Falling Heart Shower (60fps Canvas) ---------------- */
  const showerCanvas = document.getElementById("shower-canvas");
  const showerCtx = showerCanvas ? showerCanvas.getContext("2d") : null;
  let showerParticles = [];
  let showerRaf = null;

  function resizeShower() {
    if (!showerCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    showerCanvas.width = Math.floor(window.innerWidth * dpr);
    showerCanvas.height = Math.floor(window.innerHeight * dpr);
    if (showerCtx) showerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeShower();
  window.addEventListener("resize", resizeShower);

  function drawCanvasHeart(ctx, size, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.65);
    ctx.bezierCurveTo(-s * 1.15, -s * 0.1, -s * 1.25, -s * 1.15, 0, -s * 0.42);
    ctx.bezierCurveTo(s * 1.25, -s * 1.15, s * 1.15, -s * 0.1, 0, s * 0.65);
    ctx.closePath();
    ctx.fill();
  }

  function showerHearts(count = 75) {
    if (!showerCanvas || !showerCtx) return;
    const vw = window.innerWidth;
    const palette = ["#d94f5c", "#c24d58", "#ec7d87", "#f2a7ae", "#c49b56", "#9e2e3b", "#ff758f"];
    const emojis = ["💖", "💕", "💗", "🌹", "✨", "❤️"];

    for (let i = 0; i < count; i++) {
      const isEmoji = Math.random() < 0.34;
      showerParticles.push({
        x: Math.random() * vw,
        y: -25 - Math.random() * window.innerHeight * 0.55,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 2.4 + Math.random() * 4.1,
        swayAmp: 0.7 + Math.random() * 1.8,
        swayFreq: 0.02 + Math.random() * 0.035,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.9,
        vrot: (Math.random() - 0.5) * 0.06,
        size: isEmoji ? 18 + Math.random() * 16 : 14 + Math.random() * 20,
        color: palette[Math.floor(Math.random() * palette.length)],
        emoji: isEmoji ? emojis[Math.floor(Math.random() * emojis.length)] : null,
        alpha: 0.92 + Math.random() * 0.08,
      });
    }

    if (!showerRaf) {
      const tick = () => {
        const vwNow = window.innerWidth;
        const vhNow = window.innerHeight;
        showerCtx.clearRect(0, 0, vwNow, vhNow);
        const alive = [];
        for (const p of showerParticles) {
          p.phase += p.swayFreq;
          p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y > vhNow - 110) {
            p.alpha = Math.max(0, (vhNow + 40 - p.y) / 150);
          }
          if (p.y < vhNow + 50 && p.alpha > 0.01) {
            showerCtx.save();
            showerCtx.globalAlpha = p.alpha;
            showerCtx.translate(p.x, p.y);
            showerCtx.rotate(p.rot);
            if (p.emoji) {
              showerCtx.font = `${p.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
              showerCtx.textAlign = "center";
              showerCtx.textBaseline = "middle";
              showerCtx.fillText(p.emoji, 0, 0);
            } else {
              drawCanvasHeart(showerCtx, p.size, p.color);
            }
            showerCtx.restore();
            alive.push(p);
          }
        }
        showerParticles = alive;
        if (showerParticles.length > 0) {
          showerRaf = requestAnimationFrame(tick);
        } else {
          showerRaf = null;
          showerCtx.clearRect(0, 0, vwNow, vhNow);
        }
      };
      showerRaf = requestAnimationFrame(tick);
    }
  }

  function triggerFlash() {
    const flash = document.createElement("div");
    flash.className = "blast-flash";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 900);
  }

  /* ---------------- Stage Switcher ---------------- */
  const stageIds = ["name", "bow", "proposal", "finale"];

  function goToStage(key) {
    stageIds.forEach((s) => {
      const el = document.getElementById(`stage-${s}`);
      el.classList.toggle("is-active", s === key);
    });
    const idx = stageIds.indexOf(key);
    document.querySelectorAll(".stage-dots .dot").forEach((dot, i) => {
      dot.classList.toggle("is-active", i === idx);
      dot.classList.toggle("is-done", i < idx);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- Personalize Text Helper ---------------- */
  function withName(text) {
    return String(text).replace(/\{name\}/g, userName);
  }

  function hydrateCopy() {
    document.title = `For ${userName} ♥`;
    document.getElementById("name-eyebrow").textContent = CFG.nameEyebrow;
    document.getElementById("name-heading").textContent = CFG.nameHeading;
    document.getElementById("name-heading-italic").textContent = CFG.nameHeadingItalic;
    document.getElementById("name-sub").textContent = CFG.nameSub;
    document.getElementById("name-input").placeholder = CFG.namePlaceholder;
    document.getElementById("name-submit").textContent = CFG.nameButton;

    document.getElementById("bow-eyebrow").textContent = CFG.bowEyebrow;
    document.getElementById("bow-heading").textContent = withName(CFG.bowHeading);
    document.getElementById("bow-sub").textContent = CFG.bowSub;

    document.getElementById("letter-eyebrow").textContent = CFG.letterEyebrow;
    document.getElementById("letter-heading").textContent = CFG.letterHeading;
    document.getElementById("letter-name").textContent = userName;
    document.getElementById("salutation-name").textContent = userName;
    document.getElementById("letter-your-name").textContent = CFG.yourName;
    document.getElementById("letter-body").innerHTML = CFG.letterParagraphs
      .map((p) => `<p>${withName(p)}</p>`)
      .join("");

    document.getElementById("proposal-question").textContent = CFG.proposalQuestion;
    document.getElementById("question-name").textContent = userName;
    document.getElementById("proposal-sub").textContent = CFG.proposalSub;
    document.getElementById("yes-btn").textContent = CFG.yesLabel;
    document.getElementById("no-btn").textContent = CFG.noLabel;

    document.getElementById("finale-eyebrow").textContent = CFG.finaleEyebrow;
    document.getElementById("finale-title").textContent = `${CFG.finaleTitle}, ${userName}.`;
    document.getElementById("finale-subtitle").textContent = CFG.finaleSubtitle;
    document.getElementById("finale-text").textContent = withName(CFG.finaleParagraph);
    document.getElementById("finale-signoff").textContent = CFG.finaleSignoff;
    document.getElementById("finale-from").textContent = CFG.yourName;

    // Finale Polaroids
    const tilts = ["-3deg", "2.4deg", "-1.8deg", "3deg"];
    document.getElementById("finale-polaroids").innerHTML = CFG.memories
      .map(
        (m, i) => `
      <figure class="mini-pol" style="--tilt:${tilts[i % tilts.length]}">
        <img src="${m.image}" alt="${m.caption}" loading="lazy" />
        <span>${m.caption}</span>
      </figure>`
      )
      .join("");
  }

  /* ---------------- Gifts Grid & Modal ---------------- */
  const giftBackdrop = document.getElementById("gift-modal-backdrop");
  const giftClose = document.getElementById("gift-modal-close");
  const giftOk = document.getElementById("gift-modal-ok");

  function renderGifts() {
    const grid = document.getElementById("gifts-grid");
    grid.innerHTML = CFG.gifts
      .map(
        (g) => `
      <button type="button" class="gift-box" data-gift-id="${g.id}">
        <span class="gift-emoji" aria-hidden="true">${g.emoji}</span>
        <span class="gift-label">${g.label}</span>
        <span class="gift-status">Tap to unwrap</span>
      </button>`
      )
      .join("");

    grid.querySelectorAll(".gift-box").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gift = CFG.gifts.find((x) => x.id === btn.dataset.giftId);
        if (!gift) return;
        playPopSound();
        const r = btn.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16, ["♥", "✦", gift.emoji]);
        btn.classList.add("is-opened");
        btn.querySelector(".gift-status").textContent = "Unwrapped ♥";
        document.getElementById("gift-modal-emoji").textContent = gift.emoji;
        document.getElementById("gift-modal-title").textContent = gift.title;
        document.getElementById("gift-modal-msg").textContent = gift.message;
        giftBackdrop.hidden = false;
      });
    });
  }

  function closeGiftModal() {
    giftBackdrop.hidden = true;
  }
  giftClose.addEventListener("click", closeGiftModal);
  giftOk.addEventListener("click", closeGiftModal);
  giftBackdrop.addEventListener("click", (e) => {
    if (e.target === giftBackdrop) closeGiftModal();
  });

  /* ---------------- STAGE 1: Name Form ---------------- */
  const nameForm = document.getElementById("name-form");
  const nameInput = document.getElementById("name-input");
  const nameError = document.getElementById("name-error");

  nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = nameInput.value.trim();
    if (!val) {
      nameError.textContent = "Please type your name first so I can personalize this for you ♥";
      nameInput.classList.remove("is-shake");
      void nameInput.offsetWidth;
      nameInput.classList.add("is-shake");
      nameInput.focus();
      return;
    }
    nameError.textContent = "";
    userName = val;
    hydrateCopy();
    resetBow();
    startMusic();
    const r = document.getElementById("name-submit").getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16, ["♥", "✦", "♡"]);
    goToStage("bow");
  });

  /* ---------------- STAGE 2: Interactive Bow & Arrow Physics ---------------- */
  const bowSvg = document.getElementById("bow-svg");
  const bowArena = document.getElementById("bow-arena");
  const bowString = document.getElementById("bow-string");
  const bowStringOutline = document.getElementById("bow-string-outline");
  const bowLimbs = document.getElementById("bow-limbs");
  const bowInlay = document.getElementById("bow-inlay");
  const tipTop = document.getElementById("tip-top");
  const tipBot = document.getElementById("tip-bot");
  const arrowGroup = document.getElementById("arrow-group");
  const pullHandle = document.getElementById("pull-handle");
  const aimLine = document.getElementById("aim-line");
  const targetGroup = document.getElementById("target-group");
  const blastHalves = document.getElementById("blast-halves");
  const halfLeft = document.getElementById("half-left");
  const halfRight = document.getElementById("half-right");
  const heartPopup = document.getElementById("heart-popup");
  const powerFill = document.getElementById("power-fill");
  const powerPct = document.getElementById("power-pct");
  const bowHint = document.getElementById("bow-hint");
  const quickShootBtn = document.getElementById("quick-shoot-btn");

  function renderBowState(pullAmount) {
    const ratio = Math.max(0, Math.min(1, pullAmount / MAX_PULL));
    // Tips flex slightly inward/back as the string stretches
    const tipX = REST_X - ratio * 22;
    const tipYOffset = 132 - ratio * 10;
    const topY = REST_Y - tipYOffset;
    const botY = REST_Y + tipYOffset;
    const stringX = REST_X - pullAmount;

    tipTop.setAttribute("cx", tipX.toFixed(1));
    tipTop.setAttribute("cy", topY.toFixed(1));
    tipBot.setAttribute("cx", tipX.toFixed(1));
    tipBot.setAttribute("cy", botY.toFixed(1));

    const stringPath = `M ${tipX} ${topY} L ${stringX} ${REST_Y} L ${tipX} ${botY}`;
    bowString.setAttribute("d", stringPath);
    bowStringOutline.setAttribute("d", stringPath);

    const limbPath = `M ${tipX} ${topY} C ${262 - ratio * 10} ${topY + 42}, ${266 - ratio * 10} ${botY - 42}, ${tipX} ${botY}`;
    bowLimbs.setAttribute("d", limbPath);

    const inlayPath = `M ${218 - ratio * 14} ${topY + 32} C ${254 - ratio * 8} ${topY + 72}, ${256 - ratio * 8} ${botY - 72}, ${218 - ratio * 14} ${botY - 32}`;
    bowInlay.setAttribute("d", inlayPath);

    if (!arrowShot) {
      arrowGroup.setAttribute("transform", `translate(${stringX}, ${REST_Y})`);
    }
    pullHandle.setAttribute("transform", `translate(${stringX}, ${REST_Y})`);

    const pct = Math.round(ratio * 100);
    powerFill.style.width = `${pct}%`;
    powerPct.textContent = `${pct}%`;

    // Show delicate dotted aim arc while pulling
    aimLine.setAttribute("opacity", ratio > 0.08 && !arrowShot ? String(Math.min(0.85, ratio + 0.15)) : "0");
    aimLine.setAttribute("d", `M ${stringX + 126} ${REST_Y} Q ${460} ${REST_Y - ratio * 38} ${HEART_X - 18} ${HEART_Y}`);
  }

  function resetBow() {
    arrowShot = false;
    isDragging = false;
    pullX = 0;
    renderBowState(0);
    pullHandle.style.display = "block";
    arrowGroup.setAttribute("opacity", "1");
    targetGroup.setAttribute("opacity", "1");
    blastHalves.setAttribute("opacity", "0");
    halfLeft.setAttribute("transform", `translate(${HEART_X}, ${HEART_Y})`);
    halfRight.setAttribute("transform", `translate(${HEART_X}, ${HEART_Y})`);
    heartPopup.setAttribute("opacity", "0");
    heartPopup.setAttribute("transform", `translate(${HEART_X}, ${HEART_Y}) scale(0.2)`);
    bowHint.textContent = "Drag the pink handle left & release — or tap Shoot!";
    quickShootBtn.disabled = false;
  }

  function svgPoint(clientX, clientY) {
    const pt = bowSvg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = bowSvg.getScreenCTM();
    return ctm ? pt.matrixTransform(ctm.inverse()) : { x: REST_X, y: REST_Y };
  }

  function startDrag(e) {
    if (arrowShot) return;
    isDragging = true;
    pullHandle.style.cursor = "grabbing";
    pullHandle.setPointerCapture?.(e.pointerId);
    ensureAudio();
    onDrag(e);
  }

  function onDrag(e) {
    if (!isDragging || arrowShot) return;
    const p = svgPoint(e.clientX, e.clientY);
    pullX = Math.max(0, Math.min(MAX_PULL, REST_X - p.x));
    renderBowState(pullX);
    if (pullX > 30) {
      bowHint.textContent = pullX > 78 ? "Full power — let go to blast the heart!" : "Keep pulling back…";
    }
  }

  function endDrag() {
    if (!isDragging || arrowShot) return;
    isDragging = false;
    pullHandle.style.cursor = "grab";
    if (pullX >= 28) {
      fireArrow(pullX);
    } else {
      // Gently snap back
      const start = pullX;
      const t0 = performance.now();
      const snapBack = (t) => {
        const k = Math.min(1, (t - t0) / 180);
        renderBowState(start * (1 - k));
        if (k < 1) requestAnimationFrame(snapBack);
        else pullX = 0;
      };
      requestAnimationFrame(snapBack);
    }
  }

  pullHandle.addEventListener("pointerdown", startDrag);
  window.addEventListener("pointermove", onDrag);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  quickShootBtn.addEventListener("click", () => {
    if (arrowShot) return;
    ensureAudio();
    // Auto dramatic draw back then fire!
    const t0 = performance.now();
    quickShootBtn.disabled = true;
    const draw = (t) => {
      const k = Math.min(1, (t - t0) / 420);
      const ease = 1 - Math.pow(1 - k, 3);
      pullX = MAX_PULL * 0.9 * ease;
      renderBowState(pullX);
      if (k < 1) requestAnimationFrame(draw);
      else fireArrow(pullX);
    };
    requestAnimationFrame(draw);
  });

  function fireArrow(power) {
    arrowShot = true;
    quickShootBtn.disabled = true;
    pullHandle.style.display = "none";
    aimLine.setAttribute("opacity", "0");
    bowHint.textContent = "Straight for the heart…";
    playBowReleaseSound();

    // Snap bowstring forward quickly with a tiny twang
    const snapT0 = performance.now();
    const snapBow = (t) => {
      const k = Math.min(1, (t - snapT0) / 180);
      const twang = Math.sin(k * Math.PI * 3) * (1 - k) * 14;
      const cur = power * (1 - k) + twang;
      renderBowState(Math.max(-14, cur));
      if (k < 1) requestAnimationFrame(snapBow);
      else renderBowState(0);
    };
    requestAnimationFrame(snapBow);

    // Fly arrow across to the heart in a graceful arc
    const startX = REST_X - power;
    const endX = HEART_X - 102;
    const flightMs = 460;
    const arcLift = 26 + (power / MAX_PULL) * 20;
    const flyT0 = performance.now();

    function fly(t) {
      const k = Math.min(1, (t - flyT0) / flightMs);
      const ease = k * k * (3 - 2 * k); // smoothstep accel-impact
      const x = startX + (endX - startX) * ease;
      const y = REST_Y - Math.sin(k * Math.PI) * arcLift;
      const angle = ((0.5 - k) * 2 * (arcLift / 160) * -28).toFixed(1);
      arrowGroup.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle})`);

      if (k < 1) {
        requestAnimationFrame(fly);
      } else {
        blastHeartOpen();
      }
    }
    requestAnimationFrame(fly);
  }

  function blastHeartOpen() {
    playHeartBlastSound();
    triggerFlash();
    bowArena.classList.remove("is-shaking");
    void bowArena.offsetWidth;
    bowArena.classList.add("is-shaking");

    // Get screen coordinates of the SVG heart for juicy DOM particle bursts
    const rect = targetGroup.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    spawnBurst(cx, cy, 38, ["♥", "♡", "✦", "🌹", "🎁", "💌", "✨"]);
    showerHearts(52);
    setTimeout(() => spawnBurst(cx, cy, 22, ["♥", "✦", "🧸"]), 190);

    // Split the heart halves apart and pop out the glowing proposal envelope!
    targetGroup.setAttribute("opacity", "0");
    arrowGroup.setAttribute("opacity", "0");
    blastHalves.setAttribute("opacity", "1");
    heartPopup.setAttribute("opacity", "1");
    bowHint.textContent = "Direct hit! Opening your proposal letter & gifts…";

    const t0 = performance.now();
    const animateBlast = (t) => {
      const k = Math.min(1, (t - t0) / 720);
      const ease = 1 - Math.pow(1 - k, 3);
      halfLeft.setAttribute(
        "transform",
        `translate(${(HEART_X - ease * 88).toFixed(1)}, ${(HEART_Y + ease * 36).toFixed(1)}) rotate(${(-ease * 32).toFixed(1)})`
      );
      halfRight.setAttribute(
        "transform",
        `translate(${(HEART_X + ease * 88).toFixed(1)}, ${(HEART_Y + ease * 36).toFixed(1)}) rotate(${(ease * 32).toFixed(1)})`
      );
      blastHalves.setAttribute("opacity", String(Math.max(0, 1 - k * 1.15)));

      const popScale = 0.25 + ease * 1.45;
      heartPopup.setAttribute(
        "transform",
        `translate(${HEART_X}, ${(HEART_Y - ease * 26).toFixed(1)}) scale(${popScale.toFixed(2)})`
      );
      if (k < 1) {
        requestAnimationFrame(animateBlast);
      }
    };
    requestAnimationFrame(animateBlast);

    setTimeout(() => {
      goToStage("proposal");
    }, 1350);
  }

  /* ---------------- STAGE 3: 5-Press Disappearing "No" ---------------- */
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const proposalActions = document.getElementById("proposal-actions");
  const noFeedback = document.getElementById("no-feedback");

  function moveNoButtonRandomly() {
    // Reparent directly to <body> so it escapes ALL transformed ancestors and roams the WHOLE screen!
    if (noBtn.parentElement !== document.body) {
      const cur = noBtn.getBoundingClientRect();
      document.body.appendChild(noBtn);
      noBtn.classList.add("is-escaping");
      noBtn.style.left = `${Math.round(cur.left)}px`;
      noBtn.style.top = `${Math.round(cur.top)}px`;
      void noBtn.offsetWidth; // trigger smooth glide from its starting spot!
    } else {
      noBtn.classList.add("is-escaping");
    }

    const pad = 26;
    const bw = noBtn.offsetWidth || 100;
    const bh = noBtn.offsetHeight || 48;
    const minX = pad;
    const minY = 76; // keep below progress dots
    const maxX = Math.max(minX + 10, window.innerWidth - bw - pad);
    const maxY = Math.max(minY + 10, window.innerHeight - bh - pad);

    // Pick a spot across the whole viewport that jumps FAR from its current position and avoids the Yes button
    const prevLeft = parseFloat(noBtn.style.left) || window.innerWidth / 2;
    const prevTop = parseFloat(noBtn.style.top) || window.innerHeight / 2;
    const yesRect = yesBtn.getBoundingClientRect();

    let bestX = minX;
    let bestY = minY;
    let bestScore = -1;

    for (let tries = 0; tries < 28; tries++) {
      const nx = minX + Math.random() * (maxX - minX);
      const ny = minY + Math.random() * (maxY - minY);
      const overlapsYes =
        nx < yesRect.right + 40 &&
        nx + bw > yesRect.left - 40 &&
        ny < yesRect.bottom + 40 &&
        ny + bh > yesRect.top - 40;
      if (overlapsYes) continue;
      const dist = Math.hypot(nx - prevLeft, ny - prevTop);
      if (dist > bestScore) {
        bestScore = dist;
        bestX = nx;
        bestY = ny;
        if (dist > Math.min(window.innerWidth, window.innerHeight) * 0.42) break;
      }
    }

    noBtn.style.left = `${Math.round(bestX)}px`;
    noBtn.style.top = `${Math.round(bestY)}px`;
  }

  noBtn.addEventListener("click", () => {
    noAttempts++;
    playPopSound();

    // Grow Yes button slightly bigger each time!
    const yesScale = 1 + noAttempts * 0.08;
    yesBtn.style.transform = `scale(${yesScale.toFixed(2)})`;

    const msgIdx = Math.min(noAttempts - 1, CFG.noMessages.length - 1);
    noFeedback.textContent = CFG.noMessages[msgIdx];

    if (noAttempts >= CFG.noMaxAttempts) {
      // 5th press: pop into sparkles and disappear forever, leaving ONLY Yes!
      const r = noBtn.getBoundingClientRect();
      spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 20, ["✦", "♥", "·"]);
      noBtn.classList.add("is-gone");
      setTimeout(() => {
        noBtn.style.display = "none";
        noFeedback.textContent = withName(CFG.noGoneMessage);
        yesBtn.style.transform = "scale(1.18)";
      }, 300);
      return;
    }

    // Move "No" far across the whole screen so you have to chase it!
    const shrink = Math.max(0.76, 1 - noAttempts * 0.05);
    const tilt = (Math.random() - 0.5) * 16;
    noBtn.style.transform = `scale(${shrink.toFixed(2)}) rotate(${tilt.toFixed(1)}deg)`;
    moveNoButtonRandomly();
  });

  function resetProposalButtons() {
    noAttempts = 0;
    if (noBtn.parentElement !== proposalActions) {
      proposalActions.appendChild(noBtn);
    }
    noBtn.classList.remove("is-escaping", "is-gone");
    noBtn.style.display = "";
    noBtn.style.left = "";
    noBtn.style.top = "";
    noBtn.style.transform = "";
    yesBtn.style.transform = "";
    noFeedback.textContent = "";
    renderGifts();
  }

  /* ---------------- STAGE 4: YES -> Celebration Finale ---------------- */
  function celebrateHearts() {
    showerHearts(80);
    setTimeout(() => showerHearts(45), 650);
  }

  yesBtn.addEventListener("click", () => {
    playHeartBlastSound();
    // Hide any floating No button cleanly
    noBtn.style.display = "none";
    goToStage("finale");
    celebrateHearts();
  });

  document.getElementById("more-confetti-btn").addEventListener("click", () => {
    playPopSound();
    celebrateHearts();
  });

  document.getElementById("print-btn").addEventListener("click", () => window.print());

  document.getElementById("replay-btn").addEventListener("click", () => {
    resetBow();
    resetProposalButtons();
    nameInput.value = userName;
    goToStage("name");
  });

  /* ---------------- Boot ---------------- */
  hydrateCopy();
  renderGifts();
  renderBowState(0);
  startPetals();
})();
