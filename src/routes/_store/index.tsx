import { Featured } from '#/components/Featured'
import { Hero } from '#/components/Hero'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/')({ component: App })

function App() {
	return (
		<>
			<Hero />
			<Featured />
		</>
	)
}
