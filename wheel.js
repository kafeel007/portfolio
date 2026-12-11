/* =========================================================
   SPIN THE STACK — interaction, sound and history
   Vanilla JavaScript. No dependencies.
   ========================================================= */

(() => {
  "use strict";

  /* ---------- Data ---------- */
  const sourceSkills = Array.isArray(window.SKILLS) ? window.SKILLS : [];

  const PALETTE = {
    c: "#8fb4ff",
    python: "#ffd95c",
    java: "#ff9e6d",
    html: "#ff7e8b",
    css: "#63b3ff",
    javascript: "#f7df1e",
    git: "#77e7c5",
    github: "#c6aaff",
  };

  const FALLBACK_COLORS = [
    "#8fb4ff",
    "#ffd95c",
    "#ff9e6d",
    "#ff7e8b",
    "#63b3ff",
    "#f7df1e",
    "#77e7c5",
    "#c6aaff",
  ];

  const MAX_HISTORY = 8;
  const HISTORY_KEY = "kafeel-wheel-history-v1";
  const SOUND_KEY = "kafeel-wheel-muted-v1";

  const skills = sourceSkills.map((skill, index) => ({
    ...skill,
    color: PALETTE[skill.id] || FALLBACK_COLORS[index % FALLBACK_COLORS.length],
  }));

  const sectorAngle = skills.length ? 360 / skills.length : 45;

  /* ---------- DOM ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const els = {
    stage: $("#wheelStage"),
    rotor: $("#wheelRotor"),
    face: $("#wheelFace"),
    labels: $("#wheelLabels"),
    legend: $("#skillLegend"),
    halo: $("#wheelHalo"),
    spinButton: $("#spinButton"),
    soundToggle: $("#soundToggle"),
    soundLabel: $("#soundLabel"),
    latestPanel: $("#latestPanel"),
    latestEmpty: $("#latestEmpty"),
    latestContent: $("#latestContent"),
    latestIcon: $("#latestIcon"),
    latestCategory: $("#latestCategory"),
    latestName: $("#latestName"),
    latestDesc: $("#latestDesc"),
    latestTime: $("#latestTime"),
    historyList: $("#historyList"),
    historyCount: $("#historyCount"),
    historyEmpty: $("#historyEmpty"),
    clearHistory: $("#clearHistory"),
    dialog: $("#resultDialog"),
    resultIcon: $("#resultIcon"),
    resultCategory: $("#resultCategory"),
    resultName: $("#resultName"),
    resultDesc: $("#resultDesc"),
    resultNote: $("#resultNote"),
    dialogClose: $("#dialogClose"),
    closeResult: $("#closeResult"),
    spinAgain: $("#spinAgain"),
    announcer: $("#resultAnnouncer"),
  };

  if (!els.stage || !els.rotor || !els.face || !els.labels || !skills.length) {
    return;
  }

  /* ---------- Tiny helpers ---------- */
  const normalize = (degrees) => ((degrees % 360) + 360) % 360;

  const randomInt = (max) => {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const values = new Uint32Array(1);
      const limit = Math.floor(0xffffffff / max) * max;
      let value = 0;
      do {
        window.crypto.getRandomValues(values);
        value = values[0];
      } while (value >= limit);
      return value % max;
    }
    return Math.floor(Math.random() * max);
  };

  const randomBetween = (min, max) => {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      return min + (values[0] / 0xffffffff) * (max - min);
    }
    return min + Math.random() * (max - min);
  };

  const readStorage = (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const writeStorage = (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* Remembering the result is a bonus, not a requirement. */
    }
  };

  const hexToRgba = (hex, alpha) => {
    const clean = hex.replace("#", "");
    const value = parseInt(clean.length === 3
      ? clean.split("").map((character) => character + character).join("")
      : clean, 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  };

  const create = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const timeFormat = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  const shortDateFormat = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  });

  const weekdayFormat = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formatHistoryTime = (timestamp) => {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "—";

    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    if (sameDay) return timeFormat.format(date);

    const dayDifference = Math.floor(
      (new Date(now.getFullYear(), now.getMonth(), now.getDate()) -
        new Date(date.getFullYear(), date.getMonth(), date.getDate())) /
        86400000
    );

    if (dayDifference >= 0 && dayDifference < 7) {
      return weekdayFormat.format(date);
    }

    return shortDateFormat.format(date);
  };

  const replayAnimation = (element) => {
    element.style.animation = "none";
    void element.offsetWidth;
    element.style.animation = "";
  };

  /* ---------- State ---------- */
  const state = {
    angle: 0,
    spinning: false,
    selectedIndex: null,
    history: [],
    muted: readStorage(SOUND_KEY) === "1",
    rafId: null,
    animation: null,
  };

  const skillById = (id) => skills.find((skill) => skill.id === id);

  const loadHistory = () => {
    const raw = readStorage(HISTORY_KEY);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter(
          (entry) =>
            entry &&
            typeof entry.id === "string" &&
            typeof entry.at === "number" &&
            Number.isFinite(entry.at) &&
            !Number.isNaN(new Date(entry.at).getTime()) &&
            Boolean(skillById(entry.id))
        )
        .slice(0, MAX_HISTORY)
        .map((entry) => ({ id: entry.id, at: entry.at }));
    } catch {
      return [];
    }
  };

  const saveHistory = () => {
    writeStorage(HISTORY_KEY, JSON.stringify(state.history));
  };

  state.history = loadHistory();

  if (state.history.length && readStorage(HISTORY_KEY) !== JSON.stringify(state.history)) {
    saveHistory();
  }

  /* ---------- Sound ---------- */
  class WheelAudio {
    constructor() {
      this.context = null;
      this.master = null;
      this.noiseBuffer = null;
      this.whoosh = null;
      this.enabled = true;
    }

    ensure() {
      if (!this.enabled) return false;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;

      if (!this.context) {
        try {
          this.context = new AudioContextClass();
          this.master = this.context.createGain();
          this.master.gain.value = 0.72;
          this.master.connect(this.context.destination);
        } catch {
          this.context = null;
          return false;
        }
      }

      if (this.context.state === "suspended") {
        this.context.resume().catch(() => {});
      }

      return true;
    }

    setEnabled(enabled) {
      this.enabled = enabled;
      if (!enabled) this.stopWhoosh();
    }

    getNoiseBuffer() {
      if (this.noiseBuffer) return this.noiseBuffer;

      const length = Math.max(1, Math.floor(this.context.sampleRate * 2));
      const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = buffer.getChannelData(0);

      for (let index = 0; index < length; index += 1) {
        data[index] = Math.random() * 2 - 1;
      }

      this.noiseBuffer = buffer;
      return buffer;
    }

    startWhoosh() {
      if (!this.ensure() || this.whoosh) return;

      try {
        const now = this.context.currentTime;
        const source = this.context.createBufferSource();
        const filter = this.context.createBiquadFilter();
        const gain = this.context.createGain();

        source.buffer = this.getNoiseBuffer();
        source.loop = true;
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(360, now);
        filter.Q.setValueAtTime(0.7, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.024, now + 0.16);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        source.start(now);

        this.whoosh = { source, filter, gain };
      } catch {
        this.whoosh = null;
      }
    }

    updateWhoosh(speed) {
      if (!this.whoosh || !this.context) return;

      try {
        const now = this.context.currentTime;
        const intensity = Math.min(Math.max(speed / 900, 0), 1);
        this.whoosh.filter.frequency.setTargetAtTime(260 + intensity * 980, now, 0.08);
        this.whoosh.gain.gain.setTargetAtTime(0.006 + intensity * 0.032, now, 0.08);
      } catch {
        /* Sound should never interrupt a spin. */
      }
    }

    stopWhoosh() {
      if (!this.whoosh || !this.context) {
        this.whoosh = null;
        return;
      }

      const { source, gain } = this.whoosh;
      this.whoosh = null;

      try {
        const now = this.context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        source.stop(now + 0.2);
      } catch {
        try {
          source.stop();
        } catch {
          /* Already stopped. */
        }
      }
    }

    tick(speed) {
      if (!this.enabled || !this.context) return;

      try {
        const now = this.context.currentTime;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        const frequency = 820 + Math.min(speed, 1100) * 0.38;

        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

        oscillator.connect(gain);
        gain.connect(this.master);
        oscillator.start(now);
        oscillator.stop(now + 0.06);
      } catch {
        /* A missed tick is not important. */
      }
    }

    note(frequency, delay, duration, peak) {
      try {
        const start = this.context.currentTime + delay;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        oscillator.connect(gain);
        gain.connect(this.master);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
      } catch {
        /* The chime is optional. */
      }
    }

    chime() {
      if (!this.enabled || !this.ensure()) return;
      this.note(523.25, 0, 0.34, 0.034);
      this.note(659.25, 0.09, 0.38, 0.03);
      this.note(783.99, 0.19, 0.48, 0.024);
    }
  }

  const audio = new WheelAudio();
  audio.setEnabled(!state.muted);

  /* ---------- Render wheel ---------- */
  const renderFace = () => {
    const stops = skills
      .map(
        (skill, index) =>
          `${skill.color} ${index * sectorAngle}deg ${(index + 1) * sectorAngle}deg`
      )
      .join(", ");

    els.face.style.background = `conic-gradient(from ${-sectorAngle / 2}deg, ${stops})`;
  };

  const labelElements = [];

  const renderLabels = () => {
    els.labels.replaceChildren();
    labelElements.length = 0;

    skills.forEach((skill, index) => {
      const angle = index * sectorAngle;
      const slot = create("div", "wheel-label-slot");
      slot.style.setProperty("--angle", `${angle}deg`);
      slot.style.setProperty("--angle-inv", `${-angle}deg`);

      const label = create("div", "wheel-label");
      label.dataset.skill = skill.id;

      const icon = create("span", "wheel-label__icon");
      const image = document.createElement("img");
      image.src = skill.icon;
      image.alt = "";
      image.width = 30;
      image.height = 30;
      image.loading = "eager";
      icon.append(image);

      const name = create("span", "wheel-label__name", skill.name);
      label.append(icon, name);
      slot.append(label);
      els.labels.append(slot);
      labelElements.push(label);
    });
  };

  const renderLegend = () => {
    els.legend.replaceChildren();

    skills.forEach((skill) => {
      const item = create("li", "legend__item");
      item.style.setProperty("--dot", skill.color);

      const dot = create("span", "legend__dot");
      dot.setAttribute("aria-hidden", "true");

      const image = document.createElement("img");
      image.className = "legend__icon";
      image.src = skill.icon;
      image.alt = "";
      image.width = 14;
      image.height = 14;

      const name = create("span", "", skill.name);
      item.append(dot, image, name);
      els.legend.append(item);
    });
  };

  /* ---------- Sound UI ---------- */
  const updateSoundUI = () => {
    const muted = state.muted;
    els.soundToggle.setAttribute("aria-pressed", String(!muted));
    els.soundToggle.setAttribute("aria-label", "Sound effects");
    els.soundToggle.title = muted ? "Unmute sound effects" : "Mute sound effects";
    els.soundLabel.textContent = muted ? "Sound off" : "Sound on";
    audio.setEnabled(!muted);
  };

  /* ---------- Latest result ---------- */
  const updateLatest = (skill, timestamp, animate) => {
    els.latestEmpty.hidden = true;
    els.latestContent.hidden = false;
    els.latestPanel.style.setProperty("--skill-color", skill.color);

    const image = $("img", els.latestIcon);
    if (image) {
      image.src = skill.icon;
      image.alt = "";
    }

    els.latestCategory.textContent = skill.category || "Skill";
    els.latestName.textContent = skill.name;
    els.latestDesc.textContent = skill.description || "";
    els.latestTime.textContent = animate ? "Just now" : formatHistoryTime(timestamp);

    if (animate) replayAnimation(els.latestContent);
  };

  const updateGlow = (skill) => {
    if (!els.halo) return;
    els.halo.style.background = `radial-gradient(circle, ${hexToRgba(skill.color, 0.2)}, ${hexToRgba(skill.color, 0.045)} 46%, transparent 69%)`;
  };

  /* ---------- History ---------- */
  const renderHistory = () => {
    els.historyList.replaceChildren();

    const count = state.history.length;
    els.historyCount.textContent = String(count).padStart(2, "0");
    els.historyCount.setAttribute(
      "aria-label",
      `${count} saved spin${count === 1 ? "" : "s"}`
    );
    els.clearHistory.disabled = count === 0;
    els.historyEmpty.hidden = count > 0;
    els.historyList.hidden = count === 0;

    state.history.forEach((entry, index) => {
      const skill = skillById(entry.id);
      if (!skill) return;

      const item = create("li", "history-item");
      if (index === 0) item.classList.add("is-latest");
      item.style.setProperty("--skill-color", skill.color);

      const number = create(
        "span",
        "history-item__index",
        String(index + 1).padStart(2, "0")
      );
      number.setAttribute("aria-hidden", "true");

      const icon = create("span", "history-item__icon");
      const image = document.createElement("img");
      image.src = skill.icon;
      image.alt = "";
      image.width = 20;
      image.height = 20;
      icon.append(image);

      const body = create("div", "history-item__body");
      const name = create("span", "history-item__name", skill.name);
      const meta = create("span", "history-item__meta", skill.category || "Skill");
      body.append(name, meta);

      const time = document.createElement("time");
      time.className = "history-item__time";
      time.dateTime = new Date(entry.at).toISOString();
      time.textContent = formatHistoryTime(entry.at);

      item.append(number, icon, body, time);
      els.historyList.append(item);
    });
  };

  const addHistory = (skill, timestamp) => {
    state.history = [{ id: skill.id, at: timestamp }, ...state.history].slice(
      0,
      MAX_HISTORY
    );
    saveHistory();
    renderHistory();
  };

  /* ---------- Dialog ---------- */
  const openResultDialog = (skill, timestamp) => {
    if (typeof els.dialog.showModal !== "function") return;

    els.dialog.style.setProperty("--skill-color", skill.color);
    const image = $("img", els.resultIcon);
    if (image) {
      image.src = skill.icon;
      image.alt = "";
    }

    els.resultCategory.textContent = skill.category || "Skill";
    els.resultName.textContent = skill.name;
    els.resultDesc.textContent = skill.description || "";
    els.resultNote.textContent = `Result saved to your recent spins · ${formatHistoryTime(timestamp)}`;

    document.body.classList.add("dialog-open");

    if (!els.dialog.open) {
      els.dialog.showModal();
    }

    requestAnimationFrame(() => {
      els.spinAgain.focus({ preventScroll: true });
    });
  };

  const closeResultDialog = () => {
    if (!els.dialog.open) return;
    els.dialog.close();
  };

  els.dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    els.spinButton.focus({ preventScroll: true });
  });

  els.dialog.addEventListener("click", (event) => {
    if (event.target === els.dialog) closeResultDialog();
  });

  els.dialogClose.addEventListener("click", closeResultDialog);
  els.closeResult.addEventListener("click", closeResultDialog);

  els.spinAgain.addEventListener("click", () => {
    closeResultDialog();
    window.setTimeout(spin, 70);
  });

  /* ---------- Spin tracking (ticks + whirr) ---------- */
  const stopTracking = () => {
    if (state.rafId !== null) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    audio.stopWhoosh();
  };

  const startTracking = () => {
    let previousAngle = null;
    let previousTick = null;
    let lastTickAt = 0;
    let lastFrameAt = performance.now();

    const frame = (now) => {
      if (!state.spinning) return;

      let angle = 0;
      try {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(els.rotor).transform);
        angle = normalize((Math.atan2(matrix.b, matrix.a) * 180) / Math.PI);
      } catch {
        /* If the matrix cannot be read, keep spinning silently. */
      }

      if (previousAngle !== null) {
        let change = angle - previousAngle;
        if (change < -180) change += 360;
        if (change > 180) change -= 360;

        const elapsed = Math.max(now - lastFrameAt, 1);
        const speed = (Math.abs(change) / elapsed) * 1000;
        audio.updateWhoosh(speed);

        const tickKey = Math.floor((angle + sectorAngle / 2) / sectorAngle);
        if (
          previousTick !== null &&
          tickKey !== previousTick &&
          now - lastTickAt > 26
        ) {
          audio.tick(speed);
          lastTickAt = now;
        }
        previousTick = tickKey;
      } else {
        previousTick = Math.floor((angle + sectorAngle / 2) / sectorAngle);
      }

      previousAngle = angle;
      lastFrameAt = now;
      state.rafId = window.requestAnimationFrame(frame);
    };

    state.rafId = window.requestAnimationFrame(frame);
  };

  /* ---------- Spin ---------- */
  const finishSpin = (index) => {
    state.spinning = false;
    state.selectedIndex = index;
    stopTracking();

    els.stage.classList.remove("is-spinning");
    els.rotor.classList.remove("is-animating");
    els.spinButton.setAttribute("aria-busy", "false");
    els.spinButton.setAttribute("aria-disabled", "false");
    els.spinButton.setAttribute("aria-label", "Spin the skill wheel");

    const skill = skills[index];
    const timestamp = Date.now();

    els.rotor.dataset.lastIndex = String(index);
    els.rotor.dataset.lastSkill = skill.id;

    labelElements.forEach((label) => label.classList.remove("is-selected"));
    labelElements[index]?.classList.add("is-selected");

    updateGlow(skill);
    updateLatest(skill, timestamp, true);
    addHistory(skill, timestamp);

    audio.chime();

    els.announcer.textContent = `The wheel selected ${skill.name}. ${skill.description || ""}`;
    openResultDialog(skill, timestamp);
  };

  const spin = () => {
    if (state.spinning || els.dialog.open || !skills.length) return;

    state.spinning = true;
    els.stage.classList.add("is-spinning");
    els.rotor.classList.add("is-animating");
    els.spinButton.setAttribute("aria-busy", "true");
    els.spinButton.setAttribute("aria-disabled", "true");
    els.spinButton.setAttribute("aria-label", "Spinning the skill wheel");
    labelElements.forEach((label) => label.classList.remove("is-selected"));

    audio.startWhoosh();

    const index = randomInt(skills.length);
    const jitter = randomBetween(-sectorAngle * 0.34, sectorAngle * 0.34);
    const desiredAngle = normalize(-index * sectorAngle + jitter);
    const currentAngle = normalize(state.angle);
    let delta = normalize(desiredAngle - currentAngle);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const turns = reduceMotion ? 1 : 6 + randomInt(3);
    const extraTurns = 360 * turns;

    if (delta < 10) delta += 360;

    const targetAngle = state.angle + delta + extraTurns;
    const duration = reduceMotion ? 1150 : 5200 + randomBetween(0, 500);
    const startAngle = state.angle;

    let animation;
    try {
      animation = els.rotor.animate(
        [
          {
            transform: `rotate(${startAngle}deg)`,
            offset: 0,
            easing: "cubic-bezier(0.4, 0, 0.8, 0.55)",
          },
          {
            transform: `rotate(${startAngle + (delta + extraTurns) * 0.2}deg)`,
            offset: 0.16,
            easing: "cubic-bezier(0.08, 0.4, 0.18, 1)",
          },
          {
            transform: `rotate(${targetAngle}deg)`,
            offset: 1,
          },
        ],
        {
          duration,
          fill: "forwards",
          easing: "linear",
        }
      );
    } catch {
      state.spinning = false;
      els.stage.classList.remove("is-spinning");
      els.rotor.classList.remove("is-animating");
      els.spinButton.setAttribute("aria-busy", "false");
      els.spinButton.setAttribute("aria-disabled", "false");
      els.spinButton.setAttribute("aria-label", "Spin the skill wheel");
      stopTracking();
      return;
    }

    state.animation = animation;
    startTracking();

    animation.addEventListener(
      "finish",
      () => {
        const finalAngle = normalize(targetAngle);
        els.rotor.style.transform = `rotate(${finalAngle}deg)`;
        state.angle = finalAngle;

        try {
          animation.cancel();
        } catch {
          /* Already finished. */
        }

        state.animation = null;
        finishSpin(index);
      },
      { once: true }
    );
  };

  els.spinButton.addEventListener("click", spin);

  /* ---------- Mute ---------- */
  els.soundToggle.addEventListener("click", () => {
    state.muted = !state.muted;
    writeStorage(SOUND_KEY, state.muted ? "1" : "0");
    updateSoundUI();

    if (!state.muted) {
      audio.ensure();
      audio.tick(160);
    }
  });

  /* ---------- Clear history ---------- */
  els.clearHistory.addEventListener("click", () => {
    state.history = [];
    saveHistory();
    renderHistory();
    els.announcer.textContent = "Spin history cleared.";
    els.spinButton.focus({ preventScroll: true });
  });

  /* ---------- Init ---------- */
  renderFace();
  renderLabels();
  renderLegend();
  renderHistory();
  updateSoundUI();

  els.rotor.style.transform = "rotate(0deg)";

  if (state.history.length) {
    const latest = state.history[0];
    const skill = skillById(latest.id);

    if (skill) {
      updateLatest(skill, latest.at, false);
      updateGlow(skill);
    }
  }
})();
