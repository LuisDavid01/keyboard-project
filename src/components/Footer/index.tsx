
import { Link } from '@tanstack/react-router';
import './style.css'

export function Footer() {
	const shopLinks = [
		{ label: "Teclados", href: "/teclados" },
		{ label: "Teclas", href: "/keycaps" },
		{ label: "Switches", href: "/switches" },
		{ label: "Accesorios", href: "/accesorios" },
	];

	const helpLinks = [
		{ label: "Contacto", href: "/contacto" },
		{ label: "Envios", href: "/terminos#envio" },
		{ label: "Reembolsos", href: "/terminos#reembolsos" },
	];

	const legalLinks = [
		{ label: "Terminos de Servicio", href: "/terminos" },
		{ label: "Politica de Privacidad", href: "/privacidad" },
	];

	return (<footer className="footer">
		<div className="footer-inner">
			<div className="footer-top">
				<div className="footer-brand">
					<Link to="/" className="footer-logo">The Keyboard Vault</Link>
					<p className="footer-tagline">Tu tienda de teclados mecanicos. Componentes de calidad para construir tu teclado perfecto.</p>
				</div>

				<div className="footer-columns">
					<div className="footer-col">
						<h4 className="col-title">Tienda</h4>
						<ul className="col-links">
							{shopLinks.map((link) => (
								<li key={link.href}><Link to={link.href} className="col-link">{link.label}</Link></li>
							))}
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="col-title">Ayuda</h4>
						<ul className="col-links">
							{helpLinks.map((link) => (
								<li key={link.href}><Link to={link.href} className="col-link">{link.label}</Link></li>
							))}
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="col-title">Legal</h4>
						<ul className="col-links">
							{legalLinks.map((link) => (
								<li key={link.href}><Link to={link.href} className="col-link">{link.label}</Link></li>
							))}
						</ul>
					</div>
				</div>
			</div>

			<div className="footer-bottom">
				<p className="copyright">&copy; 2026 The Keyboard Vault. Todos los derechos reservados.</p>
			</div>
		</div>
	</footer>
	)
}
