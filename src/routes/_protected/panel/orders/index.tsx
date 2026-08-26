import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/panel/orders/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_protected/panel/orders/"!</div>
}
