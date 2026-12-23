import type { ReactNode } from "react";

import { Canvas } from "./canvas";

interface Poster {
	// Folder name in skills/taste-skill/subskills upstream.
	name: string;
	background: string;
	ink: string;
	art: ReactNode;
}

const WIDTH = 240;
const HEIGHT = 450;

const BARS = [38, 74, 120, 58, 164, 210, 132, 88, 176, 112, 52, 26];
const INDEX_LINES = [0, 1, 2, 3, 4, 5, 6];

// One small poster for each direction. All coordinates are in a 240 × 450 box,
// with the name at the bottom.
const POSTERS: readonly Poster[] = [
	{
		name: "Type",
		background: "#F2F0EA",
		ink: "#111111",
		art: (
			<text
				fill="#111111"
				fontSize={360}
				fontWeight={700}
				letterSpacing={-24}
				x={18}
				y={262}
			>
				g
			</text>
		),
	},
	{
		name: "Print",
		background: "#FBF3DF",
		ink: "#1D2A6B",
		art: (
			<g style={{ mixBlendMode: "multiply" }}>
				<circle cx={96} cy={150} fill="#F2503B" r={84} />
				<circle
					cx={150}
					cy={222}
					fill="#2B49D8"
					r={84}
					style={{ mixBlendMode: "multiply" }}
				/>
			</g>
		),
	},
	{
		name: "Signal",
		background: "#0E1512",
		ink: "#C8F560",
		art: (
			<g fill="#C8F560">
				{BARS.map((height, index) => (
					<rect
						height={height}
						key={height}
						rx={5}
						width={10}
						x={27 + index * 16}
						y={186 - height / 2}
					/>
				))}
			</g>
		),
	},
	{
		name: "Space",
		background: "#D9CFC0",
		ink: "#3A2E22",
		art: (
			<>
				<path d="M0 0H240V330H0Z" fill="#C9BCA8" />
				<path d="M0 0L78 74V246L0 330Z" fill="#B3A48D" />
				<path d="M240 0L162 74V246L240 330Z" fill="#E9E1D4" />
				<path d="M0 330L78 246H162L240 330Z" fill="#8F7E66" />
				<path d="M100 112H140V246H100Z" fill="#FFF6E2" />
				<path d="M100 246H140L176 330H78Z" fill="#E8D7B4" />
			</>
		),
	},
	{
		name: "Character",
		background: "#FF9F43",
		ink: "#3B1C04",
		art: (
			<>
				<path d="M28 340V196A92 92 0 0 1 212 196V340Z" fill="#3B1C04" />
				<circle cx={88} cy={196} fill="#FFFFFF" r={25} />
				<circle cx={152} cy={196} fill="#FFFFFF" r={25} />
				<circle cx={98} cy={190} fill="#3B1C04" r={11} />
				<circle cx={162} cy={190} fill="#3B1C04" r={11} />
				<path
					d="M98 258Q120 280 142 258"
					fill="none"
					stroke="#FF9F43"
					strokeLinecap="round"
					strokeWidth={8}
				/>
			</>
		),
	},
	{
		name: "Photographic",
		background: "#17324D",
		ink: "#FFE9C9",
		art: (
			<>
				<rect fill="#F0955A" height={150} width={240} />
				<rect fill="#F6B27C" height={64} width={240} y={150} />
				<circle cx={156} cy={166} fill="#FFF0D2" r={46} />
				<path d="M0 214L46 168L92 206L148 150L240 216V450H0Z" fill="#17324D" />
				<path d="M0 250L70 214L150 262L240 226V450H0Z" fill="#0F2337" />
			</>
		),
	},
	{
		name: "Index",
		background: "#FFFFFF",
		ink: "#111111",
		art: (
			<g fontSize={25} fontWeight={600} letterSpacing={-0.6}>
				{INDEX_LINES.map((line) => (
					<g key={line} transform={`translate(0 ${56 + line * 46})`}>
						<rect
							fill={line === 2 ? "#E5311D" : "#111111"}
							height={line === 2 ? 26 : 18}
							rx={2}
							width={[104, 72, 132, 88, 116, 64, 96][line]}
							x={24}
							y={line === 2 ? -20 : -16}
						/>
						<text
							fill={line === 2 ? "#E5311D" : "#8A8A84"}
							textAnchor="end"
							x={216}
						>
							{line + 1}
						</text>
						<rect fill="#DCDCD6" height={1.5} width={192} x={24} y={14} />
					</g>
				))}
			</g>
		),
	},
	{
		name: "Objects",
		background: "#E4DDF7",
		ink: "#2C1B57",
		art: (
			<>
				<defs>
					<radialGradient cx="0.35" cy="0.28" id="taste-ball" r="0.8">
						<stop offset="0" stopColor="#FFFFFF" />
						<stop offset="0.35" stopColor="#A98BF0" />
						<stop offset="1" stopColor="#3E2590" />
					</radialGradient>
				</defs>
				<ellipse cx={128} cy={300} fill="#A796D8" rx={82} ry={14} />
				<circle cx={120} cy={196} fill="url(#taste-ball)" r={92} />
			</>
		),
	},
	{
		name: "Operations",
		background: "#F1F4F1",
		ink: "#12372A",
		art: (
			<>
				{[0, 1, 2, 3, 4, 5].map((row) => (
					<rect
						fill="#D5DED7"
						height={1.5}
						key={row}
						width={192}
						x={24}
						y={52 + row * 54}
					/>
				))}
				<rect fill="#2F7D5B" height={34} rx={6} width={92} x={24} y={62} />
				<rect fill="#A9CDB8" height={34} rx={6} width={76} x={122} y={116} />
				<rect fill="#2F7D5B" height={34} rx={6} width={70} x={24} y={170} />
				<rect fill="#D9482B" height={34} rx={6} width={86} x={84} y={170} />
				<rect fill="#A9CDB8" height={34} rx={6} width={118} x={54} y={224} />
				<rect fill="#2F7D5B" height={34} rx={6} width={62} x={154} y={278} />
			</>
		),
	},
	{
		name: "Workspace",
		background: "#2338E0",
		ink: "#FFFFFF",
		art: (
			<>
				<rect fill="#FFFFFF" height={244} rx={14} width={250} x={26} y={66} />
				<rect fill="#E9ECFF" height={244} width={62} x={40} y={66} />
				<rect fill="#E9ECFF" height={244} rx={14} width={40} x={26} y={66} />
				<rect fill="#2338E0" height={14} rx={4} width={44} x={40} y={92} />
				<rect fill="#B9C1F6" height={14} rx={4} width={44} x={40} y={118} />
				<rect fill="#B9C1F6" height={14} rx={4} width={34} x={40} y={144} />
				<rect fill="#111111" height={20} rx={4} width={84} x={122} y={92} />
				<rect fill="#D6D9E8" height={10} rx={4} width={118} x={122} y={128} />
				<rect fill="#D6D9E8" height={10} rx={4} width={118} x={122} y={148} />
				<rect
					fill="none"
					height={96}
					rx={8}
					stroke="#2338E0"
					strokeWidth={4}
					width={140}
					x={122}
					y={182}
				/>
			</>
		),
	},
];

export function StylePosters() {
	return (
		<Canvas
			background="#111111"
			label="Ten small posters, one for each style direction in the pack"
		>
			{POSTERS.map(({ art, background, ink, name }, index) => (
				// A nested <svg> clips its drawing to its own box.
				<svg
					height={HEIGHT}
					key={name}
					width={WIDTH}
					x={(index % 5) * WIDTH}
					y={Math.floor(index / 5) * HEIGHT}
				>
					<rect fill={background} height={HEIGHT} width={WIDTH} />
					{art}
					<text
						fill={ink}
						fontSize={29}
						fontWeight={600}
						letterSpacing={-0.7}
						x={24}
						y={414}
					>
						{name}
					</text>
				</svg>
			))}
		</Canvas>
	);
}
