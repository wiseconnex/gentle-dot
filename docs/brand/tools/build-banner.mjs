#!/usr/bin/env node
// Renders the README banner and the small divider mark from the wise dots brand:
// the gold 4-petal isotipo (docs/brand/isotipo.svg) on a warm dark ground, with the
// wordmark in the UI gradient (#e2c187 -> #8f6f3f, readable on the dark ground) and the tagline.
//   docs/assets/brand/wise-dots-banner.svg   the README banner
//   docs/assets/brand/mark.svg               the small divider mark
// Usage: node docs/brand/tools/build-banner.mjs   (plain SVG, no browser needed)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const out = join(root, "docs/assets/brand");
mkdirSync(out, { recursive: true });

const source = readFileSync(join(root, "docs/brand/isotipo.svg"), "utf8");
const petal = source.match(/<path d="([^"]+)"/)?.[1];
if (!petal) throw new Error("could not read the petal path from docs/brand/isotipo.svg");

const PETAL_TURNS = [
	"",
	"matrix(0,1,-1,0,220.058812,0.065445)",
	"matrix(-1,0,0,-1,218.553928,219.924296)",
	"matrix(0,-1,1,0,-1.504884,218.373399)",
];
const SCALE = "5.891595";

const GRADIENT =
	'<defs><radialGradient id="mark-gold" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(44.991213,-42.591681,42.591681,44.991213,129.374731,87.068737)"><stop offset="0" stop-color="#e2c187"/><stop offset="1" stop-color="#b89c6b"/></radialGradient><linearGradient id="wordmark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2c187"/><stop offset="1" stop-color="#8f6f3f"/></linearGradient></defs>';

/** The mark at `size` px, top-left at (x, y). */
function mark(x, y, size) {
	const petals = PETAL_TURNS.map(
		(t) => `<path d="${petal}" fill="url(#mark-gold)"${t ? ` transform="${t}"` : ""}/>`,
	).join("");
	const dot = `<circle cx="578" cy="657" r="76" fill="#dcbb83" transform="matrix(0.211801,0,0,0.211801,-13.143863,-29.933663)"/>`;
	return `<g transform="translate(${x} ${y}) scale(${size / 1300})"><g transform="matrix(${SCALE},0,0,${SCALE},6.184395,6.523408)">${petals}${dot}</g></g>`;
}

// ---------- Divider mark ----------
writeFileSync(join(out, "mark.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 1300">${GRADIENT}${mark(0, 0, 1300)}</svg>\n`);

// ---------- Banner ----------
const width = 1600;
const height = 400;
const disc = 300;
const discX = 120;
const discY = (height - disc) / 2;
const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
${GRADIENT}
<radialGradient id="disc" cx="50%" cy="40%" r="62%"><stop offset="0" stop-color="#241b0e"/><stop offset="0.75" stop-color="#0b0a07"/></radialGradient>
<rect width="${width}" height="${height}" fill="#14110c"/>
<rect x="0" y="${height - 4}" width="${width}" height="4" fill="url(#wordmark)" opacity="0.6"/>
<circle cx="${discX + disc / 2}" cy="${discY + disc / 2}" r="${disc / 2}" fill="url(#disc)" stroke="rgba(226,193,135,0.25)" stroke-width="3"/>
${mark(discX + 30, discY + 30, disc - 60)}
<text x="${discX + disc + 90}" y="196" font-family="Inter, 'SF Pro Text', system-ui, sans-serif" font-size="104" font-weight="800" letter-spacing="-2" fill="url(#wordmark)">wise dots</text>
<text x="${discX + disc + 94}" y="252" font-family="Inter, 'SF Pro Text', system-ui, sans-serif" font-size="26" font-weight="500" fill="#a89a80">Your assistant, always one key away</text>
</svg>
`;
writeFileSync(join(out, "wise-dots-banner.svg"), banner);
console.log(`wrote ${join(out, "wise-dots-banner.svg")} and ${join(out, "mark.svg")}`);
