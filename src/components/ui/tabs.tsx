import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";

import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

// Hairline tab strip; it scrolls sideways when the tabs do not fit.
function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
	return (
		<TabsPrimitive.List
			className={cn(
				"flex gap-6 overflow-x-auto overscroll-x-contain border-b border-border",
				className
			)}
			data-slot="tabs-list"
			{...props}
		/>
	);
}

// The active tab gets a 2px cobalt rule. The focus outline sits inside,
// because the scrolling strip would clip it.
function TabsTab({ className, ...props }: TabsPrimitive.Tab.Props) {
	return (
		<TabsPrimitive.Tab
			className={cn(
				"h-11 shrink-0 border-b-2 border-transparent text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:-outline-offset-2 active:text-foreground data-active:border-accent-ink data-active:text-foreground",
				className
			)}
			data-slot="tabs-tab"
			{...props}
		/>
	);
}

function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props) {
	return (
		<TabsPrimitive.Panel
			className={cn(className)}
			data-slot="tabs-panel"
			{...props}
		/>
	);
}

export { Tabs, TabsList, TabsPanel, TabsTab };
