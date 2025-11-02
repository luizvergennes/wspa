import Loader from "@/components/loader";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/lib/query-provider";
import { Navigation } from "@/components/layout/Navigation";
import { ConnectionStatus } from "@/components/layout/ConnectionStatus";
import {
	HeadContent,
	Outlet,
	createRootRouteWithContext,
	useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import "../index.css";

export interface RouterAppContext {}

export const Route = createRootRouteWithContext<RouterAppContext>()({
	component: RootComponent,
	head: () => ({
		meta: [
			{
				title: "WSPA - Web Server Performance Analysis",
			},
			{
				name: "description",
				content: "Benchmark and analyze web server performance with real-time monitoring and detailed analytics",
			},
		],
		links: [
			{
				rel: "icon",
				href: "/favicon.ico",
			},
		],
	}),
});

function RootComponent() {
	const isFetching = useRouterState({
		select: (s) => s.isLoading,
	});

	return (
		<>
			<HeadContent />
			<QueryProvider>
				<ThemeProvider
					attribute="class"
					defaultTheme="dark"
					disableTransitionOnChange
					storageKey="wspa-ui-theme"
				>
					<div className="grid grid-rows-[auto_auto_1fr] h-svh">
						{/* Header with Navigation and Connection Status */}
						<header className="border-b">
							<div className="container mx-auto flex items-center justify-between px-4 py-2">
								<div className="flex-1">
									<Navigation />
								</div>
								<ConnectionStatus />
							</div>
						</header>

						{/* Main Content */}
						<main className="overflow-auto">
							{isFetching ? <Loader /> : <Outlet />}
						</main>
					</div>
					<Toaster richColors />
				</ThemeProvider>
			</QueryProvider>
			<TanStackRouterDevtools position="bottom-left" />
		</>
	);
}
