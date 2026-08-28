import { useState, useEffect, useCallback } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import './style.css'
import { Link } from '@tanstack/react-router'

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
	const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })
	const [selectedIndex, setSelectedIndex] = useState(0)

	const scrollPrev = useCallback(() => {
		emblaApi?.scrollPrev()
	}, [emblaApi])

	const scrollNext = useCallback(() => {
		emblaApi?.scrollNext()
	}, [emblaApi])

	const scrollTo = useCallback(
		(index: number) => {
			emblaApi?.scrollTo(index)
		},
		[emblaApi],
	)

	const onSelect = useCallback(() => {
		if (!emblaApi) return
		setSelectedIndex(emblaApi.selectedScrollSnap())
	}, [emblaApi])

	useEffect(() => {
		if (!emblaApi) return
		onSelect()
		emblaApi.on('select', onSelect)
		emblaApi.on('reInit', onSelect)
		return () => {
			emblaApi.off('select', onSelect)
			emblaApi.off('reInit', onSelect)
		}
	}, [emblaApi, onSelect])

	useEffect(() => {
		if (!emblaApi) return
		const id = setInterval(() => {
			emblaApi.scrollNext()
		}, 5000)
		return () => clearInterval(id)
	}, [emblaApi])

	return (
		<section className="relative w-full overflow-hidden" aria-label="Carrusel principal">
			<div className="overflow-hidden" ref={emblaRef}>
				<div className="flex will-change-transform [transform:translateZ(0)]" style={{ willChange: "transform" }}>
					{slides.map((slide) => (
						<div
							key={slide.title}
							className="relative flex min-h-0 flex-[0_0_100%] flex-col md:min-h-[550px] md:flex-row md:items-center lg:min-h-[600px]"
						>
							{/* Imagen: arriba en móvil, fondo en desktop */}
							<div className="relative w-full aspect-[16/10] max-h-[320px] overflow-hidden bg-muted md:absolute md:inset-0 md:aspect-auto md:max-h-none md:h-full">
								<img
									src={slide.img}
									alt={slide.title}
									className="h-full w-full object-cover"
									loading="eager"
									decoding="async"
									fetchPriority="high"
								/>
								{/* overlay solo desktop */}
								<div className="hidden md:block absolute inset-0 bg-black/45" aria-hidden />
							</div>

							{/* Contenido: centrado móvil, izquierda desktop — se mueve con la imagen */}
							<div className="relative z-10 flex flex-col items-center px-6 py-6 text-center md:mx-auto md:w-full md:max-w-[1200px] md:items-start md:px-8 md:py-0 md:text-left">
								<h1 className="font-[Figtree] text-[1.7rem] font-extrabold leading-tight tracking-tight text-foreground md:text-white md:text-4xl lg:text-5xl">
									{slide.title}
								</h1>
								<p className="mt-3 max-w-[32ch] text-[0.95rem] leading-relaxed text-muted-foreground md:text-white">
									{slide.description}
								</p>
								<Link
									to={slide.ctaLink}
									className="m-5 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-primary-foreground"
								>
									{slide.cta}
								</Link>
							</div>
						</div>
					))}
				</div>
			</div>

			<button
				className="absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 p-4 text-white backdrop-blur-md transition hover:bg-white/20 md:flex"
				onClick={scrollPrev}
				aria-label="Anterior"
			>
				<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<path d="m15 18-6-6 6-6" />
				</svg>
			</button>
			<button
				className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 p-2.5 text-white backdrop-blur-md transition hover:bg-white/20 md:flex"
				onClick={scrollNext}
				aria-label="Siguiente"
			>
				<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<path d="m9 18 6-6-6-6" />
				</svg>
			</button>

			<div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2 md:bottom-6">
				{slides.map((_, i) => (
					<button
						key={i}
						className={`h-2 w-2 rounded-full transition ${i === selectedIndex ? 'scale-[1.3] bg-foreground md:bg-white' : 'bg-foreground/30 md:bg-white/30'}`}
						onClick={() => scrollTo(i)}
						aria-label={`Slide ${i + 1}`}
					/>
				))}
			</div>
		</section>
	)
}
