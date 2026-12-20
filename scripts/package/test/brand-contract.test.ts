// Contract checks for the wise dots brand layer: the shipped palette, the tray glyph source
// pointer, and the DPAPI folder the docs name must match what the app actually uses.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const source = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");

it("uses all four wise flow gold palette colors in the shipped brand", () => {
	const brand = [
		"packages/ui/src/styles.css",
		"packages/ui/src/mark/Mark.tsx",
		"docs/assets/brand/wise-dots-banner.svg",
	]
		.map(source)
		.join("\n");
	for (const color of ["#e2c187", "#8f6f3f", "#b89c6b", "#6d5529"]) expect(brand).toContain(color);
	expect(brand).not.toMatch(/#ff2d7a|#f095c8/i);
});

it("points the tray comment at the shipping mark and documents the DPAPI folder the app uses", () => {
	expect(source("apps/desktop/src-tauri/src/status.rs")).not.toContain("rose-glyph.svg");
	const design = source("docs/design.md");
	expect(design).toContain("%LOCALAPPDATA%\\com.wiseconnex.wisedots.connectors");
	expect(design).not.toContain("DPAPI-protected envelope under `%LOCALAPPDATA%\\wise dots`");
});

const trayHash = (path: string) =>
	createHash("sha256")
		.update(readFileSync(new URL(`../../../${path}`, import.meta.url)))
		.digest("hex");

it("renders four distinct tray states on macOS and Linux (ready, working ring, needs-you badge, unavailable dimmed)", () => {
	const states = ["ready", "working", "needs-you", "unavailable"];
	for (const dir of ["apps/desktop/src-tauri/icons/tray", "apps/desktop/src-tauri/icons/tray/linux"]) {
		const hashes = states.map((name) => trayHash(`${dir}/${name}.png`));
		expect(new Set(hashes).size, `${dir}: every tray state must be distinct`).toBe(states.length);
	}
	// The badge and its knockout mask live in the mark's own 1300-unit canvas; the
	// old 18-unit rect made the needs-you tray render blank.
	const script = source("apps/desktop/scripts/make-icon.mjs");
	expect(script).toContain('<rect width="1300" height="1300" fill="#fff"/>');
	const badge = script.match(/const BADGE = \{ cx: (\d+), cy: (\d+), r: (\d+), gap: (\d+) \}/);
	expect(badge).not.toBeNull();
	if (badge === null) throw new Error("BADGE constant missing from make-icon.mjs");
	const [cx, cy, r, gap] = badge.slice(1).map(Number);
	expect(cx - r - gap).toBeGreaterThanOrEqual(55);
	expect(cy - r - gap).toBeGreaterThanOrEqual(55);
	expect(cx + r + gap).toBeLessThanOrEqual(1245);
	expect(cy + r + gap).toBeLessThanOrEqual(1245);
});

it("keeps the Windows DPAPI folder in sync with the implementation", () => {
	const root = "apps/desktop/src-tauri/src/secure_store";
	const service = source(`${root}/mod.rs`).match(/^pub const SERVICE: &str = "([^"]+)";/m)?.[1];
	expect(service).toBe("com.wiseconnex.wisedots.connectors");
	expect(source(`${root}/windows.rs`)).toContain("local_app_data()?.join(SERVICE)");
	for (const path of ["docs/design.md", "docs/install.md"]) {
		expect(source(path)).toContain(`%LOCALAPPDATA%\\${service}`);
	}
});
