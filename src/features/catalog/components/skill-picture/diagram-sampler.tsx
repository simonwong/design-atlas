import type { ReactNode } from "react";

import { Canvas } from "./canvas";

const INK = "#1F2024";
const ACCENT = "#E4572E";
const PALE = "#E9E4D8";
const PAPER = "#FAF8F2";

const line = {
	fill: "none",
	stroke: INK,
	strokeWidth: 3,
	strokeLinecap: "round",
	strokeLinejoin: "round",
} as const;

const HEAT = [
	0.1, 0.2, 0.5, 0.3, 0.15, 0.3, 0.6, 0.9, 0.7, 0.35, 0.2, 0.75, 1, 0.8, 0.4,
	0.1, 0.4, 0.65, 0.45, 0.2,
];

// Each drawing fills a 200 × 160 box. Names are the upstream type names.
const DIAGRAMS: readonly { name: string; drawing: ReactNode }[] = [
	{
		name: "Flowchart",
		drawing: (
			<g {...line}>
				<rect height={36} rx={8} width={76} x={62} y={2} />
				<path d="M100 38V58M100 58L138 86L100 114L62 86Z" fill={PALE} />
				<path d="M62 86H34V122M138 86H166V122" />
				<rect height={36} rx={8} width={68} y={122} />
				<rect
					fill={ACCENT}
					height={36}
					rx={8}
					stroke={ACCENT}
					width={68}
					x={132}
					y={122}
				/>
			</g>
		),
	},
	{
		name: "Sequence",
		drawing: (
			<g {...line}>
				{[24, 100, 176].map((x) => (
					<g key={x}>
						<rect
							fill={PALE}
							height={24}
							rx={5}
							stroke="none"
							width={48}
							x={x - 24}
						/>
						<path d={`M${x} 30V158`} strokeDasharray="2 8" />
					</g>
				))}
				<path d="M24 56H94M86 49L95 56L86 63" />
				<path
					d="M100 90H170M162 83L171 90L162 97"
					stroke={ACCENT}
					strokeWidth={4}
				/>
				<path d="M176 126H30M38 119L29 126L38 133" />
			</g>
		),
	},
	{
		name: "Venn",
		drawing: (
			<g {...line}>
				<circle cx={76} cy={56} fill={PALE} r={52} />
				<circle cx={124} cy={56} r={52} />
				<circle cx={100} cy={104} r={52} />
				<path
					d="M100 52.5A52 52 0 0 1 126 68A52 52 0 0 1 100 101.500A52 52 0 0 1 74 68A52 52 0 0 1 100 52.500Z"
					fill={ACCENT}
					stroke="none"
				/>
			</g>
		),
	},
	{
		name: "Sankey",
		drawing: (
			<g fill="none">
				<path d="M10 34C90 34 110 24 190 24" stroke={ACCENT} strokeWidth={42} />
				<path
					d="M10 74C90 74 110 88 190 88"
					opacity={0.35}
					stroke={INK}
					strokeWidth={34}
				/>
				<path
					d="M10 122C90 122 110 138 190 138"
					stroke="#CFC7B4"
					strokeWidth={36}
				/>
				<path
					d="M5 12V140M195 2V158"
					stroke={INK}
					strokeLinecap="round"
					strokeWidth={8}
				/>
			</g>
		),
	},
	{
		name: "Tree",
		drawing: (
			<g {...line}>
				<path d="M100 32V62M38 62H162M38 62V84M100 62V84M162 62V84M14 128V108H62V128" />
				<circle cx={100} cy={18} fill={ACCENT} r={16} stroke={ACCENT} />
				{[38, 100, 162].map((x) => (
					<circle cx={x} cy={97} fill={PALE} key={x} r={13} />
				))}
				<circle cx={14} cy={142} fill={PAPER} r={13} />
				<circle cx={62} cy={142} fill={PAPER} r={13} />
			</g>
		),
	},
	{
		name: "Quadrant",
		drawing: (
			<g {...line}>
				<rect fill={PALE} height={76} stroke="none" width={96} x={104} />
				<path d="M100 0V160M0 80H200" />
				<g fill={INK} stroke="none">
					<circle cx={44} cy={40} r={8} />
					<circle cx={66} cy={118} r={8} />
					<circle cx={148} cy={126} r={8} />
					<circle cx={128} cy={54} r={8} />
					<circle cx={166} cy={28} fill={ACCENT} r={13} />
				</g>
			</g>
		),
	},
	{
		name: "Gantt",
		drawing: (
			<>
				<path
					d="M50 0V160M100 0V160M150 0V160"
					fill="none"
					stroke={PALE}
					strokeWidth={3}
				/>
				<g>
					<rect fill={INK} height={22} rx={6} width={84} y={6} />
					<rect fill="#CFC7B4" height={22} rx={6} width={70} x={50} y={46} />
					<rect fill={ACCENT} height={22} rx={6} width={92} x={86} y={88} />
					<rect fill={INK} height={22} rx={6} width={48} x={152} y={130} />
				</g>
			</>
		),
	},
	{
		name: "Radar",
		drawing: (
			<g {...line}>
				<path d="M100 2L174 56L146 143H54L26 56Z" stroke="#CFC7B4" />
				<path d="M100 42L136 68L122 111H78L64 68Z" stroke="#CFC7B4" />
				<path
					d="M100 82V2M100 82L174 56M100 82L146 143M100 82L54 143M100 82L26 56"
					stroke="#CFC7B4"
				/>
				<path
					d="M100 18L152 64L116 104L66 128L58 68Z"
					fill={ACCENT}
					fillOpacity={0.22}
					stroke={ACCENT}
					strokeWidth={4}
				/>
			</g>
		),
	},
	{
		name: "Treemap",
		drawing: (
			<>
				<rect fill={ACCENT} height={158} rx={4} width={94} />
				<rect fill={INK} height={86} rx={4} width={100} x={100} />
				<rect fill="#CFC7B4" height={66} rx={4} width={56} x={100} y={92} />
				<rect fill={PALE} height={30} rx={4} width={38} x={162} y={92} />
				<rect fill="#A8A08C" height={30} rx={4} width={38} x={162} y={128} />
			</>
		),
	},
	{
		name: "Pyramid",
		drawing: (
			<>
				<path d="M100 0L126 44H74Z" fill={ACCENT} />
				<path d="M71 50H129L155 94H45Z" fill={INK} />
				<path d="M42 100H158L194 158H6Z" fill="#CFC7B4" />
			</>
		),
	},
	{
		name: "Timeline",
		drawing: (
			<g {...line}>
				<path d="M0 80H200" />
				<path d="M30 80V48M80 80V114M134 80V40M180 80V108" />
				<g stroke="none">
					<rect fill={PALE} height={30} rx={5} width={60} y={16} />
					<rect fill={PALE} height={30} rx={5} width={62} x={49} y={116} />
					<rect fill={ACCENT} height={34} rx={5} width={66} x={101} y={4} />
					<rect fill={PALE} height={30} rx={5} width={46} x={154} y={110} />
				</g>
				{[30, 80, 180].map((x) => (
					<circle cx={x} cy={80} fill={PAPER} key={x} r={8} />
				))}
				<circle cx={134} cy={80} fill={ACCENT} r={9} stroke={ACCENT} />
			</g>
		),
	},
	{
		name: "Heatmap",
		drawing: HEAT.map((value, index) => (
			<rect
				fill={ACCENT}
				fillOpacity={value}
				height={35}
				// oxlint-disable-next-line react/no-array-index-key -- a fixed grid
				key={index}
				rx={4}
				width={35}
				x={(index % 5) * 41}
				y={Math.floor(index / 5) * 41}
			/>
		)),
	},
];

export function DiagramSampler() {
	return (
		<Canvas
			background={PAPER}
			label="Twelve small diagrams: flowchart, sequence, Venn, Sankey, tree, quadrant, Gantt, radar, treemap, pyramid, timeline and heatmap"
		>
			<path
				d="M300 0V900M600 0V900M900 0V900M0 300H1200M0 600H1200"
				stroke={PALE}
				strokeWidth={2}
			/>
			{DIAGRAMS.map(({ drawing, name }, index) => (
				<g
					key={name}
					transform={`translate(${(index % 4) * 300} ${Math.floor(index / 4) * 300})`}
				>
					<g transform="translate(50 38)">{drawing}</g>
					<text
						fill={INK}
						fontSize={26}
						fontWeight={600}
						letterSpacing={-0.5}
						textAnchor="middle"
						x={150}
						y={258}
					>
						{name}
					</text>
				</g>
			))}
		</Canvas>
	);
}
