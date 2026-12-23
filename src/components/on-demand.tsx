import { Component, lazy, Suspense } from "react";
import type { ComponentType, LazyExoticComponent, ReactNode } from "react";

interface OnDemandProps<Props extends object> {
	// `() => import("./module")`, with the component as default export.
	load: () => Promise<{ default: ComponentType<Props> }>;
	viewProps: Props;
	// Shown when the chunk or its render fails. `retry` starts a new request:
	// React.lazy would keep the rejected one forever.
	renderError: (retry: () => void) => ReactNode;
}

interface OnDemandState<Props extends object> {
	View: LazyExoticComponent<ComponentType<Props>>;
	failed: boolean;
}

// A component loaded when it is first rendered. A failure stays inside: the
// page around it keeps working.
export class OnDemand<Props extends object> extends Component<
	OnDemandProps<Props>,
	OnDemandState<Props>
> {
	static getDerivedStateFromError() {
		return { failed: true };
	}

	constructor(props: OnDemandProps<Props>) {
		super(props);
		this.state = { View: lazy(props.load), failed: false };
	}

	private readonly retry = () => {
		const { load } = this.props;
		// oxlint-disable-next-line react/no-set-state -- error boundaries must be classes
		this.setState({ View: lazy(load), failed: false });
	};

	render() {
		const { renderError, viewProps } = this.props;
		const { failed, View } = this.state;
		if (failed) {
			return renderError(this.retry);
		}
		return (
			<Suspense fallback={null}>
				<View {...viewProps} />
			</Suspense>
		);
	}
}

// Starts a download early. A failure here is silent, because opening the
// component asks again.
export async function preload(load: () => Promise<unknown>): Promise<void> {
	try {
		await load();
	} catch {
		// Reported when the component is opened.
	}
}
