const STORAGE_KEY = "liv3pad_config_v25";

if (new URLSearchParams(window.location.search).get("chroma") === "1") {
  document.documentElement.style.background = "#ff00ff";
  document.body.style.background = "#ff00ff";
}

const ART_PRESET_URLS = [
  "https://raw.githubusercontent.com/Seckbeth/G4Liv3pad/main/Artes/kof96d.jpg",
  "https://raw.githubusercontent.com/Seckbeth/G4Liv3pad/main/Artes/kof98.jpg",
  "https://raw.githubusercontent.com/Seckbeth/G4Liv3pad/main/Artes/samuraishodowniv.jpg"
];

const HORI_STAGGER_POSITIONS = [
  { x: 18, y: 26 }, { x: 118, y: 6 }, { x: 194, y: 12 }, { x: 270, y: 18 },
  { x: 24, y: 112 }, { x: 126, y: 98 }, { x: 202, y: 104 }, { x: 278, y: 110 }
];

const BALL_SWATCH_COLORS = [
  "#ff1e7a","#ff1e1e","#0088ff","#00c853","#ffd000","#1c2029","#f4f7fc","#9333ea","#ff8c00","#cbd5e1"
];

const PAD_PRESETS = {
  arcade: [
    { label: "A", color: "#ff3355", gpIndex: 2 }, { label: "B", color: "#ffbb00", gpIndex: 1 },
    { label: "C", color: "#00e676", gpIndex: 3 }, { label: "D", color: "#00a2ff", gpIndex: 0 },
    { label: "E", color: "#a855f7", gpIndex: 4 }, { label: "F", color: "#00e5ff", gpIndex: 5 },
    { label: "G", color: "#ff7700", gpIndex: 6 }, { label: "H", color: "#f43f5e", gpIndex: 7 }
  ],
  sfc: [
    { label: "B", color: "#eab308", gpIndex: 0 }, { label: "A", color: "#dc2626", gpIndex: 1 },
    { label: "Y", color: "#16a34a", gpIndex: 2 }, { label: "X", color: "#2563eb", gpIndex: 3 },
    { label: "L", color: "#38bdf8", gpIndex: 4 }, { label: "R", color: "#a855f7", gpIndex: 5 },
    { label: "SEL", color: "#facc15", gpIndex: 8 }, { label: "STA", color: "#22c55e", gpIndex: 9 }
  ],
  xbox: [
    { label: "X", color: "#2563eb", gpIndex: 2 }, { label: "Y", color: "#eab308", gpIndex: 3 },
    { label: "RB", color: "#a855f7", gpIndex: 5 }, { label: "RT", color: "#ec4899", gpIndex: 7 },
    { label: "A", color: "#22c55e", gpIndex: 0 }, { label: "B", color: "#ef4444", gpIndex: 1 },
    { label: "LB", color: "#06b6d4", gpIndex: 4 }, { label: "LT", color: "#f97316", gpIndex: 6 }
  ],
  playstation: [
    { label: "□", color: "#ec4899", gpIndex: 2 }, { label: "△", color: "#22c55e", gpIndex: 3 },
    { label: "R1", color: "#a855f7", gpIndex: 5 }, { label: "R2", color: "#38bdf8", gpIndex: 7 },
    { label: "✕", color: "#60a5fa", gpIndex: 0 }, { label: "○", color: "#ef4444", gpIndex: 1 },
    { label: "L1", color: "#facc15", gpIndex: 4 }, { label: "L2", color: "#fb923c", gpIndex: 6 }
  ]
};

const HOLD_THRESHOLD_MS = 500;

const DEFAULT_CONFIG = {
  padType: "arcade",
  gamepadMode: "full",
  visualStyle: "color",
  padOpacity: 100,
  brandColorMode: "rainbow",
  brandColor: "#fbbf24",
  globalScale: 100,
  buttonCount: 8,
  btnScale: 100,
  auxScale: 100,
  leverScale: 100,
  layoutMode: "layout-hori",
  btnEffect: "wave-hold",
  holdTrail: "on",
  textGlow: "on",
  ballFinish: "finish-gloss",
  ballColor: "#0088ff",
  ballSize: 50,
  stickerSrc: "",
  stickerVisible: true,
  stickerAlpha: 85,
  ringMode: "mode-spin",
  ringColor: "#00a2ff",
  ringSpeed: 0.8,
  stickTrailStyle: "double",
  stickTrailSpeed: 0.9,
  stickTrailColor: "#22c55e",
  showCoin: true,
  showSys: true,
  showStart: true,
  auxMap: { coin: 8, sys: 16, start: 9 },
  auxLabels: { coin: "COIN", sys: "PS / X", start: "START" },
  customPositions: structuredClone(HORI_STAGGER_POSITIONS),
  buttons: structuredClone(PAD_PRESETS.arcade)
};

const $ = (id) => document.getElementById(id);
const on = (id, event, handler) => { const el = $(id); if (el) el.addEventListener(event, handler); };

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

function getCompactDiff(cfg) {
  const diff = {};
  const scalarKeys = [
    "padType","gamepadMode","visualStyle","padOpacity","brandColorMode","brandColor",
    "globalScale","buttonCount","btnScale","auxScale","leverScale","layoutMode","btnEffect",
    "holdTrail","textGlow","ballFinish","ballColor","ballSize","stickerVisible","stickerAlpha",
    "ringMode","ringColor","ringSpeed","stickTrailStyle","stickTrailSpeed","stickTrailColor",
    "showCoin","showSys","showStart"
  ];
  for (const key of scalarKeys) if (cfg[key] !== DEFAULT_CONFIG[key]) diff[key] = cfg[key];
  if (typeof cfg.stickerSrc === "string" && cfg.stickerSrc && !cfg.stickerSrc.startsWith("data:")) diff.stickerSrc = cfg.stickerSrc;
  if (JSON.stringify(cfg.auxMap) !== JSON.stringify(DEFAULT_CONFIG.auxMap)) diff.auxMap = cfg.auxMap;
  if (JSON.stringify(cfg.auxLabels) !== JSON.stringify(DEFAULT_CONFIG.auxLabels)) diff.auxLabels = cfg.auxLabels;
  if (JSON.stringify(cfg.customPositions) !== JSON.stringify(DEFAULT_CONFIG.customPositions)) diff.customPositions = cfg.customPositions;
  if (JSON.stringify(cfg.buttons) !== JSON.stringify(DEFAULT_CONFIG.buttons)) diff.buttons = cfg.buttons;
  return diff;
}

function encodeConfigParam(cfg) {
  try {
    const diff = getCompactDiff(cfg);
    if (Object.keys(diff).length === 0) return "";
    const jsonStr = JSON.stringify(diff);
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  } catch { return ""; }
}

function decodeConfigParam(token) {
  if (!token) return null;
  try {
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; }
}

function normalizeConfig(parsed) {
  return {
    ...structuredClone(DEFAULT_CONFIG),
    ...parsed,
    auxMap: { ...DEFAULT_CONFIG.auxMap, ...(parsed?.auxMap || {}) },
    auxLabels: { ...DEFAULT_CONFIG.auxLabels, ...(parsed?.auxLabels || {}) },
    customPositions: Array.isArray(parsed?.customPositions) && parsed.customPositions.length === 8
      ? parsed.customPositions : structuredClone(HORI_STAGGER_POSITIONS),
    buttons: Array.isArray(parsed?.buttons) && parsed.buttons.length === 8
      ? parsed.buttons : structuredClone(DEFAULT_CONFIG.buttons)
  };
}

function loadConfig() {
  try {
    let existingSticker = "";
    try {
      const prevRaw = localStorage.getItem(STORAGE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        if (prev?.stickerSrc) existingSticker = prev.stickerSrc;
      }
    } catch {}
    const params = new URLSearchParams(window.location.search);
    const urlCfg = decodeConfigParam(params.get("cfg"));
    if (urlCfg) {
      const normalized = normalizeConfig(urlCfg);
      if (!normalized.stickerSrc && existingSticker) normalized.stickerSrc = existingSticker;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    return normalizeConfig(JSON.parse(raw));
  } catch { return structuredClone(DEFAULT_CONFIG); }
}

function saveConfig() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); } catch {}
}

function buildObsUrl() {
  saveConfig();
  const url = new URL(window.location.href);
  url.searchParams.set("obs", "1");
  url.searchParams.set("fit", "1");
  url.searchParams.delete("cfg");
  const encoded = encodeConfigParam(config);
  if (encoded) url.searchParams.set("cfg", encoded);
  return url.toString();
}

let config = loadConfig();
let listeningTarget = null;
let draggedBtnIdx = null;
let dragOffset = { x: 0, y: 0 };
let connectedPads = [];
let lastValidPad = null;
let padActivatedByInput = false;
const pressStartTimes = new Map();

function applyObsAutoFit() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("obs") !== "1" || params.get("fit") !== "1") return;
  const scaleX = window.innerWidth / 620;
  const scaleY = window.innerHeight / 300;
  const fitScale = Math.max(0.3, Math.min(scaleX, scaleY));
  document.documentElement.style.setProperty("--global-scale", String(fitScale.toFixed(3)));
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

function syncArtworkControls() {
  const presetSelect = $("art-preset-select");
  const urlInput = $("art-url-input");
  const src = config.stickerSrc || "";
  if (presetSelect) {
    if (!src) presetSelect.value = "";
    else if (ART_PRESET_URLS.includes(src)) presetSelect.value = src;
    else presetSelect.value = "custom";
  }
  if (urlInput) urlInput.value = src.startsWith("data:") ? "" : src;
}

function applyAllSettings() {
  document.documentElement.style.setProperty("--ring-color", config.ringColor);
  document.documentElement.style.setProperty("--ring-speed", `${config.ringSpeed}s`);
  document.documentElement.style.setProperty("--ball-color", config.ballColor);
  document.documentElement.style.setProperty("--ball-size", `${config.ballSize}px`);
  document.documentElement.style.setProperty("--brand-text-color", config.brandColor || "#fbbf24");
  document.documentElement.style.setProperty("--global-scale", String((Number(config.globalScale) || 100) / 100));
  document.documentElement.style.setProperty("--btn-scale", String((Number(config.btnScale) || 100) / 100));
  document.documentElement.style.setProperty("--aux-scale", String((Number(config.auxScale) || 100) / 100));
  document.documentElement.style.setProperty("--lever-scale", String((Number(config.leverScale) || 100) / 100));
  document.documentElement.style.setProperty("--sticker-alpha", String((Number(config.stickerAlpha) || 85) / 100));
  document.documentElement.style.setProperty("--pad-opacity", String((Number(config.padOpacity ?? 100) / 100)));
  document.documentElement.style.setProperty("--stick-speed", `${config.stickTrailSpeed || 0.9}s`);
  document.documentElement.style.setProperty("--stick-trail-color", config.stickTrailColor || "#22c55e");

  const brandScript = $("brand-script");
  if (brandScript) brandScript.classList.toggle("brand-rainbow", config.brandColorMode !== "solid");

  document.body.classList.toggle("text-glow-on", config.textGlow === "on");
  document.body.classList.toggle("style-wireframe", config.visualStyle === "wireframe");
  document.body.classList.toggle("style-color", config.visualStyle !== "wireframe");
  document.body.classList.toggle("gamepad-lite", config.gamepadMode === "lite");
  document.body.classList.toggle("gamepad-full", config.gamepadMode !== "lite");
  document.body.classList.toggle("trail-style-arcade", config.stickTrailStyle === "arcade");
  document.body.classList.toggle("trail-style-double", config.stickTrailStyle !== "arcade");

  const isSfc = config.padType === "sfc";
  const isPs = config.padType === "playstation";
  const isXbox = config.padType === "xbox";
  const isControllerPad = isSfc || isPs || isXbox;

  const arcadeView = $("arcade-view");
  const gamepadView = $("gamepad-view");
  const ctrlShell = $("controller-shell");
  const sfcShell = $("sfc-shell");
  const xboxSvg = $("xbox-svg");
  const psSvg = $("ps4-svg");

  document.body.classList.toggle("mode-gamepad", isControllerPad);

  if (arcadeView) {
    arcadeView.classList.toggle("hidden", isControllerPad);
    arcadeView.style.display = isControllerPad ? "none" : "flex";
  }
  if (gamepadView) {
    gamepadView.classList.toggle("hidden", !isControllerPad);
    gamepadView.style.display = isControllerPad ? "flex" : "none";
  }
  if (ctrlShell) {
    ctrlShell.classList.toggle("hidden", isSfc);
    ctrlShell.style.display = isSfc ? "none" : "flex";
  }
  if (sfcShell) {
    sfcShell.classList.toggle("hidden", !isSfc);
    sfcShell.style.display = isSfc ? "block" : "none";
  }

  if (xboxSvg) {
    xboxSvg.style.display = isPs ? "none" : "block";
  }
  if (psSvg) {
    psSvg.style.display = isPs ? "block" : "none";
  }

  const artLayer = $("deck-artwork-layer");
  if (artLayer) {
    if (!isControllerPad && config.stickerSrc && config.stickerVisible) {
      artLayer.style.backgroundImage = `url("${config.stickerSrc}")`;
      artLayer.classList.remove("hidden-art");
    } else artLayer.classList.add("hidden-art");
  }

  const neonRing = $("neon-ring");
  if (neonRing) {
    neonRing.classList.remove("mode-spin","mode-spin-single","mode-pulse","mode-solid","mode-off");
    neonRing.classList.add(config.ringMode);
  }

  const leverBall = $("lever-ball");
  if (leverBall) {
    leverBall.classList.remove("finish-gloss","finish-matte");
    leverBall.classList.add(config.ballFinish);
    leverBall.style.width = `${config.ballSize}px`;
    leverBall.style.height = `${config.ballSize}px`;
    leverBall.style.setProperty("--ball-color", config.ballColor);
  }

  const coinEl = $("aux-coin"), sysEl = $("aux-sys"), startEl = $("aux-start");
  if (coinEl) { coinEl.classList.toggle("hidden-aux", !config.showCoin); const l=coinEl.querySelector(".aux-label"); if(l) l.textContent=config.auxLabels.coin||"COIN"; }
  if (sysEl) { sysEl.classList.toggle("hidden-aux", !config.showSys); const l=sysEl.querySelector(".aux-label"); if(l) l.textContent=config.auxLabels.sys||"PS / X"; }
  if (startEl) { startEl.classList.toggle("hidden-aux", !config.showStart); const l=startEl.querySelector(".aux-label"); if(l) l.textContent=config.auxLabels.start||"START"; }

  renderButtons();
  syncControlsToUI();
  applyObsAutoFit();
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
      const pos = HORI_STAGGER_POSITIONS[i] || { x: i * 50, y: 20 };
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
    newX = Math.max(0, Math.min(stageRect.width - 58, newX));
    newY = Math.max(0, Math.min(stageRect.height - 58, newY));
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

  setVal("global-scale-input", String(config.globalScale || 100));
  setTxt("global-scale-val", String(config.globalScale || 100));
  setVal("brand-color-mode-select", config.brandColorMode || "rainbow");
  setVal("brand-color-input", config.brandColor || "#fbbf24");
  setVal("pad-type-select", config.padType || "arcade");
  setVal("gamepad-mode-select", config.gamepadMode || "full");
  setVal("visual-style-select", config.visualStyle || "color");
  setVal("pad-opacity-input", String(config.padOpacity ?? 100));
  setTxt("pad-opacity-val", String(config.padOpacity ?? 100));
  syncArtworkControls();
  setVal("sticker-visible-select", config.stickerVisible ? "on" : "off");
  setVal("sticker-alpha-input", String(config.stickerAlpha));
  setTxt("sticker-alpha-val", String(config.stickerAlpha));
  setVal("lever-scale-input", String(config.leverScale || 100));
  setTxt("lever-scale-val", String(config.leverScale || 100));
  setVal("ball-finish-select", config.ballFinish);
  setVal("ball-color-input", config.ballColor);
  setVal("ball-size-input", String(config.ballSize));
  setTxt("ball-size-val", String(config.ballSize));
  setVal("ring-mode-select", config.ringMode);
  setVal("ring-color-input", config.ringColor);
  setVal("ring-speed-input", String(config.ringSpeed));
  setTxt("speed-val", String(config.ringSpeed));
  setVal("btn-count-select", String(config.buttonCount));
  setVal("btn-scale-input", String(config.btnScale || 100));
  setTxt("btn-scale-val", String(config.btnScale || 100));
  setVal("aux-scale-input", String(config.auxScale || 100));
  setTxt("aux-scale-val", String(config.auxScale || 100));
  setVal("layout-mode-select", config.layoutMode);
  setVal("btn-effect-select", config.btnEffect);
  setVal("hold-trail-select", config.holdTrail || "on");
  setVal("text-glow-select", config.textGlow);
  setVal("stick-trail-style-select", config.stickTrailStyle || "double");
  setVal("stick-speed-input", String(config.stickTrailSpeed || 0.9));
  setTxt("stick-speed-val", String(config.stickTrailSpeed || 0.9));
  setVal("stick-trail-color-input", config.stickTrailColor || "#22c55e");
  setChk("show-coin", config.showCoin);
  setChk("show-sys", config.showSys);
  setChk("show-start", config.showStart);
}

function hatValueToXY(val) {
  if (typeof val !== "number" || Number.isNaN(val) || val > 1.2) return { x: 0, y: 0 };
  const steps = [
    { x: 0, y: -1 }, { x: 1, y: -1 }, { x: 1, y: 0 }, { x: 1, y: 1 },
    { x: 0, y: 1 }, { x: -1, y: 1 }, { x: -1, y: 0 }, { x: -1, y: -1 }
  ];
  const mapped = Math.round(((val + 1) / 2) * 7);
  return steps[Math.max(0, Math.min(7, mapped))] || { x: 0, y: 0 };
}

function readStickAxes(gp) {
  let x = 0, y = 0;
  if (!gp) return { x, y };
  const ax0 = gp.axes[0] || 0;
  const ax1 = gp.axes[1] || 0;
  if (Math.abs(ax0) > 0.14 || Math.abs(ax1) > 0.14) { x = ax0; y = ax1; }
  if (Math.abs(x) < 0.14 && Math.abs(y) < 0.14 && gp.axes.length > 9) {
    const hat = hatValueToXY(gp.axes[9]);
    if (hat.x !== 0 || hat.y !== 0) { x = hat.x; y = hat.y; }
  }
  if (Math.abs(x) < 0.14 && Math.abs(y) < 0.14 && gp.buttons.length >= 16) {
    const up = gp.buttons[12]?.pressed ? -1 : 0;
    const down = gp.buttons[13]?.pressed ? 1 : 0;
    const left = gp.buttons[14]?.pressed ? -1 : 0;
    const right = gp.buttons[15]?.pressed ? 1 : 0;
    x = left + right; y = up + down;
  }
  const deadzone = 0.12;
  x = Math.abs(x) < deadzone ? 0 : Math.max(-1, Math.min(1, x));
  y = Math.abs(y) < deadzone ? 0 : Math.max(-1, Math.min(1, y));
  return { x, y };
}

function getAllGamepads() {
  const list = [];
  if (navigator.getGamepads) {
    for (const pad of navigator.getGamepads()) if (pad) list.push(pad);
  }
  for (const pad of connectedPads) {
    if (pad && !list.some((item) => item.index === pad.index)) list.push(pad);
  }
  return list;
}

function getActiveGamepad() {
  const pads = getAllGamepads();
  if (pads.length === 0) return lastValidPad || null;
  const activePad = pads.find((p) => {
    const anyBtn = p.buttons && p.buttons.some((b) => b && b.pressed);
    const anyAxis = p.axes && p.axes.some((a) => typeof a === "number" && Math.abs(a) > 0.25);
    return anyBtn || anyAxis;
  });
  if (activePad) {
    lastValidPad = activePad;
    padActivatedByInput = true;
    return activePad;
  }
  const fallback = pads[0] || lastValidPad;
  if (fallback) lastValidPad = fallback;
  return fallback;
}

/* === LÓGICA XBOX (sin cambios) === */
function updateXboxSvg(gp) {
  const setAct = (id, active) => { const el = $(id); if (el) el.classList.toggle("active", Boolean(active)); };

  setAct("pzi-a", gp.buttons[0]?.pressed);
  setAct("pzi-b", gp.buttons[1]?.pressed);
  setAct("pzi-x", gp.buttons[2]?.pressed);
  setAct("pzi-y", gp.buttons[3]?.pressed);

  setAct("pzi-lb", gp.buttons[4]?.pressed);
  setAct("pzi-rb", gp.buttons[5]?.pressed);

  const viewPressed = Boolean(gp.buttons[8]?.pressed);
  const menuPressed = Boolean(gp.buttons[9]?.pressed);
  setAct("pzi-view", viewPressed);
  setAct("pzi-menu", menuPressed);

  const homePressed = Boolean(gp.buttons[16]?.pressed) && !viewPressed && !menuPressed;
  setAct("pzi-home", homePressed);

  setAct("pzi-up", gp.buttons[12]?.pressed);
  setAct("pzi-down", gp.buttons[13]?.pressed);
  setAct("pzi-left", gp.buttons[14]?.pressed);
  setAct("pzi-right", gp.buttons[15]?.pressed);

  const ltVal = Math.max(0, Math.min(1, gp.buttons[6]?.value || 0));
  const rtVal = Math.max(0, Math.min(1, gp.buttons[7]?.value || 0));
  const ltFill = $("pzi-lt-fill");
  const rtFill = $("pzi-rt-fill");
  const ltOutline = $("pzi-lt-outline");
  const rtOutline = $("pzi-rt-outline");
  if (ltFill) ltFill.style.transform = `translateY(${((1 - ltVal) * 34).toFixed(1)}px)`;
  if (rtFill) rtFill.style.transform = `translateY(${((1 - rtVal) * 34).toFixed(1)}px)`;
  if (ltOutline) ltOutline.classList.toggle("active", ltVal > 0.05);
  if (rtOutline) rtOutline.classList.toggle("active", rtVal > 0.05);

  const l3 = Boolean(gp.buttons[10]?.pressed);
  const r3 = Boolean(gp.buttons[11]?.pressed);
  if ($("pzi-ls-center")) $("pzi-ls-center").classList.toggle("active", l3);
  if ($("pzi-rs-center")) $("pzi-rs-center").classList.toggle("active", r3);

  const lx = Math.abs(gp.axes[0] || 0) > 0.12 ? gp.axes[0] : 0;
  const ly = Math.abs(gp.axes[1] || 0) > 0.12 ? gp.axes[1] : 0;
  const rx = Math.abs(gp.axes[2] || 0) > 0.12 ? gp.axes[2] : 0;
  const ry = Math.abs(gp.axes[3] || 0) > 0.12 ? gp.axes[3] : 0;

  if ($("pzi-ls-ring")) $("pzi-ls-ring").classList.toggle("moving", Math.abs(lx) > 0.12 || Math.abs(ly) > 0.12);
  if ($("pzi-rs-ring")) $("pzi-rs-ring").classList.toggle("moving", Math.abs(rx) > 0.12 || Math.abs(ry) > 0.12);

  if ($("pzi-ls-cap")) $("pzi-ls-cap").setAttribute("transform", `translate(${(lx * 8).toFixed(2)} ${(ly * 8).toFixed(2)})`);
  if ($("pzi-rs-cap")) $("pzi-rs-cap").setAttribute("transform", `translate(${(rx * 8).toFixed(2)} ${(ry * 8).toFixed(2)})`);
}

/* === LÓGICA PLAYSTATION (skin local) === */
function updatePs4Svg(gp) {
  const setAct = (id, active) => { const el = $(id); if (el) el.classList.toggle("active", Boolean(active)); };
  const setPress = (id, active) => { const el = $(id); if (el) el.classList.toggle("pressed", Boolean(active)); };

  // Símbolos: 0 = ✕, 1 = ○, 2 = □, 3 = △
  setPress("ps-cross", gp.buttons[0]?.pressed);
  setPress("ps-circle", gp.buttons[1]?.pressed);
  setPress("ps-square", gp.buttons[2]?.pressed);
  setPress("ps-triangle", gp.buttons[3]?.pressed);

  setPress("ps-l1", gp.buttons[4]?.pressed);
  setPress("ps-r1", gp.buttons[5]?.pressed);

  setPress("ps-l2", (gp.buttons[6]?.value || 0) > 0.05);
  setPress("ps-r2", (gp.buttons[7]?.value || 0) > 0.05);

  setPress("ps-back", gp.buttons[8]?.pressed);
  setPress("ps-start", gp.buttons[9]?.pressed);

  setPress("ps-up", gp.buttons[12]?.pressed);
  setPress("ps-down", gp.buttons[13]?.pressed);
  setPress("ps-left", gp.buttons[14]?.pressed);
  setPress("ps-right", gp.buttons[15]?.pressed);

  // L3 / R3
  const l3 = Boolean(gp.buttons[10]?.pressed);
  const r3 = Boolean(gp.buttons[11]?.pressed);
  if ($("ps-ls")) $("ps-ls").classList.toggle("pressed", l3);
  if ($("ps-rs")) $("ps-rs").classList.toggle("pressed", r3);

  // Sticks con estela (mismo patrón que Xbox)
  const lx = Math.abs(gp.axes[0] || 0) > 0.12 ? gp.axes[0] : 0;
  const ly = Math.abs(gp.axes[1] || 0) > 0.12 ? gp.axes[1] : 0;
  const rx = Math.abs(gp.axes[2] || 0) > 0.12 ? gp.axes[2] : 0;
  const ry = Math.abs(gp.axes[3] || 0) > 0.12 ? gp.axes[3] : 0;

  if ($("ps-ls")) {
    $("ps-ls").style.transform = `translate(${(lx * 10).toFixed(1)}px, ${(ly * 10).toFixed(1)}px)`;
    $("ps-ls").classList.toggle("moving", Math.abs(lx) > 0.12 || Math.abs(ly) > 0.12);
  }
  if ($("ps-rs")) {
    $("ps-rs").style.transform = `translate(${(rx * 10).toFixed(1)}px, ${(ry * 10).toFixed(1)}px)`;
    $("ps-rs").classList.toggle("moving", Math.abs(rx) > 0.12 || Math.abs(ry) > 0.12);
  }

  // Gatillos L2/R2: llenado con barra (opacidad/altura visual mediante clase)
  const l2Val = Math.max(0, Math.min(1, gp.buttons[6]?.value || 0));
  const r2Val = Math.max(0, Math.min(1, gp.buttons[7]?.value || 0));
  if ($("ps-l2")) $("ps-l2").style.setProperty("--fill", l2Val);
  if ($("ps-r2")) $("ps-r2").style.setProperty("--fill", r2Val);
}

function updateControllerView(gp) {
  if (!gp || !gp.buttons) return;
  if (config.padType === "sfc") {
    const up = Boolean(gp.buttons[12]?.pressed) || (gp.axes[1] || 0) < -0.35;
    const down = Boolean(gp.buttons[13]?.pressed) || (gp.axes[1] || 0) > 0.35;
    const left = Boolean(gp.buttons[14]?.pressed) || (gp.axes[0] || 0) < -0.35;
    const right = Boolean(gp.buttons[15]?.pressed) || (gp.axes[0] || 0) > 0.35;
    if ($("sfc-up")) $("sfc-up").classList.toggle("active", up);
    if ($("sfc-down")) $("sfc-down").classList.toggle("active", down);
    if ($("sfc-left")) $("sfc-left").classList.toggle("active", left);
    if ($("sfc-right")) $("sfc-right").classList.toggle("active", right);
    if ($("sfc-b")) $("sfc-b").classList.toggle("active", Boolean(gp.buttons[0]?.pressed));
    if ($("sfc-a")) $("sfc-a").classList.toggle("active", Boolean(gp.buttons[1]?.pressed));
    if ($("sfc-y")) $("sfc-y").classList.toggle("active", Boolean(gp.buttons[2]?.pressed));
    if ($("sfc-x")) $("sfc-x").classList.toggle("active", Boolean(gp.buttons[3]?.pressed));
    if ($("sfc-l")) $("sfc-l").classList.toggle("active", Boolean(gp.buttons[4]?.pressed));
    if ($("sfc-r")) $("sfc-r").classList.toggle("active", Boolean(gp.buttons[5]?.pressed));
    if ($("sfc-select")) $("sfc-select").classList.toggle("active", Boolean(gp.buttons[8]?.pressed));
    if ($("sfc-start")) $("sfc-start").classList.toggle("active", Boolean(gp.buttons[9]?.pressed));
    return;
  }
  if (config.padType === "xbox") updateXboxSvg(gp);
  if (config.padType === "playstation") updatePs4Svg(gp);
}

function pollGamepad() {
  const gpStatus = $("gp-status");
  const axisDebug = $("axis-debug");
  const leverBall = $("lever-ball");
  const leverShaft = $("lever-shaft");
  const buttonsStage = $("buttons-stage");
  const gp = getActiveGamepad();
  const now = performance.now();

  if (!gp) {
    if (gpStatus) gpStatus.textContent = "Sin control";
    if (axisDebug) axisDebug.textContent = "X: 0.00 | Y: 0.00";
    pressStartTimes.clear();
    requestAnimationFrame(pollGamepad);
    return;
  }

  if (gpStatus) gpStatus.textContent = padActivatedByInput ? "ON" : "Mando listo (pulsa)";

  if (listeningTarget && gp.buttons) {
    const pressedIndex = gp.buttons.findIndex((b) => b && b.pressed);
    if (pressedIndex !== -1) {
      if (listeningTarget.type === "main") config.buttons[listeningTarget.index].gpIndex = pressedIndex;
      else config.auxMap[listeningTarget.index] = pressedIndex;
      listeningTarget = null;
      saveConfig();
      renderEditorList();
    }
  }

  const { x, y } = readStickAxes(gp);
  if (axisDebug) axisDebug.textContent = `X: ${x.toFixed(2)} | Y: ${y.toFixed(2)}`;
  if (leverBall) leverBall.style.transform = `translate(${x * 16}px, ${y * 16}px)`;
  if (leverShaft) leverShaft.style.transform = `translate(${x * 8}px, ${y * 8}px)`;

  const supportsCircleTrail = config.btnEffect === "wave-hold" || config.btnEffect === "wave-only";
  const holdTrailEnabled = config.holdTrail !== "off";

  if (buttonsStage && gp.buttons) {
    buttonsStage.querySelectorAll(".arcade-btn").forEach((el) => {
      const idx = Number(el.dataset.idx);
      const gpBtnIdx = config.buttons[idx]?.gpIndex;
      const isPressed = Boolean(gp.buttons[gpBtnIdx]?.pressed);
      el.classList.toggle("active", isPressed);
      if (isPressed && (supportsCircleTrail || holdTrailEnabled)) {
        if (!pressStartTimes.has(idx)) pressStartTimes.set(idx, now);
        const heldMs = now - pressStartTimes.get(idx);
        el.classList.toggle("held-long", holdTrailEnabled && heldMs >= HOLD_THRESHOLD_MS);
      } else {
        pressStartTimes.delete(idx);
        el.classList.remove("held-long");
      }
    });
  }

  // Estela en botones Xbox A/B/X/Y
  if (config.padType === "xbox") {
    const faceMap = [
      { id: "pzi-a", btn: 0 },
      { id: "pzi-b", btn: 1 },
      { id: "pzi-x", btn: 2 },
      { id: "pzi-y", btn: 3 }
    ];
    faceMap.forEach(({ id, btn }) => {
      const el = $(id);
      if (!el) return;
      const pressed = Boolean(gp.buttons[btn]?.pressed);
      const key = `gp-${id}`;
      if (pressed && holdTrailEnabled) {
        if (!pressStartTimes.has(key)) pressStartTimes.set(key, now);
        const heldMs = now - pressStartTimes.get(key);
        el.classList.toggle("held-long", heldMs >= HOLD_THRESHOLD_MS);
      } else {
        pressStartTimes.delete(key);
        el.classList.remove("held-long");
      }
    });
  }

  // Estela en botones PS ✕○□△
  if (config.padType === "playstation") {
    const faceMap = [
      { id: "ps-cross", btn: 0 },
      { id: "ps-circle", btn: 1 },
      { id: "ps-square", btn: 2 },
      { id: "ps-triangle", btn: 3 }
    ];
    faceMap.forEach(({ id, btn }) => {
      const el = $(id);
      if (!el) return;
      const pressed = Boolean(gp.buttons[btn]?.pressed);
      const key = `gp-${id}`;
      if (pressed && holdTrailEnabled) {
        if (!pressStartTimes.has(key)) pressStartTimes.set(key, now);
        const heldMs = now - pressStartTimes.get(key);
        el.classList.toggle("held-long", heldMs >= HOLD_THRESHOLD_MS);
      } else {
        pressStartTimes.delete(key);
        el.classList.remove("held-long");
      }
    });
  }

  updateControllerView(gp);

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
    connectedPads = connectedPads.filter((p) => p.index !== e.gamepad.index);
    connectedPads.push(e.gamepad);
    lastValidPad = e.gamepad;
    padActivatedByInput = true;
  }
});
window.addEventListener("gamepaddisconnected", (e) => {
  if (e.gamepad) connectedPads = connectedPads.filter((p) => p.index !== e.gamepad.index);
});
window.addEventListener("pointerdown", () => {
  if (navigator.getGamepads) {
    for (const pad of navigator.getGamepads()) {
      if (pad && !connectedPads.some((c) => c.index === pad.index)) connectedPads.push(pad);
    }
  }
});
window.addEventListener("resize", applyObsAutoFit);

on("global-scale-input", "input", (e) => { config.globalScale = Number(e.target.value); const v=$("global-scale-val"); if(v) v.textContent=String(config.globalScale); saveConfig(); applyAllSettings(); });
on("brand-color-mode-select", "change", (e) => { config.brandColorMode = e.target.value; saveConfig(); applyAllSettings(); });
on("brand-color-input", "input", (e) => { config.brandColor = e.target.value; config.brandColorMode = "solid"; saveConfig(); applyAllSettings(); });
on("pad-type-select", "change", (e) => {
  const type = e.target.value;
  config.padType = type;
  if (PAD_PRESETS[type]) {
    config.buttons = structuredClone(PAD_PRESETS[type]);
    if (type === "xbox") config.auxLabels.sys = "XBOX";
    else if (type === "playstation") config.auxLabels.sys = "PS";
    else if (type === "sfc") config.auxLabels.sys = "SFC";
    else config.auxLabels.sys = "PS / X";
  }
  saveConfig(); applyAllSettings(); renderEditorList();
});
on("gamepad-mode-select", "change", (e) => { config.gamepadMode = e.target.value; saveConfig(); applyAllSettings(); });
on("visual-style-select", "change", (e) => { config.visualStyle = e.target.value; saveConfig(); applyAllSettings(); });
on("pad-opacity-input", "input", (e) => { config.padOpacity = Number(e.target.value); const v=$("pad-opacity-val"); if(v) v.textContent=String(config.padOpacity); saveConfig(); applyAllSettings(); });
on("art-preset-select", "change", (e) => { const val=e.target.value; if(val==="custom") return; config.stickerSrc=val; if(val) config.stickerVisible=true; saveConfig(); applyAllSettings(); });
on("art-url-input", "change", (e) => { const val=String(e.target.value||"").trim(); config.stickerSrc=val; if(val) config.stickerVisible=true; saveConfig(); applyAllSettings(); });
on("sticker-file-input", "change", async (e) => { const file=e.target.files?.[0]; if(!file) return; const dataUrl=await readFileAsDataUrl(file); config.stickerSrc=dataUrl; config.stickerVisible=true; saveConfig(); applyAllSettings(); });
on("sticker-visible-select", "change", (e) => { config.stickerVisible=e.target.value==="on"; saveConfig(); applyAllSettings(); });
on("sticker-alpha-input", "input", (e) => { config.stickerAlpha=Number(e.target.value); const v=$("sticker-alpha-val"); if(v) v.textContent=String(config.stickerAlpha); saveConfig(); applyAllSettings(); });
on("clear-sticker-btn", "click", () => { config.stickerSrc=""; saveConfig(); applyAllSettings(); });
on("toggle-panel-btn", "click", () => { renderEditorList(); const panel=$("config-panel"); if(panel) panel.classList.toggle("hidden"); });
on("close-panel-btn", "click", () => { listeningTarget=null; const panel=$("config-panel"); if(panel) panel.classList.add("hidden"); });
on("lever-scale-input", "input", (e) => { config.leverScale=Number(e.target.value); const v=$("lever-scale-val"); if(v) v.textContent=String(config.leverScale); saveConfig(); applyAllSettings(); });
on("ball-finish-select", "change", (e) => { config.ballFinish=e.target.value; saveConfig(); applyAllSettings(); });
on("ball-color-input", "input", (e) => { config.ballColor=e.target.value; saveConfig(); applyAllSettings(); });
on("ball-size-input", "input", (e) => { config.ballSize=Number(e.target.value); const v=$("ball-size-val"); if(v) v.textContent=String(config.ballSize); saveConfig(); applyAllSettings(); });
on("ring-mode-select", "change", (e) => { config.ringMode=e.target.value; saveConfig(); applyAllSettings(); });
on("ring-color-input", "input", (e) => { config.ringColor=e.target.value; saveConfig(); applyAllSettings(); });
on("ring-speed-input", "input", (e) => { config.ringSpeed=Number(e.target.value); const v=$("speed-val"); if(v) v.textContent=String(config.ringSpeed); saveConfig(); applyAllSettings(); });
on("btn-count-select", "change", (e) => { config.buttonCount=Number(e.target.value); saveConfig(); renderButtons(); });
on("btn-scale-input", "input", (e) => { config.btnScale=Number(e.target.value); const v=$("btn-scale-val"); if(v) v.textContent=String(config.btnScale); saveConfig(); applyAllSettings(); });
on("aux-scale-input", "input", (e) => { config.auxScale=Number(e.target.value); const v=$("aux-scale-val"); if(v) v.textContent=String(config.auxScale); saveConfig(); applyAllSettings(); });
on("layout-mode-select", "change", (e) => { config.layoutMode=e.target.value; saveConfig(); renderButtons(); });
on("btn-effect-select", "change", (e) => { config.btnEffect=e.target.value; saveConfig(); renderButtons(); });
on("hold-trail-select", "change", (e) => { config.holdTrail=e.target.value; saveConfig(); });
on("text-glow-select", "change", (e) => { config.textGlow=e.target.value; saveConfig(); applyAllSettings(); });
on("stick-trail-style-select", "change", (e) => { config.stickTrailStyle=e.target.value; saveConfig(); applyAllSettings(); });
on("stick-speed-input", "input", (e) => { config.stickTrailSpeed=Number(e.target.value); const v=$("stick-speed-val"); if(v) v.textContent=String(config.stickTrailSpeed); saveConfig(); applyAllSettings(); });
on("stick-trail-color-input", "input", (e) => { config.stickTrailColor=e.target.value; saveConfig(); applyAllSettings(); });
["coin","sys","start"].forEach((key)=>{ on(`show-${key}`,"change",(e)=>{ config[`show${key[0].toUpperCase()+key.slice(1)}`]=e.target.checked; saveConfig(); applyAllSettings(); }); });
on("reset-defaults-btn", "click", () => { config=structuredClone(DEFAULT_CONFIG); saveConfig(); applyAllSettings(); renderEditorList(); });
on("save-config-btn", "click", () => { saveConfig(); const fb=$("copy-feedback"); if(fb) fb.textContent="Configuración guardada."; });
on("copy-obs-url-btn", "click", async () => { const fullUrl=buildObsUrl(); const fb=$("copy-feedback"); try { await navigator.clipboard.writeText(fullUrl); if(fb) fb.textContent="Link copiado para OBS."; } catch { if(fb) fb.textContent=fullUrl; } });

if (new URLSearchParams(window.location.search).get("obs") === "1") document.body.classList.add("obs-clean");

renderSwatches();
applyAllSettings();
requestAnimationFrame(pollGamepad);
