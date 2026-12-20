import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@testing-library/react";
import type { AgentState } from "@wise-dots/protocol";
import { describe, expect, it, vi } from "vitest";
import { DotSurface } from "../src/components/DotSurface.tsx";
import { MARK_VIEWBOX } from "../src/mark/Mark.tsx";

function setup(agentState: AgentState = "idle", connected = true) {
	const toggle = vi.fn();
	const startDrag = vi.fn();
	render(<DotSurface agentState={agentState} connected={connected} toggle={toggle} startDrag={startDrag} />);
	return { toggle, startDrag, dot: screen.getByRole("button") };
}

describe("DotSurface", () => {
	it("opens the panel on click", () => {
		const { toggle, startDrag, dot } = setup();
		fireEvent.pointerDown(dot, { clientX: 10, clientY: 10, button: 0 });
		fireEvent.pointerUp(dot, { clientX: 11, clientY: 10, button: 0 });
		expect(toggle).toHaveBeenCalledTimes(1);
		expect(startDrag).not.toHaveBeenCalled();
	});

	it("drags instead of opening when the pointer moves", () => {
		const { toggle, startDrag, dot } = setup();
		fireEvent.pointerDown(dot, { clientX: 10, clientY: 10, button: 0 });
		fireEvent.pointerMove(dot, { clientX: 20, clientY: 18, button: 0 });
		fireEvent.pointerUp(dot, { clientX: 20, clientY: 18, button: 0 });
		expect(startDrag).toHaveBeenCalledTimes(1);
		expect(toggle).not.toHaveBeenCalled();
	});

	it("opens from the keyboard", () => {
		const { toggle, dot } = setup();
		fireEvent.keyDown(dot, { key: "Enter" });
		expect(toggle).toHaveBeenCalledTimes(1);
	});

	it("shows the state and a badge when the assistant needs the user", () => {
		const { dot } = setup("needs_you");
		expect(dot).toHaveAccessibleName("wise dots: needs your answer");
		expect(dot).toHaveClass("dot-needs_you");
		// The badge sits on the circle's edge, outside the disc.
		expect(dot.querySelector(":scope > .dot-badge")).toHaveTextContent("!");
	});

	it("shows the gold mark inside the dark disc", () => {
		const { dot } = setup();
		const mark = dot.querySelector(":scope > .dot-disc > .mark");
		expect(mark).not.toBeNull();
		expect(dot.querySelector(".dot-disc")).toHaveAttribute("aria-hidden", "true");
		expect(mark).toHaveAttribute("aria-hidden", "true");

		// One SVG layer, carrying the isotipo's four gold petals and center dot.
		const svg = mark?.querySelector(":scope > svg");
		expect(svg).toHaveClass("mark-art");
		expect(svg).toHaveAttribute("viewBox", MARK_VIEWBOX);
		expect(mark?.querySelectorAll("svg path")).toHaveLength(4);
		expect(mark?.querySelectorAll("svg circle")).toHaveLength(1);
		// The brand gradient fills the petals (docs/brand/isotipo.svg).
		for (const path of mark?.querySelectorAll("svg path") ?? []) {
			expect(path).toHaveAttribute("fill", "url(#mark-gold)");
		}
	});

	it("frames the whole mark inside the circle", () => {
		setup();
		const [, , width, height] = MARK_VIEWBOX.split(" ").map(Number) as [number, number, number, number];
		expect(width).toBe(height);
		const svg = document.querySelector(".mark-art");
		expect(svg).not.toBeNull();
	});

	it("keeps the Dot surface the same size as its window", () => {
		const read = (relative: string) =>
			readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
		const rule = read("../src/styles.css").match(/\n\.dot \{([^}]*)\}/)?.[1] ?? "";
		const window = read("../../../apps/desktop/src-tauri/src/shell.rs").match(
			/const DOT_SIZE: \(f64, f64\) = \(([\d.]+), ([\d.]+)\)/,
		);
		expect(window?.slice(1).map(Number)).toEqual([72, 72]);
		expect(rule).toMatch(/\twidth: 72px;/);
		expect(rule).toMatch(/\theight: 72px;/);
	});

	it.each<[AgentState, string, string]>([
		["starting", "mark-restarting", "starting"],
		["idle", "mark-idle", "ready"],
		["thinking", "mark-thinking", "thinking"],
		["working", "mark-working", "working"],
		["needs_you", "mark-needs", "needs your answer"],
		["restarting", "mark-restarting", "restarting"],
		["error", "mark-offline", "unavailable"],
	])("renders %s as %s", (state, mood, label) => {
		const { dot } = setup(state);
		expect(dot).toHaveAccessibleName(`wise dots: ${label}`);
		expect(dot).toHaveClass(`dot-${state}`);
		expect(dot.querySelector(".mark")).toHaveClass(mood);
		if (state !== "needs_you") expect(screen.queryByText("!")).toBeNull();
	});

	it("names the PC while controlling Windows", () => {
		const agent = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Windows NT 10.0");
		render(<DotSurface agentState="working" connected toggle={vi.fn()} startDrag={vi.fn()} inControl yolo />);
		expect(screen.getByRole("button")).toHaveAccessibleName("wise dots: controlling your PC, yolo mode on");
		agent.mockRestore();
	});

	it("shows a restarting mark while disconnected", () => {
		const { dot } = setup("working", false);
		expect(dot).toHaveAccessibleName("wise dots: restarting");
		expect(dot.querySelector(".mark")).toHaveClass("mark-restarting");
	});
});
