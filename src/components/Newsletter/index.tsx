import './style.css'
export function Newsletter() {
	return (
		<section className="newsletter">
			<div className="newsletter-inner">
				<div className="newsletter-text">
					<h2 className="newsletter-title">Unete a la comunidad CKB</h2>
					<p className="newsletter-desc">Sé el primero en conocer nuevos lanzamientos, group buys y ofertas exclusivas.</p>
				</div>
				<form className="newsletter-form">
					<input
						type="email"
						placeholder="Tu email"
						className="newsletter-input"
						required
					/>
					<button type="submit" className="newsletter-btn">Suscribirme</button>
				</form>
			</div>
		</section>

	)
}
