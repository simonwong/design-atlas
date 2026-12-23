import { Canvas } from "./canvas";

type Palette = readonly [
	product: string,
	background: string,
	foreground: string,
	primary: string,
	secondary: string,
	accent: string,
];

// Rows of src/ui-ux-pro-max/data/colors.csv in the upstream repository.
const PALETTES: readonly Palette[] = [
	["SaaS (General)", "#F8FAFC", "#1E293B", "#2563EB", "#3B82F6", "#EA580C"],
	[
		"Financial Dashboard",
		"#020617",
		"#F8FAFC",
		"#0F172A",
		"#1E293B",
		"#22C55E",
	],
	["Bakery/Cafe", "#FEF3C7", "#78350F", "#92400E", "#B45309", "#92400E"],
	["Creative Agency", "#FDF2F8", "#831843", "#EC4899", "#F472B6", "#0891B2"],
	["Gaming", "#0F0F23", "#E2E8F0", "#7C3AED", "#A78BFA", "#F43F5E"],
	["Healthcare App", "#ECFEFF", "#164E63", "#0891B2", "#22D3EE", "#059669"],
	["Magazine/Blog", "#FAFAFA", "#09090B", "#18181B", "#3F3F46", "#EC4899"],
	["Fintech/Crypto", "#0F172A", "#F8FAFC", "#F59E0B", "#FBBF24", "#8B5CF6"],
	["Mental Health App", "#FAF5FF", "#4C1D95", "#8B5CF6", "#C4B5FD", "#059669"],
	["Pet Tech App", "#FFF7ED", "#9A3412", "#F97316", "#FB923C", "#2563EB"],
	["Podcast Platform", "#0F0F23", "#F8FAFC", "#1E1B4B", "#312E81", "#F97316"],
	["Productivity Tool", "#F0FDFA", "#134E4A", "#0D9488", "#14B8A6", "#EA580C"],
	["Social Media App", "#FFF1F2", "#881337", "#E11D48", "#FB7185", "#2563EB"],
	["Fitness/Gym App", "#1F2937", "#F8FAFC", "#F97316", "#FB923C", "#22C55E"],
	["Airline", "#EFF6FF", "#1E40AF", "#1E3A8A", "#3B82F6", "#EA580C"],
	["Music Streaming", "#0F0F23", "#F8FAFC", "#1E1B4B", "#4338CA", "#22C55E"],
];

const WIDTH = 300;
const HEIGHT = 225;

export function PaletteWall() {
	return (
		<Canvas
			background="#F8FAFC"
			label="Sixteen color palettes, each on a tile with the product type it is for"
		>
			{PALETTES.map(
				(
					[product, background, foreground, primary, secondary, accent],
					index
				) => (
					<g
						key={product}
						transform={`translate(${(index % 4) * WIDTH} ${Math.floor(index / 4) * HEIGHT})`}
					>
						{/* One pixel over, or neighbors leave a hairline between them. */}
						<rect fill={background} height={HEIGHT + 1} width={WIDTH + 1} />
						<text
							fill={foreground}
							fontSize={25}
							fontWeight={600}
							letterSpacing={-0.4}
							x={26}
							y={50}
						>
							{product}
						</text>
						<g fill={foreground}>
							<rect
								height={8}
								opacity={0.32}
								rx={4}
								width={188}
								x={26}
								y={76}
							/>
							<rect height={8} opacity={0.2} rx={4} width={132} x={26} y={96} />
						</g>
						<rect
							fill={primary}
							height={46}
							rx={12}
							stroke={foreground}
							strokeOpacity={0.18}
							width={118}
							x={26}
							y={150}
						/>
						<circle cx={184} cy={173} fill={secondary} r={23} />
						<circle cx={240} cy={173} fill={accent} r={23} />
					</g>
				)
			)}
		</Canvas>
	);
}
