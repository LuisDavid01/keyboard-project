import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/envios')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_store/envios"!</div>
}
