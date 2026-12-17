const STORAGE_KEY = "liv3pad_config_v6";

const HORI_CURVE_POSITIONS = [
  { x: 18, y: 18 },
  { x: 96, y: 8 },
  { x: 174, y: 18 },
  { x: 252, y: 28 },
  { x: 26, y: 92 },
  { x: 104, y: 82 },
  { x: 182, y: 92 },
  { x: 260, y: 102 }
];

const BALL_SWATCH_COLORS = [
  "#ff1e7a",
  "#ff1e1e",
  "#0088ff",
  "#00c853",
  "#ffd000",
  "#1c2029",
  "#f4f7fc",
  "#9333ea",
  "#ff8c00",
  "#cbd5e1"
];

const DEFAULT_CONFIG = {
  buttonCount: 8,
  layoutMode: "layout-hori",
  btnEffect: "ring",
  textGlow: "on",
  ballFinish: "finish-gloss",
  ballColor: "#0088ff",
  ballSize: 54,
  logoSrc: "logo.png",
  logoSize: 44,
  stickerSrc: "",
  stickerVisible: false,
  stickerSize: 76,
  stickerPos: { x: 205, y: 8 },
  ringMode: "mode-spin",
  ringColor: "#00a2ff",
  ringSpeed: 0.8,
  showCoin: true,
  showSys: true,
  showStart: true,
  auxMap: { coin: 8, sys: 16, start: 9 },
  auxLabels: { coin: "COIN", sys: "PS / X", start: "START" },
  customPositions: structuredClone(HORI_CURVE_POSITIONS),
  buttons: [
    { label: "A", color: "#ff3355", gpIndex: 2 },
    { label: "B", color: "#ffbb00", gpIndex: 1 },
    { label: "C", color: "#00e676", gpIndex: 3 },
    { label: "D", color: "#00a2ff", gpIndex: 0 },
    { label: "E", color: "#a855f7", gpIndex: 4 },
    { label: "F", color: "#00e5ff", gpIndex: 5 },
    { label: "G", color: "#ff7700", gpIndex: 6 },
    { label: "H", color: "#f43f5e", gpIndex: 7 }
  ]
};

const $ = (id) => document.getElementById(id);
const on = (id, event, handler) => {
  const el = $(id);
  if (el) el.addEventListener(event, handler);
};

let config = loadConfig();
let listeningTarget = null;
let draggedBtnIdx = null;
let dragOffset = { x: 0, y: 0 };
let draggingSticker = false;
let stickerOffset = { x: 0, y: 0 };
let connectedPads = [];

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...parsed,
      auxMap: { ...DEFAULT_CONFIG.auxMap, ...(parsed.auxMap || {}) },
      auxLabels: { ...DEFAULT_CONFIG.auxLabels, ...(parsed.auxLabels || {}) },
      stickerPos: { ...DEFAULT_CONFIG.stickerPos, ...(parsed.stickerPos || {}) },
      customPositions: Array.isArray(parsed.customPositions) && parsed.customPositions.length === 8
        ? parsed.customPositions
        : structuredClone(HORI_CURVE_POSITIONS),
      buttons: Array.isArray(parsed.buttons) && parsed.buttons.length === 8
        ? parsed.buttons
        : structuredClone(DEFAULT_CONFIG.buttons)
    };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

function saveConfig() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Si una imagen pesa demasiado para localStorage, sigue funcionando en sesión
  }
}

function renderSwatches() {
  const swatchRow = $("ball-swatches");
  if (!swatchRow) return;
  swatchRow.innerHTML = "";
  BALL_SWATCH_COLORS.forEach((hex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "swatch-dot";
    dot.style.background = hex;
    dot.title = hex;
    dot.addEventListener("click", () => {
      config.ballColor = hex;
      saveConfig();
      applyAllSettings();
    });
    swatchRow.appendChild(dot);
  });
}

function applyAllSettings() {
  document.documentElement.style.setProperty("--ring-color", config.ringColor);
  document.documentElement.style.setProperty("--ring-speed", `${config.ringSpeed}s`);
  document.documentElement.style.setProperty("--ball-color", config.ballColor);
  document.documentElement.style.setProperty("--ball-size", `${config.ballSize}px`);
  document.documentElement.style.setProperty("--logo-size", `${config.logoSize}px`);
  document.documentElement.style.setProperty("--sticker-size", `${config.stickerSize}px`);

  document.body.classList.toggle("text-glow-on", config.textGlow === "on");

  const logoImg = $("brand-logo-img");
  if (logoImg && config.logoSrc) {
    logoImg.src = config.logoSrc;
  }

  const stickerEl = $("sticker-el");
  if (stickerEl) {
    if (config.stickerSrc) {
      stickerEl.src = config.stickerSrc;
    }
    const showSticker = Boolean(config.stickerVisible && config.stickerSrc);
    stickerEl.classList.toggle("hidden", !showSticker);
    stickerEl.style.left = `${config.stickerPos.x}px`;
    stickerEl.style.top = `${config.stickerPos.y}px`;
  }

  const neonRing = $("neon-ring");
  if (neonRing) {
    neonRing.classList.remove("mode-spin", "mode-spin-single", "mode-pulse", "mode-solid", "mode-off");
    neonRing.classList.add(config.ringMode);
  }

  const leverBall = $("lever-ball");
  if (leverBall) {
    leverBall.classList.remove("finish-gloss", "finish-matte");
    leverBall.classList.add(config.ballFinish);
    leverBall.style.width = `${config.ballSize}px`;
    leverBall.style.height = `${config.ballSize}px`;
    leverBall.style.setProperty("--ball-color", config.ballColor);
  }

  const coinEl = $("aux-coin");
  const sysEl = $("aux-sys");
  const startEl = $("aux-start");

  if (coinEl) {
    coinEl.classList.toggle("hidden-aux", !config.showCoin);
    const lbl = coinEl.querySelector(".aux-label");
    if (lbl) lbl.textContent = config.auxLabels.coin || "COIN";
  }
  if (sysEl) {
    sysEl.classList.toggle("hidden-aux", !config.showSys);
    const lbl = sysEl.querySelector(".aux-label");
    if (lbl) lbl.textContent = config.auxLabels.sys || "PS / X";
  }
  if (startEl) {
    startEl.classList.toggle("hidden-aux", !config.showStart);
    const lbl = startEl.querySelector(".aux-label");
    if (lbl) lbl.textContent = config.auxLabels.start || "START";
  }

  renderButtons();
  syncControlsToUI();
}

function setupStickerDrag() {
  const stickerEl = $("sticker-el");
  const deckEl = $("stick-deck");
  if (!stickerEl || !deckEl) return;

  stickerEl.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    draggingSticker = true;
    const rect = stickerEl.getBoundingClientRect();
    stickerOffset.x = e.clientX - rect.left;
    stickerOffset.y = e.clientY - rect.top;
    stickerEl.setPointerCapture(e.pointerId);
  });

  stickerEl.addEventListener("pointermove", (e) => {
    if (!draggingSticker) return;
    const deckRect = deckEl.getBoundingClientRect();
    const sRect = stickerEl.getBoundingClientRect();
    let newX = e.clientX - deckRect.left - stickerOffset.x;
    let newY = e.clientY - deckRect.top - stickerOffset.y;

    newX = Math.max(4, Math.min(deckRect.width - sRect.width - 4, newX));
    newY = Math.max(4, Math.min(deckRect.height - sRect.height - 4, newY));

    config.stickerPos = { x: Math.round(newX), y: Math.round(newY) };
    stickerEl.style.left = `${config.stickerPos.x}px`;
    stickerEl.style.top = `${config.stickerPos.y}px`;
  });

  stickerEl.addEventListener("pointerup", () => {
    if (draggingSticker) {
      draggingSticker = false;
      saveConfig();
    }
  });
}

function renderButtons() {
  const buttonsStage = $("buttons-stage");
  if (!buttonsStage) return;

  buttonsStage.innerHTML = "";
  buttonsStage.className = `buttons-stage ${config.layoutMode}`;

  const count = Number(config.buttonCount) || 8;
  for (let i = 0; i < count; i++) {
    const item = config.buttons[i];
    const btn = document.createElement("div");
    btn.className = `arcade-btn btn-effect-${config.btnEffect}`;
    btn.dataset.idx = String(i);
    btn.style.setProperty("--btn-color", item.color);

    const span = document.createElement("span");
    span.className = "btn-label";
    span.textContent = item.label || String(i + 1);
    btn.appendChild(span);

    if (config.layoutMode === "layout-hori") {
      const pos = HORI_CURVE_POSITIONS[i] || { x: i * 50, y: 20 };
      btn.style.position = "absolute";
      btn.style.left = `${pos.x}px`;
      btn.style.top = `${pos.y}px`;
    } else if (config.layoutMode === "layout-custom") {
      const pos = config.customPositions[i] || { x: i * 48, y: 20 };
      btn.style.position = "absolute";
      btn.style.left = `${pos.x}px`;
      btn.style.top = `${pos.y}px`;
      enableDrag(btn, i);
    }

    buttonsStage.appendChild(btn);
  }
}

function enableDrag(btnEl, idx) {
  btnEl.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    draggedBtnIdx = idx;
    const rect = btnEl.getBoundingClientRect();
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;
    btnEl.setPointerCapture(e.pointerId);
  });

  btnEl.addEventListener("pointermove", (e) => {
    if (draggedBtnIdx !== idx) return;
    const buttonsStage = $("buttons-stage");
    if (!buttonsStage) return;
    const stageRect = buttonsStage.getBoundingClientRect();
    let newX = e.clientX - stageRect.left - dragOffset.x;
    let newY = e.clientY - stageRect.top - dragOffset.y;

    newX = Math.max(0, Math.min(stageRect.width - 66, newX));
    newY = Math.max(0, Math.min(stageRect.height - 66, newY));

    config.customPositions[idx] = { x: Math.round(newX), y: Math.round(newY) };
    btnEl.style.left = `${config.customPositions[idx].x}px`;
    btnEl.style.top = `${config.customPositions[idx].y}px`;
  });

  btnEl.addEventListener("pointerup", () => {
    if (draggedBtnIdx === idx) {
      draggedBtnIdx = null;
      saveConfig();
    }
  });
}

function renderEditorList() {
  const editorList = $("button-editor-list");
  if (!editorList) return;
  editorList.innerHTML = "";

  config.buttons.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "editor-item";

    const slot = document.createElement("span");
    slot.textContent = `#${idx + 1}`;
    slot.style.color = "#8fa0bd";

    const labelInput = document.createElement("input");
    labelInput.type = "text";
    labelInput.maxLength = 4;
    labelInput.value = item.label;
    labelInput.addEventListener("input", (e) => {
      config.buttons[idx].label = e.target.value;
      saveConfig();
      renderButtons();
    });

    const colorInput = document.createElement("input");
    colorInput.type = "color";
    colorInput.value = item.color;
    colorInput.addEventListener("input", (e) => {
      config.buttons[idx].color = e.target.value;
      saveConfig();
      renderButtons();
    });

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "btn-map";
    mapBtn.textContent = `B${item.gpIndex}`;
    mapBtn.addEventListener("click", () => {
      listeningTarget = { type: "main", index: idx };
      highlightMapBtn(mapBtn);
    });

    row.append(slot, labelInput, colorInput, mapBtn);
    editorList.appendChild(row);
  });

  ["coin", "sys", "start"].forEach((key) => {
    const row = document.createElement("div");
    row.className = "editor-item";

    const slot = document.createElement("span");
    slot.textContent = key.toUpperCase();
    slot.style.color = "#7cc4ff";

    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.maxLength = 8;
    textInput.value = config.auxLabels[key];
    textInput.addEventListener("input", (e) => {
      config.auxLabels[key] = e.target.value;
      saveConfig();
      applyAllSettings();
    });

    const spacer = document.createElement("span");

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "btn-map";
    mapBtn.textContent = `B${config.auxMap[key]}`;
    mapBtn.addEventListener("click", () => {
      listeningTarget = { type: "aux", index: key };
      highlightMapBtn(mapBtn);
    });

    row.append(slot, textInput, spacer, mapBtn);
    editorList.appendChild(row);
  });
}

function highlightMapBtn(btn) {
  document.querySelectorAll(".btn-map.listening").forEach((el) => el.classList.remove("listening"));
  btn.classList.add("listening");
  btn.textContent = "...";
}

function syncControlsToUI() {
  const setVal = (id, v) => { const el = $(id); if (el) el.value = v; };
  const setTxt = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  const setChk = (id, v) => { const el = $(id); if (el) el.checked = Boolean(v); };

  setVal("logo-size-input", String(config.logoSize));
  setTxt("logo-size-val", String(config.logoSize));
  setVal("sticker-size-input", String(config.stickerSize));
  setTxt("sticker-size-val", String(config.stickerSize));
  setVal("ball-finish-select", config.ballFinish);
  setVal("ball-color-input", config.ballColor);
  setVal("ball-size-input", String(config.ballSize));
  setTxt("ball-size-val", String(config.ballSize));
  setVal("ring-mode-select", config.ringMode);
  setVal("ring-color-input", config.ringColor);
  setVal("ring-speed-input", String(config.ringSpeed));
  setTxt("speed-val", String(config.ringSpeed));
  setVal("btn-count-select", String(config.buttonCount));
  setVal("layout-mode-select", config.layoutMode);
  setVal("btn-effect-select", config.btnEffect);
  setVal("text-glow-select", config.textGlow);
  setChk("show-coin", config.showCoin);
  setChk("show-sys", config.showSys);
  setChk("show-start", config.showStart);
}

function hatValueToXY(val) {
  if (typeof val !== "number" || Number.isNaN(val) || val > 1.2) {
    return { x: 0, y: 0 };
  }
  const steps = [
    { x: 0, y: -1 },
    { x: 1, y: -1 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
    { x: -1, y: 1 },
    { x: -1, y: 0 },
    { x: -1, y: -1 }
  ];
  const mapped = Math.round(((val + 1) / 2) * 7);
  return steps[Math.max(0, Math.min(7, mapped))] || { x: 0, y: 0 };
}

function readStickAxes(gp) {
  let x = 0;
  let y = 0;

  if (!gp) return { x, y };

  const ax0 = gp.axes[0] || 0;
  const ax1 = gp.axes[1] || 0;
  if (Math.abs(ax0) > 0.14 || Math.abs(ax1) > 0.14) {
    x = ax0;
    y = ax1;
  }

  if (Math.abs(x) < 0.14 && Math.abs(y) < 0.14 && gp.axes.length > 9) {
    const hat = hatValueToXY(gp.axes[9]);
    if (hat.x !== 0 || hat.y !== 0) {
      x = hat.x;
      y = hat.y;
    }
  }

  if (Math.abs(x) < 0.14 && Math.abs(y) < 0.14 && gp.buttons.length >= 16) {
    const up = gp.buttons[12]?.pressed ? -1 : 0;
    const down = gp.buttons[13]?.pressed ? 1 : 0;
    const left = gp.buttons[14]?.pressed ? -1 : 0;
    const right = gp.buttons[15]?.pressed ? 1 : 0;
    x = left + right;
    y = up + down;
  }

  const deadzone = 0.12;
  x = Math.abs(x) < deadzone ? 0 : Math.max(-1, Math.min(1, x));
  y = Math.abs(y) < deadzone ? 0 : Math.max(-1, Math.min(1, y));

  return { x, y };
}

function getActiveGamepad() {
  const rawPads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
  const merged = rawPads.length > 0 ? rawPads : connectedPads;
  if (merged.length === 0) return null;
  return merged.find((p) => p.buttons && p.buttons.some((b) => b && b.pressed)) || merged[0];
}

function pollGamepad() {
  const gpStatus = $("gp-status");
  const axisDebug = $("axis-debug");
  const leverBall = $("lever-ball");
  const leverShaft = $("lever-shaft");
  const buttonsStage = $("buttons-stage");

  const gp = getActiveGamepad();

  if (!gp) {
    if (gpStatus) gpStatus.textContent = "Pulsa un botón en tu control";
    if (axisDebug) axisDebug.textContent = "X: 0.00 | Y: 0.00";
    requestAnimationFrame(pollGamepad);
    return;
  }

  if (gpStatus) gpStatus.textContent = (gp.id || "Control conectado").slice(0, 32);

  if (listeningTarget && gp.buttons) {
    const pressedIndex = gp.buttons.findIndex((b) => b && b.pressed);
    if (pressedIndex !== -1) {
      if (listeningTarget.type === "main") {
        config.buttons[listeningTarget.index].gpIndex = pressedIndex;
      } else {
        config.auxMap[listeningTarget.index] = pressedIndex;
      }
      listeningTarget = null;
      saveConfig();
      renderEditorList();
    }
  }

  const { x, y } = readStickAxes(gp);
  if (axisDebug) axisDebug.textContent = `X: ${x.toFixed(2)} | Y: ${y.toFixed(2)}`;

  if (leverBall) leverBall.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
  if (leverShaft) leverShaft.style.transform = `translate(${x * 10}px, ${y * 10}px)`;

  if (buttonsStage && gp.buttons) {
    buttonsStage.querySelectorAll(".arcade-btn").forEach((el) => {
      const idx = Number(el.dataset.idx);
      const gpBtnIdx = config.buttons[idx]?.gpIndex;
      el.classList.toggle("active", Boolean(gp.buttons[gpBtnIdx]?.pressed));
    });
  }

  if (gp.buttons) {
    ["coin", "sys", "start"].forEach((key) => {
      const el = $(`aux-${key}`);
      if (el) {
        const gpBtnIdx = config.auxMap[key];
        el.classList.toggle("active", Boolean(gp.buttons[gpBtnIdx]?.pressed));
      }
    });
  }

  requestAnimationFrame(pollGamepad);
}

window.addEventListener("gamepadconnected", (e) => {
  if (e.gamepad) {
    connectedPads = [e.gamepad];
  }
});

window.addEventListener("gamepaddisconnected", () => {
  connectedPads = [];
});

// Subida de imágenes (Logo y Pegatina)
on("logo-file-input", "change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    config.logoSrc = String(reader.result || "");
    saveConfig();
    applyAllSettings();
  };
  reader.readAsDataURL(file);
});

on("logo-size-input", "input", (e) => {
  config.logoSize = Number(e.target.value);
  const v = $("logo-size-val");
  if (v) v.textContent = String(config.logoSize);
  saveConfig();
  applyAllSettings();
});

on("sticker-file-input", "change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    config.stickerSrc = String(reader.result || "");
    config.stickerVisible = true;
    saveConfig();
    applyAllSettings();
  };
  reader.readAsDataURL(file);
});

on("sticker-size-input", "input", (e) => {
  config.stickerSize = Number(e.target.value);
  const v = $("sticker-size-val");
  if (v) v.textContent = String(config.stickerSize);
  saveConfig();
  applyAllSettings();
});

on("toggle-sticker-btn", "click", () => {
  if (!config.stickerSrc) return;
  config.stickerVisible = !config.stickerVisible;
  saveConfig();
  applyAllSettings();
});

on("clear-sticker-btn", "click", () => {
  config.stickerSrc = "";
  config.stickerVisible = false;
  saveConfig();
  applyAllSettings();
});

// Eventos del panel
on("toggle-panel-btn", "click", () => {
  renderEditorList();
  const panel = $("config-panel");
  if (panel) panel.classList.toggle("hidden");
});

on("close-panel-btn", "click", () => {
  listeningTarget = null;
  const panel = $("config-panel");
  if (panel) panel.classList.add("hidden");
});

on("ball-finish-select", "change", (e) => {
  config.ballFinish = e.target.value;
  saveConfig();
  applyAllSettings();
});

on("ball-color-input", "input", (e) => {
  config.ballColor = e.target.value;
  saveConfig();
  applyAllSettings();
});

on("ball-size-input", "input", (e) => {
  config.ballSize = Number(e.target.value);
  const v = $("ball-size-val");
  if (v) v.textContent = String(config.ballSize);
  saveConfig();
  applyAllSettings();
});

on("ring-mode-select", "change", (e) => {
  config.ringMode = e.target.value;
  saveConfig();
  applyAllSettings();
});

on("ring-color-input", "input", (e) => {
  config.ringColor = e.target.value;
  saveConfig();
  applyAllSettings();
});

on("ring-speed-input", "input", (e) => {
  config.ringSpeed = Number(e.target.value);
  const v = $("speed-val");
  if (v) v.textContent = String(config.ringSpeed);
  saveConfig();
  applyAllSettings();
});

on("btn-count-select", "change", (e) => {
  config.buttonCount = Number(e.target.value);
  saveConfig();
  renderButtons();
});

on("layout-mode-select", "change", (e) => {
  config.layoutMode = e.target.value;
  saveConfig();
  renderButtons();
});

on("btn-effect-select", "change", (e) => {
  config.btnEffect = e.target.value;
  saveConfig();
  renderButtons();
});

on("text-glow-select", "change", (e) => {
  config.textGlow = e.target.value;
  saveConfig();
  applyAllSettings();
});

["coin", "sys", "start"].forEach((key) => {
  on(`show-${key}`, "change", (e) => {
    config[`show${key[0].toUpperCase() + key.slice(1)}`] = e.target.checked;
    saveConfig();
    applyAllSettings();
  });
});

on("reset-defaults-btn", "click", () => {
  config = structuredClone(DEFAULT_CONFIG);
  saveConfig();
  applyAllSettings();
  renderEditorList();
});

on("copy-obs-url-btn", "click", async () => {
  const url = new URL(window.location.href);
  url.searchParams.set("obs", "1");
  const fb = $("copy-feedback");
  try {
    await navigator.clipboard.writeText(url.toString());
    if (fb) fb.textContent = "Link copiado para Fuente Navegador de OBS.";
  } catch {
    if (fb) fb.textContent = url.toString();
  }
});

if (new URLSearchParams(window.location.search).get("obs") === "1") {
  document.body.classList.add("obs-clean");
}

renderSwatches();
setupStickerDrag();
applyAllSettings();
requestAnimationFrame(pollGamepad);
