import { Canvas } from "./canvas";

type Curve = readonly [number, number, number, number];

// The custom curves in skills/emil-design-eng/SKILL.md.
const EASINGS: readonly { name: string; curve: Curve; color: string }[] = [
	{ name: "--ease-out", curve: [0.23, 1, 0.32, 1], color: "#FFD43B" },
	{ name: "--ease-in-out", curve: [0.77, 0, 0.175, 1], color: "#7C9CFF" },
	{ name: "--ease-drawer", curve: [0.32, 0.72, 0, 1], color: "#FF8A5C" },
];

const STEPS = 13;
const TRACK = { x: 346, width: 704, size: 88 };
const GRAPH = 152;

function bezier(a: number, b: number, t: number): number {
	return 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
}

// Progress of the animation when `time` of its duration has passed.
function progressAt([x1, y1, x2, y2]: Curve, time: number): number {
	let low = 0;
	let high = 1;
	for (let step = 0; step < 30; step += 1) {
		const middle = (low + high) / 2;
		if (bezier(x1, x2, middle) < time) {
			low = middle;
		} else {
			high = middle;
		}
	}
	return bezier(y1, y2, low);
}

const rows = EASINGS.map(({ curve, ...easing }) => {
	const [x1, y1, x2, y2] = curve.map((value) => value * GRAPH);
	return {
		...easing,
		value: `cubic-bezier(${curve.join(", ")})`,
		path: `M0 ${GRAPH}C${x1} ${GRAPH - (y1 ?? 0)} ${x2} ${GRAPH - (y2 ?? 0)} ${GRAPH} 0`,
		// Rounded, so the server and the browser print the same number.
		positions: Array.from({ length: STEPS }, (_, step) =>
			Math.round(progressAt(curve, step / (STEPS - 1)) * TRACK.width)
		),
	};
});

export function EasingStrobe() {
	return (
		<Canvas
			background="#141416"
			label="Three easing curves, each with a square shown at equal steps of time as it moves"
		>
			{rows.map(({ color, name, path, positions, value }, row) => (
				<g key={name} transform={`translate(0 ${row * 300})`}>
					{row > 0 ? <rect fill="#2B2B30" height={2} width={1200} /> : null}
					<g transform="translate(76 84)">
						<path
							d={`M0 0V${GRAPH}H${GRAPH}`}
							fill="none"
							stroke="#4A4A52"
							strokeWidth={2}
						/>
						<path
							d={path}
							fill="none"
							stroke={color}
							strokeLinecap="round"
							strokeWidth={6}
						/>
					</g>
					<g className="font-mono" fontSize={25}>
						<text fill="#FFFFFF" x={TRACK.x} y={102}>
							{name}
						</text>
						<text
							fill="#A3A3AD"
							fontSize={21}
							textAnchor="end"
							x={TRACK.x + TRACK.width + TRACK.size}
							y={102}
						>
							{value}
						</text>
					</g>
					{positions.map((position, step) => (
						<rect
							fill={color}
							height={TRACK.size}
							// oxlint-disable-next-line react/no-array-index-key -- a fixed list, and two steps can share a position
							key={step}
							opacity={
								step === STEPS - 1
									? 1
									: Number((0.07 + step * 0.018).toFixed(3))
							}
							rx={22}
							stroke={color}
							strokeOpacity={0.9}
							strokeWidth={2}
							width={TRACK.size}
							x={TRACK.x + position}
							y={142}
						/>
					))}
				</g>
			))}
		</Canvas>
	);
}
