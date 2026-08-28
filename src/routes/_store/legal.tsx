import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/legal')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_store/legal"!</div>
}
