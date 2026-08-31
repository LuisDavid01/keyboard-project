import {
	HeadContent,
	Outlet,
	Scripts,
	createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { CartProvider } from '#/context/cart-context'
import { QueryClientProvider } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { TooltipProvider } from "@/components/ui/tooltip"

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import appCss from '../styles.css?url'
import { NotFound } from '#/components/not-found'

interface MyRouterContext {
	queryClient: QueryClient
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [

			{
				charSet: 'utf-8',
			},
			{
				name: 'viewport',
				content: 'width=device-width, initial-scale=1',
			},
			{
				title: 'The Keyboard Vault',
			},
		],
		links: [
			{ rel: "icon", href: "/favicon.ico", type:"image/x-icon" },
			{
				rel: 'stylesheet',
				href: appCss,
			},
		],
	}),
	notFoundComponent: NotFound,
	component: RouteComponent,
	shellComponent: RootDocument,
})

function RouteComponent() {
	const { queryClient } = Route.useRouteContext()
	return (
		<QueryClientProvider client={queryClient}>
			<Outlet />
		</QueryClientProvider>
	)
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<HeadContent />
				<meta name="description" content="Tienda de teclados mecanicos personalizados en Costa Rica" />
				<link rel="preconnect" href="https://challenges.cloudflare.com" />
				<script
					src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
					async
					defer
				></script>
			</head>
			<body className="font-sans antialiased bg-background">
				<TooltipProvider>
					<Toaster />
					<CartProvider>
						{children}
					</CartProvider>
					<TanStackDevtools
						config={{
							position: 'bottom-right',
						}}
						plugins={[
							{
								name: 'Tanstack Router',
								render: <TanStackRouterDevtoolsPanel />,
							},
							TanStackQueryDevtools,
						]}
					/>
					<Scripts />
				</TooltipProvider>
			</body>
		</html>
	)
}
