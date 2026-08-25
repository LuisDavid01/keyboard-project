import { Featured } from '#/components/Featured'
import { Hero } from '#/components/Hero'
import { Newsletter } from '#/components/Newsletter'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
	  <main>
	  <Hero />
	  <Featured />
	  <Newsletter />
	  </main>
     )
}
