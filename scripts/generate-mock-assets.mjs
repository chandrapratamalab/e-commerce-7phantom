import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const products = [
  { slug: "valorant-1000-vp", label: "VP", from: "#ff4655", to: "#6d28d9" },
  { slug: "steam-wallet-50", label: "STEAM", from: "#0b2538", to: "#0891b2" },
  { slug: "elden-ring-sote", label: "ERDTREE", from: "#b45309", to: "#4c1d95" },
  { slug: "fortnite-2800-vbucks", label: "VBUCKS", from: "#0284c7", to: "#7c3aed" },
  { slug: "lol-3200-rp", label: "RP", from: "#0a1428", to: "#b45309" },
  { slug: "cs2-prime", label: "CS2", from: "#f59e0b", to: "#1f2937" },
  { slug: "genshin-1980-crystals", label: "GENSHIN", from: "#06b6d4", to: "#5b21b6" },
  { slug: "diablo-iv-battlenet", label: "DIABLO", from: "#b91c1c", to: "#111827" },
  { slug: "apex-2150-coins", label: "APEX", from: "#dc2626", to: "#c2410c" },
  { slug: "rocket-league-1500", label: "CREDITS", from: "#0369a1", to: "#1e293b" },
  { slug: "cs2-ak-redline", label: "REDLINE", from: "#dc2626", to: "#18181b" },
  { slug: "valorant-rank-boost", label: "BOOST", from: "#7c3aed", to: "#0891b2" },
  { slug: "wow-mythic-coaching", label: "COACH", from: "#15803d", to: "#0f172a" },
  { slug: "minecraft-java-account", label: "MC", from: "#16a34a", to: "#78350f" },
  { slug: "nintendo-eshop-25", label: "ESHOP", from: "#dc2626", to: "#ca8a04" },
  { slug: "new-world-aeternum", label: "AETERNUM", from: "#475569", to: "#0369a1" },
  { slug: "harvester-murder-mystery-2", label: "MM2", from: "#059669", to: "#10b981" },
];

const categories = [
  { slug: "game-keys", label: "KEYS", from: "#6d28d9", to: "#0891b2" },
  { slug: "in-game-currency", label: "CURRENCY", from: "#b45309", to: "#7c3aed" },
  { slug: "items-skins", label: "SKINS", from: "#be123c", to: "#7c3aed" },
  { slug: "gift-cards", label: "GIFTS", from: "#0891b2", to: "#15803d" },
  { slug: "boosting-coaching", label: "BOOST", from: "#7c3aed", to: "#db2777" },
  { slug: "accounts", label: "ACCOUNTS", from: "#15803d", to: "#0369a1" },
];

function renderSvg({ label, from, to }, width, height) {
  const long = label.length > 5;
  const fontSize = long ? Math.round(width * 0.1) : Math.round(width * 0.16);
  const gridStep = Math.round(width / 16);
  const lines = [];

  for (let x = gridStep; x < width; x += gridStep) {
    lines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1" />`,
    );
  }
  for (let y = gridStep; y < height; y += gridStep) {
    lines.push(
      `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1" />`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}" />
      <stop offset="1" stop-color="${to}" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.3" />
      <stop offset="1" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="#0a0c10" />
  <rect width="${width}" height="${height}" fill="url(#bg)" opacity="0.92" />
  <circle cx="${width * 0.82}" cy="${height * 0.14}" r="${width * 0.34}" fill="url(#glow)" />
  <circle cx="${width * 0.12}" cy="${height * 0.95}" r="${width * 0.28}" fill="#000000" opacity="0.28" />
  <g>${lines.join("")}</g>
  <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.55)}" fill="#ffffff" fill-opacity="0.94" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="${Math.round(width * 0.012)}">${label}</text>
  <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.68)}" fill="#ffffff" fill-opacity="0.62" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(width * 0.026)}" font-weight="600" letter-spacing="${Math.round(width * 0.008)}">7PHANTOM</text>
</svg>
`;
}

const root = process.cwd();

await mkdir(path.join(root, "public", "mock", "products"), { recursive: true });
await mkdir(path.join(root, "public", "mock", "categories"), { recursive: true });

for (const item of products) {
  await writeFile(
    path.join(root, "public", "mock", "products", `${item.slug}.svg`),
    renderSvg(item, 800, 600),
    "utf8",
  );
}

for (const item of categories) {
  await writeFile(
    path.join(root, "public", "mock", "categories", `${item.slug}.svg`),
    renderSvg(item, 480, 320),
    "utf8",
  );
}

console.log(`Generated ${products.length} product SVGs and ${categories.length} category SVGs.`);
