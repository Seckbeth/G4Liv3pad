const STORAGE_KEY = "liv3pad_config_v23";

// En applyAllSettings(): ocultar arte arcade en modos de mando (sfc / xbox / playstation)
const artLayer = $("deck-artwork-layer");
if (artLayer) {
  if (!isControllerPad && config.stickerSrc && config.stickerVisible) {
    artLayer.style.backgroundImage = `url("${config.stickerSrc}")`;
    artLayer.classList.remove("hidden-art");
  } else {
    artLayer.classList.add("hidden-art");
  }
}

// Estela exagerada desde el borde con interpolación circular
function updateLeverTrail(x, y, now) {
  const lineEl = $("lever-trail-line");
  if (!lineEl) return;

  const mag = Math.hypot(x, y);
  const nx = mag > 0.001 ? x / mag : 0;
  const ny = mag > 0.001 ? y / mag : 0;

  // Proyecta el alcance al borde del círculo (r = 46 en viewBox 120x120)
  const edgeRadius = 46;
  const px = 60 + nx * edgeRadius * Math.min(1, mag * 1.45);
  const py = 60 + ny * edgeRadius * Math.min(1, mag * 1.45);

  if (mag > 0.16) {
    const last = stickTrailPoints[stickTrailPoints.length - 1];
    if (last && mag > 0.5) {
      const a1 = Math.atan2(last.y - 60, last.x - 60);
      const a2 = Math.atan2(py - 60, px - 60);
      let diff = a2 - a1;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const steps = Math.min(6, Math.max(1, Math.ceil(Math.abs(diff) / 0.35)));
      for (let s = 1; s <= steps; s++) {
        const ang = a1 + (diff * s) / steps;
        stickTrailPoints.push({
          x: 60 + Math.cos(ang) * edgeRadius,
          y: 60 + Math.sin(ang) * edgeRadius,
          t: now
        });
      }
    } else {
      stickTrailPoints.push({ x: px, y: py, t: now });
    }
    if (stickTrailPoints.length > 28) {
      stickTrailPoints.splice(0, stickTrailPoints.length - 28);
    }
  }

  while (stickTrailPoints.length > 0 && now - stickTrailPoints[0].t > 260) {
    stickTrailPoints.shift();
  }

  if (stickTrailPoints.length < 2) {
    lineEl.setAttribute("points", "");
    lineEl.style.opacity = "0";
    return;
  }

  const ptsStr = stickTrailPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  lineEl.setAttribute("points", ptsStr);
  lineEl.style.opacity = "0.88";
}

// Actualizar esquema SVG Xbox / PlayStation en updateControllerView()
function updateXboxSvg(gp) {
  const isPS = config.padType === "playstation";
  if ($("xbox-badge-text")) $("xbox-badge-text").textContent = isPS ? "PS" : "X";
  if ($("xbox-lbl-a")) $("xbox-lbl-a").textContent = isPS ? "✕" : "A";
  if ($("xbox-lbl-b")) $("xbox-lbl-b").textContent = isPS ? "○" : "B";
  if ($("xbox-lbl-x")) $("xbox-lbl-x").textContent = isPS ? "□" : "X";
  if ($("xbox-lbl-y")) $("xbox-lbl-y").textContent = isPS ? "△" : "Y";

  const setAct = (id, active) => {
    const el = $(id);
    if (el) el.classList.toggle("active", Boolean(active));
  };

  setAct("xbox-btn-a", gp.buttons[0]?.pressed);
  setAct("xbox-btn-b", gp.buttons[1]?.pressed);
  setAct("xbox-btn-x", gp.buttons[2]?.pressed);
  setAct("xbox-btn-y", gp.buttons[3]?.pressed);
  setAct("xbox-lb", gp.buttons[4]?.pressed);
  setAct("xbox-rb", gp.buttons[5]?.pressed);
  setAct("xbox-lt", gp.buttons[6]?.pressed || (gp.buttons[6]?.value || 0) > 0.2);
  setAct("xbox-rt", gp.buttons[7]?.pressed || (gp.buttons[7]?.value || 0) > 0.2);

  const up = Boolean(gp.buttons[12]?.pressed);
  const down = Boolean(gp.buttons[13]?.pressed);
  const left = Boolean(gp.buttons[14]?.pressed);
  const right = Boolean(gp.buttons[15]?.pressed);
  setAct("xbox-dpad-up", up);
  setAct("xbox-dpad-down", down);
  setAct("xbox-dpad-left", left);
  setAct("xbox-dpad-right", right);

  const lx = Math.abs(gp.axes[0] || 0) > 0.12 ? gp.axes[0] : (left ? -1 : right ? 1 : 0);
  const ly = Math.abs(gp.axes[1] || 0) > 0.12 ? gp.axes[1] : (up ? -1 : down ? 1 : 0);
  const rx = Math.abs(gp.axes[2] || 0) > 0.12 ? gp.axes[2] : 0;
  const ry = Math.abs(gp.axes[3] || 0) > 0.12 ? gp.axes[3] : 0;

  if ($("xbox-ls-cap")) $("xbox-ls-cap").setAttribute("transform", `translate(${(lx * 8).toFixed(1)}, ${(ly * 8).toFixed(1)})`);
  if ($("xbox-rs-cap")) $("xbox-rs-cap").setAttribute("transform", `translate(${(rx * 8).toFixed(1)}, ${(ry * 8).toFixed(1)})`);
}
