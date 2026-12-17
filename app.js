const STORAGE_KEY = "liv3pad_config_v5";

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
  } catch {}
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

  document.body.classList.toggle("text-glow-on", config.textGlow === "on");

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
