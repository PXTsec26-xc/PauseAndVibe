import React, { useState, useRef, useEffect } from 'react';
import { Link, useRouter } from '../router/Router.jsx';
import './Header.css';

export default function Header() {
  const { currentPath } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [exploreDropdownOpen, setExploreDropdownOpen] = useState(false);

  // Mobile accordion state
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileExploreOpen, setMobileExploreOpen] = useState(false);

  const servicesRef = useRef(null);
  const exploreRef = useRef(null);

  // Close dropdowns on outside click and Escape key; close mobile drawer on route change
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target)) {
        setServicesDropdownOpen(false);
      }
      if (exploreRef.current && !exploreRef.current.contains(e.target)) {
        setExploreDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setServicesDropdownOpen(false);
        setExploreDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setServicesDropdownOpen(false);
    setExploreDropdownOpen(false);
  }, [currentPath]);

  const serviceSubItems = [
    { name: 'Yoga Practices', path: '/services/yoga' },
    { name: 'Chakra Alignment', path: '/services/chakra-healing' },
    { name: 'Sound Healing', path: '/services/sound-healing' },
    { name: 'Guided Meditation', path: '/services/meditation' },
    { name: 'Pregnancy Yoga / Garbha Sanskar', path: '/services/pregnancy-yoga' },
    { name: 'Ayurvedic Nutrition', path: '/services/ayurvedic-nutrition' },
    { name: 'Swara Yoga', path: '/services/swara-yoga', badge: 'Notice' }
  ];

  const exploreSubItems = [
    { name: 'Emotional Body Map', path: '/explore/emotional-body-map' }
  ];

  const isHomeActive = currentPath === '/';
  const isAboutActive = currentPath === '/about';
  const isServicesActive = currentPath.startsWith('/services');
  const isExploreActive = currentPath.startsWith('/explore');
  const isAwarenessActive = currentPath.startsWith('/awareness');
  const isTestimonialsActive = currentPath === '/testimonials';
  const isContactActive = currentPath === '/contact';

  return (
    <header className="site-header">
      {/* Celestial Lotus + Two-line Logo */}
      <Link to="/" className="site-logo" aria-label="Pause & Vibe Home">
        <svg
          className="logo-lotus-icon"
          viewBox="0 0 48 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M24 5C21.2 12.2 21.2 19.6 24 26.5C26.8 19.6 26.8 12.2 24 5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M24 26.5C18.5 23.2 14.5 17.5 14 10.5C18.8 13.8 22 19.6 24 26.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M24 26.5C29.5 23.2 33.5 17.5 34 10.5C29.2 13.8 26 19.6 24 26.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M24 27C16.2 26.6 10.2 22.8 7 17C12.5 17.8 18.4 21.4 24 27Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M24 27C31.8 26.6 37.8 22.8 41 17C35.5 17.8 29.6 21.4 24 27Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M12 31.5C16.8 33.8 31.2 33.8 36 31.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <span className="logo-wordmark">
          <span className="logo-line-1">
            pause <span className="logo-amp">&amp;</span>
          </span>
          <span className="logo-line-2">वाइब</span>
        </span>
      </Link>

      {/* Desktop Navigation */}
      <nav className="desktop-nav" aria-label="Main Navigation">
        <ul className="nav-list">
          {/* Home */}
          <li className="nav-item">
            <Link to="/" className={`nav-link ${isHomeActive ? 'active' : ''}`}>
              Home
              {isHomeActive && <span className="active-underline" />}
            </Link>
          </li>

          {/* About Us */}
          <li className="nav-item">
            <Link to="/about" className={`nav-link ${isAboutActive ? 'active' : ''}`}>
              About Us
              {isAboutActive && <span className="active-underline" />}
            </Link>
          </li>

          {/* Services with Dropdown */}
          <li 
            className="nav-item has-dropdown" 
            ref={servicesRef}
            onMouseEnter={() => setServicesDropdownOpen(true)}
            onMouseLeave={() => setServicesDropdownOpen(false)}
          >
            <Link 
              to="/services" 
              className={`nav-link ${isServicesActive ? 'active' : ''}`}
              aria-haspopup="true"
              aria-expanded={servicesDropdownOpen}
              onClick={(e) => {
                // If user clicks arrow or link on touch
                if (window.innerWidth <= 1100) {
                  setServicesDropdownOpen(!servicesDropdownOpen);
                }
              }}
            >
              Services
              <span className="dropdown-caret" aria-hidden="true">&#9662;</span>
              {isServicesActive && <span className="active-underline" />}
            </Link>

            <ul className={`nav-dropdown-menu ${servicesDropdownOpen ? 'open' : ''}`} role="menu">
              <li role="none">
                <Link to="/services" className="dropdown-subitem overview-link" role="menuitem">
                  All Services Overview &rarr;
                </Link>
              </li>
              {serviceSubItems.map((sub) => (
                <li key={sub.path} role="none">
                  <Link to={sub.path} className="dropdown-subitem" role="menuitem">
                    {sub.name}
                    {sub.badge && <span className="sub-badge">{sub.badge}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          {/* Explore with Dropdown */}
          <li 
            className="nav-item has-dropdown" 
            ref={exploreRef}
            onMouseEnter={() => setExploreDropdownOpen(true)}
            onMouseLeave={() => setExploreDropdownOpen(false)}
          >
            <Link 
              to="/explore" 
              className={`nav-link ${isExploreActive ? 'active' : ''}`}
              aria-haspopup="true"
              aria-expanded={exploreDropdownOpen}
            >
              Explore
              <span className="dropdown-caret" aria-hidden="true">&#9662;</span>
              {isExploreActive && <span className="active-underline" />}
            </Link>

            <ul className={`nav-dropdown-menu ${exploreDropdownOpen ? 'open' : ''}`} role="menu">
              <li role="none">
                <Link to="/explore" className="dropdown-subitem overview-link" role="menuitem">
                  Sanctuary Tools Overview &rarr;
                </Link>
              </li>
              {exploreSubItems.map((sub) => (
                <li key={sub.path} role="none">
                  <Link to={sub.path} className="dropdown-subitem" role="menuitem">
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          {/* Healing Begins With Awareness */}
          <li className="nav-item">
            <Link to="/awareness" className={`nav-link ${isAwarenessActive ? 'active' : ''}`}>
              Awareness
              {isAwarenessActive && <span className="active-underline" />}
            </Link>
          </li>

          {/* Testimonials */}
          <li className="nav-item">
            <Link to="/testimonials" className={`nav-link ${isTestimonialsActive ? 'active' : ''}`}>
              Testimonials
              {isTestimonialsActive && <span className="active-underline" />}
            </Link>
          </li>

          {/* Contact Us */}
          <li className="nav-item">
            <Link to="/contact" className={`nav-link ${isContactActive ? 'active' : ''}`}>
              Contact Us
              {isContactActive && <span className="active-underline" />}
            </Link>
          </li>

          {/* Book a Session CTA */}
          <li className="nav-item-cta">
            <Link to="/contact#book" className="book-session-btn">
              Book a Session
            </Link>
          </li>
        </ul>
      </nav>

      {/* Mobile Hamburger Toggle */}
      <button
        type="button"
        className={`mobile-menu-toggle ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-nav-drawer"
      >
        <span className="hamburger-bar" aria-hidden="true"></span>
        <span className="hamburger-bar" aria-hidden="true"></span>
        <span className="hamburger-bar" aria-hidden="true"></span>
      </button>

      {/* Mobile Menu Drawer */}
      <nav
        id="mobile-nav-drawer"
        aria-label="Mobile Navigation"
        className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}
      >
        <ul className="mobile-nav-list">
          <li>
            <Link 
              to="/" 
              className={`mobile-nav-link ${isHomeActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
          </li>
          <li>
            <Link 
              to="/about" 
              className={`mobile-nav-link ${isAboutActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              About Us
            </Link>
          </li>

          {/* Mobile Services Accordion */}
          <li className="mobile-accordion-item">
            <div className="mobile-accordion-header">
              <Link 
                to="/services" 
                className={`mobile-nav-link ${isServicesActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </Link>
              <button
                type="button"
                className="mobile-accordion-arrow"
                onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                aria-label="Toggle services submenu"
                aria-expanded={mobileServicesOpen}
              >
                {mobileServicesOpen ? '▲' : '▼'}
              </button>
            </div>
            {mobileServicesOpen && (
              <ul className="mobile-submenu-list">
                {serviceSubItems.map((sub) => (
                  <li key={sub.path}>
                    <Link 
                      to={sub.path} 
                      className="mobile-sublink"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>

          {/* Mobile Explore Accordion */}
          <li className="mobile-accordion-item">
            <div className="mobile-accordion-header">
              <Link 
                to="/explore" 
                className={`mobile-nav-link ${isExploreActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Explore
              </Link>
              <button
                type="button"
                className="mobile-accordion-arrow"
                onClick={() => setMobileExploreOpen(!mobileExploreOpen)}
                aria-label="Toggle explore submenu"
                aria-expanded={mobileExploreOpen}
              >
                {mobileExploreOpen ? '▲' : '▼'}
              </button>
            </div>
            {mobileExploreOpen && (
              <ul className="mobile-submenu-list">
                {exploreSubItems.map((sub) => (
                  <li key={sub.path}>
                    <Link 
                      to={sub.path} 
                      className="mobile-sublink"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>

          <li>
            <Link 
              to="/awareness" 
              className={`mobile-nav-link ${isAwarenessActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Awareness
            </Link>
          </li>
          <li>
            <Link 
              to="/testimonials" 
              className={`mobile-nav-link ${isTestimonialsActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Testimonials
            </Link>
          </li>
          <li>
            <Link 
              to="/contact" 
              className={`mobile-nav-link ${isContactActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact Us
            </Link>
          </li>
          <li className="mobile-cta-item">
            <Link 
              to="/contact#book" 
              className="book-session-btn mobile-book-btn"
              onClick={() => setMobileMenuOpen(false)}
            >
              Book a Session
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
