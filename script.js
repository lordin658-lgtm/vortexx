"use strict";

const defaults = { accent: "#a78bfa", background: "#090b16", motion: true };
const presets = [
  { name: "بنفسجي", accent: "#a78bfa", background: "#090b16" },
  { name: "أزرق", accent: "#38bdf8", background: "#071524" },
  { name: "أخضر", accent: "#34d399", background: "#071813" },
  { name: "وردي", accent: "#f472b6", background: "#1b0a19" },
  { name: "ذهبي", accent: "#fbbf24", background: "#19130b" },
  { name: "جليدي", accent: "#2563eb", background: "#edf4fc" }
];
const root = document.documentElement;
const byId = id => document.getElementById(id);
const dialog = byId("settingsDialog");
const validHex = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
let theme = { ...defaults };
let storageWorks = true;

try {
  const stored = JSON.parse(localStorage.getItem("vortexx-theme") || "null");
  if (stored && validHex(stored.accent) && validHex(stored.background)) {
    theme = { accent: stored.accent, background: stored.background, motion: stored.motion !== false };
  }
} catch { storageWorks = false; }

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map(x => parseInt(x, 16) / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function applyTheme(save = true) {
  const light = luminance(theme.background) > 0.179;
  root.style.setProperty("--bg", theme.background);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--text", light ? "#080b16" : "#ffffff");
  root.style.setProperty("--muted", light ? "#303543" : "#b7bdc9");
  root.style.setProperty("--accent-text", luminance(theme.accent) > 0.179 ? "#000000" : "#ffffff");
  root.style.colorScheme = light ? "light" : "dark";
  root.classList.toggle("no-motion", !theme.motion);
  document.querySelector('meta[name="theme-color"]').content = theme.background;
  byId("accentPicker").value = theme.accent;
  byId("backgroundPicker").value = theme.background;
  byId("accentValue").textContent = theme.accent.toUpperCase();
  byId("backgroundValue").textContent = theme.background.toUpperCase();
  byId("motionToggle").checked = theme.motion;
  document.querySelectorAll(".preset").forEach((button, i) => {
    const preset = presets[i];
    button.setAttribute("aria-pressed", String(preset.accent === theme.accent && preset.background === theme.background));
  });
  if (save) {
    try { localStorage.setItem("vortexx-theme", JSON.stringify(theme)); storageWorks = true; }
    catch { storageWorks = false; }
  }
  byId("storageStatus").textContent = storageWorks
    ? "تُحفظ الاختيارات تلقائياً في هذا المتصفح."
    : "المتصفح لم يسمح بالحفظ؛ ستبقى الألوان خلال هذه الزيارة فقط.";
}

presets.forEach(preset => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "preset";
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  swatch.style.setProperty("--swatch", preset.accent);
  button.append(swatch, preset.name);
  button.addEventListener("click", () => {
    theme = { ...theme, accent: preset.accent, background: preset.background };
    applyTheme();
  });
  byId("presets").append(button);
});

function openSettings() { if (!dialog.open) dialog.showModal(); }
byId("settingsButton").addEventListener("click", openSettings);
byId("customizeButton").addEventListener("click", openSettings);
byId("closeButton").addEventListener("click", () => dialog.close());
byId("saveButton").addEventListener("click", () => dialog.close());
byId("accentPicker").addEventListener("input", e => { theme.accent = e.target.value; applyTheme(); });
byId("backgroundPicker").addEventListener("input", e => { theme.background = e.target.value; applyTheme(); });
byId("motionToggle").addEventListener("change", e => { theme.motion = e.target.checked; applyTheme(); });
byId("resetButton").addEventListener("click", () => { theme = { ...defaults }; applyTheme(); });

byId("shareButton").addEventListener("click", async () => {
  const url = new URL(location.href);
  url.hash = "";
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.protocol === "file:";
  try {
    await navigator.clipboard.writeText(url.href);
    byId("shareStatus").textContent = local ? "تم نسخ الرابط المحلي. لا يعمل عند الآخرين قبل نشر الموقع." : "تم نسخ الرابط!";
  } catch {
    byId("shareStatus").textContent = "انسخ الرابط من شريط العنوان في المتصفح.";
  }
});

byId("year").textContent = new Date().getFullYear();
applyTheme(false);
