import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/devoluciones')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_store/devoluciones"!</div>
}
