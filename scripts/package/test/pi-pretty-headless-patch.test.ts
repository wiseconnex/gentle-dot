// Regression guard for the OOM fix: wise dots runs the engine in headless RPC mode, where
// pi-pretty's FFF indexer must never start (it climbed to the home git repo and leaked).
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");

it("patches pi-pretty so the FFF indexer never starts in headless sessions", () => {
	const patch = readdirSync(new URL("../../../patches", import.meta.url)).find((name) =>
		name.startsWith("@heyhuynhgiabuu__pi-pretty@"),
	);
	expect(patch).toBeDefined();
	const text = read(`patches/${patch}`);
	expect(text).toContain('ctx.mode !== "tui"');
	expect(text).toContain("fffService");
	// gentle-pi imports the package by name, so the compiled dist entry is what
	// actually runs; the patch must cover both.
	expect(text).toContain("diff --git a/dist/index.js b/dist/index.js");
	expect(text).toContain("diff --git a/src/index.ts b/src/index.ts");
	expect(read("pnpm-workspace.yaml")).toContain("@heyhuynhgiabuu/pi-pretty@0.6.27");
});
