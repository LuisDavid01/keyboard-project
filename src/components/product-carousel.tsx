import { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import type { ProductImage } from "#/types/product"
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
							<div key={`${img.id}-${index}-main`} className="carousel-main-slide">
								<img src={img.imagen} alt={productName} />
							</div>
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
		</div>
	)
}
