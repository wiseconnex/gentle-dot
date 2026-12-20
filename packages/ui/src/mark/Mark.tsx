/**
 * How the mark looks. The states are the same moods the Dot always had
 * (starting, ready, thinking, working, needs you, restarting, offline, and
 * the in-control session), now drawn by the gold 4-petal mark.
 */
export type MarkMood = "idle" | "thinking" | "working" | "needs" | "restarting" | "offline" | "control";

/**
 * The square crop that frames the mark in the Dot's circle: the isotipo's own
 * 1300 × 1300 canvas, so the four petals and the center dot fill the disc.
 */
export const MARK_VIEWBOX = "0 0 1300 1300";

/**
 * The wise dots isotipo (docs/brand/isotipo.svg, from the wise flow brand):
 * four gold petals around a small gold dot. One petal path is drawn four
 * times, rotated a quarter turn around the center each time, filled with a
 * radial gradient from #e2c187 to #b89c6b (the brand's logoGradient).
 */
const PETAL =
	"M219.393,87.514C196.646,111.657 160.144,116.292 131.661,91.756C103.419,65.089 107.108,22.45 132.561,0.666L156.733,24.896C144.23,35.704 141.705,52.765 154.261,65.846C167.016,77.719 184.377,75.548 195.037,63.266L219.393,87.514Z";
const QUARTER = "5.891595";
const PETAL_TURNS = [
	"matrix(1,0,0,1,0,-1.485452)",
	"matrix(0,1,-1,0,220.058812,0.065445)",
	"matrix(-1,0,0,-1,218.553928,219.924296)",
	"matrix(0,-1,1,0,-1.504884,218.373399)",
];

const petals = PETAL_TURNS.map((transform) => (
	<g key={transform} transform={transform}>
		<path d={PETAL} fill="url(#mark-gold)" />
	</g>
));

/**
 * The mark in one inline SVG. The gradient lives in the SVG itself because
 * WebKit (the macOS webview) ignores CSS filters on elements inside an SVG,
 * so the glow sits on the outer `<svg>` box and the fills come along.
 */
export function Mark({ mood }: { mood: MarkMood }) {
	return (
		<span className={`mark mark-${mood}`} aria-hidden="true">
			<svg className="mark-art" viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
				<defs>
					<radialGradient
						id="mark-gold"
						cx="0"
						cy="0"
						r="1"
						gradientUnits="userSpaceOnUse"
						gradientTransform="matrix(44.991213,-42.591681,42.591681,44.991213,129.374731,87.068737)"
					>
						<stop offset="0" stopColor="#e2c187" />
						<stop offset="1" stopColor="#b89c6b" />
					</radialGradient>
				</defs>
				<g transform={`matrix(${QUARTER},0,0,${QUARTER},6.184395,6.523408)`}>
					{petals}
					<g transform="matrix(0.211801,0,0,0.211801,-13.143863,-29.933663)">
						<circle cx="578" cy="657" r="76" fill="#dcbb83" />
					</g>
				</g>
			</svg>
		</span>
	);
}
