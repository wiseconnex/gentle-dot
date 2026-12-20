import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("ui test environment", () => {
	it("renders React into jsdom", () => {
		render(<p>wise dots</p>);
		expect(screen.getByText("wise dots")).toBeInTheDocument();
	});
});
