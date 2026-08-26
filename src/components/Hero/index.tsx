import { useState, useEffect, useCallback } from 'react'
import './style.css'

const slides = [
	{
		title: "Teclados Mecanicos",
		description: "Descubre nuestra coleccion de teclados personalizados para cada tipo de typist.",
		cta: "Explorar",
		ctaLink: "/teclados",
		img: "img/eave.webp",
		bg: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
	},
	{
		title: "Switches Exclusivos",
		description: "Linears, tactiles y clicky. Encuentra el switch perfecto para tu build.",
		cta: "Ver switches",
		img: "img/switchhero.webp",
		ctaLink: "/switches",
		bg: "linear-gradient(135deg, #2d1b4e 0%, #1a1a2e 50%, #4a1942 100%)",
	},
	{
		title: "Keycaps Premium",
		img: "img/classic.webp",
		description: "Perfil cherry. Calidad que se siente en cada tecla.",
		cta: "Ver keycaps",
		ctaLink: "/keycaps",
		bg: "linear-gradient(135deg, #1b2d1b 0%, #1a2e1a 50%, #2d4a1b 100%)",
	},
]

export function Hero() {
	const [current, setCurrent] = useState(0)

	const next = useCallback(() => {
		setCurrent((i) => (i + 1) % slides.length)
	}, [])

	const prev = useCallback(() => {
		setCurrent((i) => (i - 1 + slides.length) % slides.length)
	}, [])

	useEffect(() => {
		const id = setInterval(next, 5000)
		return () => clearInterval(id)
	}, [next])

	return (
		<section
			className="hero"
			aria-label="Carrusel principal"
			style={{ backgroundImage: `url(${slides[current].img})` }}
		>
			<div className="carousel">
				{slides.map((slide, i) => (
					<div
						key={slide.title}
						className={`slide${i === current ? ' active' : ''}`}
					>
						<div className="slide-content">
							<h1 className="slide-title">{slide.title}</h1>
							<p className="slide-desc">{slide.description}</p>
							<a href={slide.ctaLink} className="slide-cta">{slide.cta}</a>
						</div>
					</div>
				))}
			</div>

			<button className="arrow arrow-left" onClick={prev} aria-label="Anterior">
				<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<path d="m15 18-6-6 6-6" />
				</svg>
			</button>
			<button className="arrow arrow-right" onClick={next} aria-label="Siguiente">
				<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<path d="m9 18 6-6-6-6" />
				</svg>
			</button>

			<div className="dots">
				{slides.map((_, i) => (
					<button
						key={i}
						className={`dot${i === current ? ' active' : ''}`}
						onClick={() => setCurrent(i)}
						aria-label={`Slide ${i + 1}`}
					/>
				))}
			</div>
		</section>
	)
}
