const STORAGE_KEY = "g4_livepad_config_v1";

const DEFAULT_CONFIG = {
  buttonCount: 8,
  ringMode: "mode-spin",
  ringColor: "#00a2ff",
  ringSpeed: 4,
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
let listeningTarget = null; // { type: 'main' | 'aux', index: number | string }

const buttonsGrid = document.getElementById("buttons-grid");
const neonRing = document.getElementById("neon-ring");
const leverTop = document.getElementById("lever-top");
const leverShaft = document.getElementById("lever-shaft");
const gpStatus = document.getElementById("gp-status");
const configPanel = document.getElementById("config-panel");
const editorList = document.getElementById("button-editor-list");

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

function applyVisualSettings() {
  document.documentElement.style.setProperty("--ring-color", config.ringColor);
  document.documentElement.style.setProperty("--ring-speed", `${config.ringSpeed}s`);

  neonRing.classList.remove("mode-spin", "mode-pulse", "mode-solid", "mode-off");
  neonRing.classList.add(config.ringMode);

  const coinEl = document.getElementById("aux-coin");
  const sysEl = document.getElementById("aux-sys");
  const startEl = document.getElementById("aux-start");

  coinEl.classList.toggle("hidden-aux", !config.showCoin);
  sysEl.classList.toggle("hidden-aux", !config.showSys);
  startEl.classList.toggle("hidden-aux", !config.showStart);

  coinEl.querySelector(".aux-label").textContent = config.auxLabels.coin || "COIN";
  sysEl.querySelector(".aux-label").textContent = config.auxLabels.sys || "PS / X";
  startEl.querySelector(".aux-label").textContent = config.auxLabels.start || "START";

  renderArcadeButtons();
  syncControlsToUI();
}

function renderArcadeButtons() {
  buttonsGrid.innerHTML = "";
  const count = Number(config.buttonCount) || 8;
  buttonsGrid.dataset.count = String(count);

  for (let i = 0; i < count; i++) {
    const item = config.buttons[i];
    const btn = document.createElement("div");
    btn.className = "arcade-btn";
    btn.dataset.idx = String(i);
    btn.style.setProperty("--btn-color", item.color);
    btn.textContent = item.label || String(i + 1);
    buttonsGrid.appendChild(btn);
  }
}

function renderEditorList() {
  editorList.innerHTML = "";

  config.buttons.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "editor-item";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = 4;
    nameInput.value = item.label;
    nameInput.title = `Letra del botón ${idx + 1}`;
    nameInput.addEventListener("input", (e) => {
      config.buttons[idx].label = e.target.value;
      saveConfig();
      renderArcadeButtons();
    });

    const colorInput = document.createElement("input");
    colorInput.type = "color";
    colorInput.value = item.color;
    colorInput.title = `Color al pulsar botón ${idx + 1}`;
    colorInput.addEventListener("input", (e) => {
      config.buttons[idx].color = e.target.value;
      saveConfig();
      renderArcadeButtons();
    });

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "btn-map";
    mapBtn.textContent = `B${item.gpIndex}`;
    mapBtn.title = "Haz clic y presiona un botón en tu control";
    mapBtn.addEventListener("click", () => {
      listeningTarget = { type: "main", index: idx };
      highlightListeningButton(mapBtn);
    });

    const slotLabel = document.createElement("span");
    slotLabel.textContent = `#${idx + 1}`;
    slotLabel.style.color = "#8fa0bd";

    row.append(slotLabel, nameInput, colorInput, mapBtn);
    editorList.appendChild(row);
  });

  // Filas para botones auxiliares (Coin, PS/Xbox, Start)
  ["coin", "sys", "start"].forEach((key) => {
    const row = document.createElement("div");
    row.className = "editor-item";

    const slotLabel = document.createElement("span");
    slotLabel.textContent = key.toUpperCase();
    slotLabel.style.color = "#7cc4ff";

    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.maxLength = 8;
    textInput.value = config.auxLabels[key];
    textInput.addEventListener("input", (e) => {
      config.auxLabels[key] = e.target.value;
      saveConfig();
      applyVisualSettings();
    });

    const spacer = document.createElement("span");

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "btn-map";
    mapBtn.textContent = `B${config.auxMap[key]}`;
    mapBtn.addEventListener("click", () => {
      listeningTarget = { type: "aux", index: key };
      highlightListeningButton(mapBtn);
    });

    row.append(slotLabel, textInput, spacer, mapBtn);
    editorList.appendChild(row);
  });
}

function highlightListeningButton(activeMapBtn) {
  document.querySelectorAll(".btn-map.listening").forEach((el) => el.classList.remove("listening"));
  activeMapBtn.classList.add("listening");
  activeMapBtn.textContent = "...";
}

function syncControlsToUI() {
  document.getElementById("btn-count-select").value = String(config.buttonCount);
  document.getElementById("ring-mode-select").value = config.ringMode;
  document.getElementById("ring-color-input").value = config.ringColor;
  document.getElementById("ring-speed-input").value = String(config.ringSpeed);
  document.getElementById("speed-val").textContent = String(config.ringSpeed);
  document.getElementById("show-coin").checked = config.showCoin;
  document.getElementById("show-sys").checked = config.showSys;
  document.getElementById("show-start").checked = config.showStart;
}

function readStickAxes(gp) {
  let x = gp.axes[0] || 0;
  let y = gp.axes[1] || 0;

  // D-pad estándar en botones 12..15 si el eje está en reposo
  if (Math.abs(x) < 0.15 && Math.abs(y) < 0.15 && gp.buttons.length >= 16) {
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
  const gp = Array.from(gamepads).find((pad) => pad && pad.connected);

  if (!gp) {
    gpStatus.textContent = "Conecta un control y pulsa un botón";
    requestAnimationFrame(pollGamepad);
    return;
  }

  gpStatus.textContent = gp.id.slice(0, 34);

  // Si estamos asignando un botón físico en el panel
  if (listeningTarget) {
    const pressedIndex = gp.buttons.findIndex((b) => b && b.pressed);
    if (pressedIndex !== -1) {
      if (listeningTarget.type === "main") {
        config.buttons[listeningTarget.index].gpIndex = pressedIndex;
      } else if (listeningTarget.type === "aux") {
        config.auxMap[listeningTarget.index] = pressedIndex;
      }
      listeningTarget = null;
      saveConfig();
      renderEditorList();
    }
  }

  // Mover palanca
  const { x, y } = readStickAxes(gp);
  leverTop.style.transform = `translate(${x * 16}px, ${y * 16}px)`;
  leverShaft.style.transform = `translate(${x * 8}px, ${y * 8}px)`;

  // Estado de botones principales
  const btnElements = buttonsGrid.querySelectorAll(".arcade-btn");
  btnElements.forEach((el) => {
    const idx = Number(el.dataset.idx);
    const gpBtnIdx = config.buttons[idx]?.gpIndex;
    const isPressed = Boolean(gp.buttons[gpBtnIdx]?.pressed);
    el.classList.toggle("active", isPressed);
  });

  // Estado de botones auxiliares
  ["coin", "sys", "start"].forEach((key) => {
    const el = document.getElementById(`aux-${key}`);
    const gpBtnIdx = config.auxMap[key];
    el.classList.toggle("active", Boolean(gp.buttons[gpBtnIdx]?.pressed));
  });

  requestAnimationFrame(pollGamepad);
}

// Eventos del panel
document.getElementById("toggle-panel-btn").addEventListener("click", () => {
  renderEditorList();
  configPanel.classList.toggle("hidden");
});

document.getElementById("close-panel-btn").addEventListener("click", () => {
  listeningTarget = null;
  configPanel.classList.add("hidden");
});

document.getElementById("btn-count-select").addEventListener("change", (e) => {
  config.buttonCount = Number(e.target.value);
  saveConfig();
  renderArcadeButtons();
});

document.getElementById("ring-mode-select").addEventListener("change", (e) => {
  config.ringMode = e.target.value;
  saveConfig();
  applyVisualSettings();
});

document.getElementById("ring-color-input").addEventListener("input", (e) => {
  config.ringColor = e.target.value;
  saveConfig();
  applyVisualSettings();
});

document.getElementById("ring-speed-input").addEventListener("input", (e) => {
  config.ringSpeed = Number(e.target.value);
  document.getElementById("speed-val").textContent = String(config.ringSpeed);
  saveConfig();
  applyVisualSettings();
});

["coin", "sys", "start"].forEach((key) => {
  document.getElementById(`show-${key}`).addEventListener("change", (e) => {
    config[`show${key[0].toUpperCase() + key.slice(1)}`] = e.target.checked;
    saveConfig();
    applyVisualSettings();
  });
});

document.getElementById("reset-defaults-btn").addEventListener("click", () => {
  config = structuredClone(DEFAULT_CONFIG);
  saveConfig();
  applyVisualSettings();
  renderEditorList();
});

document.getElementById("copy-obs-url-btn").addEventListener("click", async () => {
  const url = new URL(window.location.href);
  url.searchParams.set("obs", "1");
  try {
    await navigator.clipboard.writeText(url.toString());
    document.getElementById("copy-feedback").textContent = "Link copiado: pégalo en Fuente Navegador de OBS.";
  } catch {
    document.getElementById("copy-feedback").textContent = url.toString();
  }
});

// Modo OBS si viene ?obs=1 en la URL
if (new URLSearchParams(window.location.search).get("obs") === "1") {
  document.body.classList.add("obs-clean");
}

applyVisualSettings();
requestAnimationFrame(pollGamepad);