import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/panel/orders/proveedores')({
  beforeLoad: () => {
    throw redirect({ to: '/panel/proveedores' })
  },
  component: RouteComponent,
})

function RouteComponent() {
  return null
}
