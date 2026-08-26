import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/panel/me/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_protected/panel/me/"!</div>
}
