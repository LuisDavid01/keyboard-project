import * as React from "react"

import { NavMain } from "#/components/nav-main.tsx"
import { NavUser } from "#/components/nav-user.tsx"
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx"
import { IconTerminal2, IconRobot, IconBook, IconCommand, IconCategory } from "@tabler/icons-react"
import { authClient } from "#/lib/auth-client"
import { Link } from "@tanstack/react-router"

const data = {
	navMain: [
		{
			title: "Categorías",
			url: "/panel/categories",
			icon: (
				<IconCategory
				/>
			),
			items: [
				{
					title: "Todas",
					url: "/panel/categories",
				},
			],
		},
		{
			title: "Productos",
			url: "/panel/products",
			icon: (
				<IconTerminal2
				/>
			),
			isActive: true,
			items: [
				{
					title: "Todos",
					url: "/panel/products",
				},
			],
		},
		{
			title: "Ordenes",
			url: "/panel/orders",
			icon: (
				<IconRobot
				/>
			),
			items: [
				{
					title: "Todas",
					url: "/panel/orders",
				},
				{
					title: "Crear orden",
					url: "/panel/orders/new",
				},
				{
					title: "Pendientes",
					url: "/panel/orders",
				},
				{
					title: "En transito",
					url: "/panel/orders",
				},
				{
					title: "Completadas",
					url: "/panel/orders",
				},
			],
		},
		{
			title: "Proveedores",
			url: "/panel/proveedores",
			icon: (
				<IconRobot
				/>
			),
			items: [
				{
					title: "Todos",
					url: "/panel/proveedores",
				},
			],
		},
		{
			title: "usuarios",
			url: "/panel/users",
			icon: (
				<IconBook
				/>
			),
			items: [
				{
					title: "Crear Usuario",
					url: "/panel/users",
				},

			],
		},
	]}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { data: session } = authClient.useSession()

	const user = {
		name: session?.user?.name ?? '...',
		email: session?.user?.email ?? '...',
	}

	return (
		<Sidebar variant="inset" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<Link to="/panel">
								<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
									<IconCommand className="size-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">The Keyboard Vault</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={data.navMain} />
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	)
}
