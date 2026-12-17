const STORAGE_KEY = "liv3pad_config_v4";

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
  auxMap: {
    coin: 8,
    sys: 16,
    start: 9
  },
  auxLabels: {
    coin: "COIN",
    sys: "PS / X",
    start: "START"
  },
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

let config = loadConfig();
let listeningTarget = null;
let draggedBtnIdx = null;
let dragOffset = { x: 0, y: 0 };

const buttonsStage = document.getElementById("buttons-stage");
const neonRing = document.getElementById("neon-ring");
const leverBall = document.getElementById("lever-ball");
const leverShaft = document.getElementById("lever-shaft");
const gpStatus = document.getElementById("gp-status");
const axisDebug = document.getElementById("axis-debug");
const configPanel = document.getElementById("config-panel");
const editorList = document.getElementById("button-editor-list");
const swatchRow = document.getElementById("ball-swatches");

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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

function renderSwatches() {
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

  neonRing.classList.remove("mode-spin", "mode-spin-single", "mode-pulse", "mode-solid", "mode-off");
  neonRing.classList.add(config.ringMode);

  leverBall.classList.remove("finish-gloss", "finish-matte");
  leverBall.classList.add(config.ballFinish);

  const coinEl = document.getElementById("aux-coin");
  const sysEl = document.getElementById("aux-sys");
  const startEl = document.getElementById("aux-start");

  coinEl.classList.toggle("hidden-aux", !config.showCoin);
  sysEl.classList.toggle("hidden-aux", !config.showSys);
  startEl.classList.toggle("hidden-aux", !config.showStart);

  coinEl.querySelector(".aux-label").textContent = config.auxLabels.coin || "COIN";
  sysEl.querySelector(".aux-label").textContent = config.auxLabels.sys || "PS / X";
  startEl.querySelector(".aux-label").textContent = config.auxLabels.start || "START";

  renderButtons();
  syncControlsToUI();
}

function renderButtons() {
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
  document.getElementById("ball-finish-select").value = config.ballFinish;
  document.getElementById("ball-color-input").value = config.ballColor;
  document.getElementById("ball-size-input").value = String(config.ballSize);
  document.getElementById("ball-size-val").textContent = String(config.ballSize);
  document.getElementById("ring-mode-select").value = config.ringMode;
  document.getElementById("ring-color-input").value = config.ringColor;
  document.getElementById("ring-speed-input").value = String(config.ringSpeed);
  document.getElementById("speed-val").textContent = String(config.ringSpeed);
  document.getElementById("btn-count-select").value = String(config.buttonCount);
  document.getElementById("layout-mode-select").value = config.layoutMode;
  document.getElementById("btn-effect-select").value = config.btnEffect;
  document.getElementById("text-glow-select").value = config.textGlow;
  document.getElementById("show-coin").checked = config.showCoin;
  document.getElementById("show-sys").checked = config.showSys;
  document.getElementById("show-start").checked = config.showStart;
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

function pollGamepad() {
  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pads = Array.from(gamepads).filter(Boolean);
  const gp = pads.find((p) => p.buttons.some((b) => b.pressed)) || pads[0];

  if (!gp) {
    gpStatus.textContent = "Conecta un control y pulsa un botón";
    axisDebug.textContent = "X: 0.00 | Y: 0.00";
    requestAnimationFrame(pollGamepad);
    return;
  }

  gpStatus.textContent = gp.id.slice(0, 32);

  if (listeningTarget) {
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
  axisDebug.textContent = `X: ${x.toFixed(2)} | Y: ${y.toFixed(2)}`;

  leverBall.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
  leverShaft.style.transform = `translate(${x * 10}px, ${y * 10}px)`;

  buttonsStage.querySelectorAll(".arcade-btn").forEach((el) => {
    const idx = Number(el.dataset.idx);
    const gpBtnIdx = config.buttons[idx]?.gpIndex;
    el.classList.toggle("active", Boolean(gp.buttons[gpBtnIdx]?.pressed));
  });

  ["coin", "sys", "start"].forEach((key) => {
    const el = document.getElementById(`aux-${key}`);
    const gpBtnIdx = config.auxMap[key];
    el.classList.toggle("active", Boolean(gp.buttons[gpBtnIdx]?.pressed));
  });

  requestAnimationFrame(pollGamepad);
}

// Listeners del panel
document.getElementById("toggle-panel-btn").addEventListener("click", () => {
  renderEditorList();
  configPanel.classList.toggle("hidden");
});

document.getElementById("close-panel-btn").addEventListener("click", () => {
  listeningTarget = null;
  configPanel.classList.add("hidden");
});

document.getElementById("ball-finish-select").addEventListener("change", (e) => {
  config.ballFinish = e.target.value;
  saveConfig();
  applyAllSettings();
});

document.getElementById("ball-color-input").addEventListener("input", (e) => {
  config.ballColor = e.target.value;
  saveConfig();
  applyAllSettings();
});

document.getElementById("ball-size-input").addEventListener("input", (e) => {
  config.ballSize = Number(e.target.value);
  document.getElementById("ball-size-val").textContent = String(config.ballSize);
  saveConfig();
  applyAllSettings();
});

document.getElementById("ring-mode-select").addEventListener("change", (e) => {
  config.ringMode = e.target.value;
  saveConfig();
  applyAllSettings();
});

document.getElementById("ring-color-input").addEventListener("input", (e) => {
  config.ringColor = e.target.value;
  saveConfig();
  applyAllSettings();
});

document.getElementById("ring-speed-input").addEventListener("input", (e) => {
  config.ringSpeed = Number(e.target.value);
  document.getElementById("speed-val").textContent = String(config.ringSpeed);
  saveConfig();
  applyAllSettings();
});

document.getElementById("btn-count-select").addEventListener("change", (e) => {
  config.buttonCount = Number(e.target.value);
  saveConfig();
  renderButtons();
});

document.getElementById("layout-mode-select").addEventListener("change", (e) => {
  config.layoutMode = e.target.value;
  saveConfig();
  renderButtons();
});

document.getElementById("btn-effect-select").addEventListener("change", (e) => {
  config.btnEffect = e.target.value;
  saveConfig();
  renderButtons();
});

document.getElementById("text-glow-select").addEventListener("change", (e) => {
  config.textGlow = e.target.value;
  saveConfig();
  applyAllSettings();
});

["coin", "sys", "start"].forEach((key) => {
  document.getElementById(`show-${key}`).addEventListener("change", (e) => {
    config[`show${key[0].toUpperCase() + key.slice(1)}`] = e.target.checked;
    saveConfig();
    applyAllSettings();
  });
});

document.getElementById("reset-defaults-btn").addEventListener("click", () => {
  config = structuredClone(DEFAULT_CONFIG);
  saveConfig();
  applyAllSettings();
  renderEditorList();
});

document.getElementById("copy-obs-url-btn").addEventListener("click", async () => {
  const url = new URL(window.location.href);
  url.searchParams.set("obs", "1");
  try {
    await navigator.clipboard.writeText(url.toString());
    document.getElementById("copy-feedback").textContent = "Link copiado para Fuente Navegador de OBS.";
  } catch {
    document.getElementById("copy-feedback").textContent = url.toString();
  }
});

if (new URLSearchParams(window.location.search).get("obs") === "1") {
  document.body.classList.add("obs-clean");
}

renderSwatches();
applyAllSettings();
requestAnimationFrame(pollGamepad);
