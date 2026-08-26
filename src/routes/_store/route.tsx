import { Footer } from '#/components/Footer'
import { Header } from '#/components/Header'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_store')({
  component: () => (
	  <main>
	  <Header />
	  <Outlet/>
	  <Footer />
	  </main>
  ),
})


