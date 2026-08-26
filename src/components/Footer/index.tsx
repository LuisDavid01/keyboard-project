
import './style.css'
export function Footer() {
	const shopLinks = [
  { label: "Teclados", href: "/teclados" },
  { label: "Keycaps", href: "/keycaps" },
  { label: "Switches", href: "/switches" },
  { label: "Accesorios", href: "/accesorios" },
];

const helpLinks = [
  { label: "Contacto", href: "/contacto" },
  { label: "FAQ", href: "/faq" },
  { label: "Envios", href: "/envios" },
  { label: "Devoluciones", href: "/devoluciones" },
];

const legalLinks = [
  { label: "Terminos de Servicio", href: "/terminos" },
  { label: "Politica de Privacidad", href: "/privacidad" },
];

	return (<footer className="footer">
  <div className="footer-inner">
    <div className="footer-top">
      <div className="footer-brand">
        <a href="/" className="footer-logo">CKB Company</a>
        <p className="footer-tagline">Tu tienda de teclados mecanicos. Componentes de calidad para construir el teclado perfecto.</p>
        <div className="social-links">
          <a href="#" className="social-link" aria-label="Instagram">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
            </svg>
          </a>
          <a href="#" className="social-link" aria-label="Twitter">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
            </svg>
          </a>
          <a href="#" className="social-link" aria-label="Discord">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><circle cx="12" cy="12" r="10"/><path d="M12 17v.01"/>
            </svg>
          </a>
          <a href="#" className="social-link" aria-label="YouTube">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>
            </svg>
          </a>
        </div>
      </div>

      <div className="footer-columns">
        <div className="footer-col">
          <h4 className="col-title">Tienda</h4>
          <ul className="col-links">
            {shopLinks.map((link, index) => (
              <li key={`${link.label}${index}`}><a href={link.href} className="col-link">{link.label}</a></li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="col-title">Ayuda</h4>
          <ul className="col-links">
            {helpLinks.map((link) => (
              <li key={link.href}><a href={link.href} className="col-link">{link.label}</a></li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="col-title">Legal</h4>
          <ul className="col-links">
            {legalLinks.map((link) => (
              <li key={link.href}><a href={link.href} className="col-link">{link.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    <div className="footer-bottom">
      <p className="copyright">&copy; 2026 CKB Company. Todos los derechos reservados.</p>
    </div>
  </div>
</footer>
)


}
