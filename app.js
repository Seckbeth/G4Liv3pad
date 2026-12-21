const STORAGE_KEY = "liv3pad_config_v25";

const ART_PRESET_URLS = [
  "https://raw.githubusercontent.com/Seckbeth/G4Liv3pad/main/Artes/kof96d.jpg",
  "https://raw.githubusercontent.com/Seckbeth/G4Liv3pad/main/Artes/kof98.jpg",
  "https://raw.githubusercontent.com/Seckbeth/G4Liv3pad/main/Artes/samuraishodowniv.jpg"
];

const HORI_STAGGER_POSITIONS = [
  { x: 18, y: 26 },
  { x: 118, y: 6 },
  { x: 194, y: 12 },
  { x: 270, y: 18 },
  { x: 24, y: 112 },
  { x: 126, y: 98 },
  { x: 202, y: 104 },
  { x: 278, y: 110 }
];

const BALL_SWATCH_COLORS = [
  "#ff1e7a", "#ff1e1e", "#0088ff", "#00c853", "#ffd000",
  "#1c2029", "#f4f7fc", "#9333ea", "#ff8c00", "#cbd5e1"
];

const PAD_PRESETS = {
  arcade: [
    { label: "A", color: "#ff3355", gpIndex: 2 },
    { label: "B", color: "#ffbb00", gpIndex: 1 },
    { label: "C", color: "#00e676", gpIndex: 3 },
    { label: "D", color: "#00a2ff", gpIndex: 0 },
    { label: "E", color: "#a855f7", gpIndex: 4 },
    { label: "F", color: "#00e5ff", gpIndex: 5 },
    { label: "G", color: "#ff7700", gpIndex: 6 },
    { label: "H", color: "#f43f5e", gpIndex: 7 }
  ],
  sfc: [
    { label: "B", color: "#eab308", gpIndex: 0 },
    { label: "A", color: "#dc2626", gpIndex: 1 },
    { label: "Y", color: "#16a34a", gpIndex: 2 },
    { label: "X", color: "#2563eb", gpIndex: 3 },
    { label: "L", color: "#38bdf8", gpIndex: 4 },
    { label: "R", color: "#a855f7", gpIndex: 5 },
    { label: "SEL", color: "#facc15", gpIndex: 8 },
    { label: "STA", color: "#22c55e", gpIndex: 9 }
  ],
  xbox: [
    { label: "X", color: "#2563eb", gpIndex: 2 },
    { label: "Y", color: "#eab308", gpIndex: 3 },
    { label: "RB", color: "#a855f7", gpIndex: 5 },
    { label: "RT", color: "#ec4899", gpIndex: 7 },
    { label: "A", color: "#22c55e", gpIndex: 0 },
    { label: "B", color: "#ef4444", gpIndex: 1 },
    { label: "LB", color: "#06b6d4", gpIndex: 4 },
    { label: "LT", color: "#f97316", gpIndex: 6 }
  ],
  playstation: [
    { label: "□", color: "#ec4899", gpIndex: 2 },
    { label: "△", color: "#22c55e", gpIndex: 3 },
    { label: "R1", color: "#a855f7", gpIndex: 5 },
    { label: "R2", color: "#38bdf8", gpIndex: 7 },
    { label: "✕", color: "#60a5fa", gpIndex: 0 },
    { label: "○", color: "#ef4444", gpIndex: 1 },
    { label: "L1", color: "#facc15", gpIndex: 4 },
    { label: "L2", color: "#fb923c", gpIndex: 6 }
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

function readFileAsDataUrl(file) { /* igual */ return new Promise(r=>{const rd=new FileReader();rd.onload=()=>r(String(rd.result||""));rd.onerror=()=>r("");rd.readAsDataURL(file);}); }

function getCompactDiff(cfg) {
  const diff = {};
  const scalarKeys = [
    "padType","gamepadMode","visualStyle","padOpacity","brandColorMode","brandColor",
    "globalScale","buttonCount","btnScale","auxScale","leverScale","layoutMode","btnEffect",
    "textGlow","ballFinish","ballColor","ballSize","stickerVisible","stickerAlpha","ringMode",
    "ringColor","ringSpeed","showCoin","showSys","showStart"
  ];
  for (const key of scalarKeys) { if (cfg[key] !== DEFAULT_CONFIG[key]) diff[key] = cfg[key]; }
  if (typeof cfg.stickerSrc === "string" && cfg.stickerSrc && !cfg.stickerSrc.startsWith("data:")) diff.stickerSrc = cfg.stickerSrc;
  if (JSON.stringify(cfg.auxMap) !== JSON.stringify(DEFAULT_CONFIG.auxMap)) diff.auxMap = cfg.auxMap;
  if (JSON.stringify(cfg.auxLabels) !== JSON.stringify(DEFAULT_CONFIG.auxLabels)) diff.auxLabels = cfg.auxLabels;
  if (JSON.stringify(cfg.customPositions) !== JSON.stringify(DEFAULT_CONFIG.customPositions)) diff.customPositions = cfg.customPositions;
  if (JSON.stringify(cfg.buttons) !== JSON.stringify(DEFAULT_CONFIG.buttons)) diff.buttons = cfg.buttons;
  return diff;
}

function encodeConfigParam(cfg) { /* igual
