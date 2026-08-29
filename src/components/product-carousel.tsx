import { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import type { ProductImage } from "#/types/product"
import { Dialog, DialogContent, DialogTitle } from "#/components/ui/dialog"
import "./product-carousel.css"

interface ProductCarouselProps {
	images: ProductImage[]
	productName: string
}

export function ProductCarousel({ images, productName }: ProductCarouselProps) {
	const [emblaRef, emblaApi] = useEmblaCarousel({ loop: images.length > 1, slidesToScroll: 1 })
	const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
		containScroll: "keepSnaps",
		dragFree: true,
	})
	const [selectedIndex, setSelectedIndex] = useState(0)
	const [fullscreenOpen, setFullscreenOpen] = useState(false)
	const [fullscreenIndex, setFullscreenIndex] = useState(0)

	const scrollPrev = useCallback(() => {
		if (emblaApi) emblaApi.scrollPrev()
	}, [emblaApi])

	const scrollNext = useCallback(() => {
		if (emblaApi) emblaApi.scrollNext()
	}, [emblaApi])

	const scrollTo = useCallback(
		(index: number) => {
			if (emblaApi) emblaApi.scrollTo(index)
		},
		[emblaApi],
	)

	const onSelect = useCallback(() => {
		if (!emblaApi || !emblaThumbsApi) return
		setSelectedIndex(emblaApi.selectedScrollSnap())
		emblaThumbsApi.scrollTo(emblaApi.selectedScrollSnap())
	}, [emblaApi, emblaThumbsApi])

	useEffect(() => {
		if (!emblaApi) return
		onSelect()
		emblaApi.on("select", onSelect)
		emblaApi.on("reInit", onSelect)
		return () => {
			emblaApi.off("select", onSelect)
			emblaApi.off("reInit", onSelect)
		}
	}, [emblaApi, onSelect])

	if (images.length === 0) {
		return (
			<div className="product-detail-carousel">
				<div className="carousel-main">
					<div className="carousel-main-image carousel-placeholder" />
				</div>
			</div>
		)
	}

	return (
		<div className="product-detail-carousel">
			<div className="carousel-main-wrapper">
				<div className="carousel-main" ref={emblaRef}>
					<div className="carousel-main-track">
						{images.map((img, index) => (
							<button
								key={`${img.id}-${index}-main`}
								type="button"
								className="carousel-main-slide carousel-main-slide--clickable"
								onClick={() => {
									setFullscreenIndex(index)
									setFullscreenOpen(true)
								}}
								aria-label={`Ver ${productName} en pantalla completa`}
							>
								<img src={img.imagen} alt={productName} />
							</button>
						))}
					</div>
				</div>

				{images.length > 1 && (
					<>
						<button
							type="button"
							className="carousel-btn carousel-btn-prev"
							onClick={scrollPrev}
						>
							&#8249;
						</button>
						<button
							type="button"
							className="carousel-btn carousel-btn-next"
							onClick={scrollNext}
						>
							&#8250;
						</button>
					</>
				)}
			</div>

			{images.length > 1 && (
				<div className="carousel-thumbs" ref={emblaThumbsRef}>
					<div className="carousel-thumbs-track">
						{images.map((img, index) => (
							<button
								key={`${img.id}-${index}`}
								type="button"
								className={`carousel-thumb ${index === selectedIndex ? "is-selected" : ""}`}
								onClick={() => scrollTo(index)}
							>
								<img src={img.imagen} alt={`${productName} ${index + 1}`} />
							</button>
						))}
					</div>
				</div>
			)}

			<Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
				<DialogContent
					aria-describedby={undefined}
					className="!top-0 !left-0 !translate-x-0 !translate-y-0 inset-0 !max-w-none w-screen h-[100dvh] max-h-[100dvh] bg-black/90 border-0 p-4 sm:!max-w-none rounded-none flex items-center justify-center data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
					showCloseButton={false}
					onClick={(e) => {
						if (e.target === e.currentTarget) setFullscreenOpen(false)
					}}
				>
					<DialogTitle className="sr-only">{productName}</DialogTitle>
					{images[fullscreenIndex] && (
						<img
							src={images[fullscreenIndex].imagen}
							alt={productName}
							className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
							onClick={() => setFullscreenOpen(false)}
						/>
					)}
				</DialogContent>
			</Dialog>
		</div>
	)
}
