import React from 'react';
import { RouterProvider, useRouter } from './router/Router.jsx';
import Header from './components/Header.jsx';
import HeroContent from './components/HeroContent.jsx';
import MeditationArtwork from './components/MeditationArtwork.jsx';
import Sections from './components/Sections.jsx';
import Footer from './components/Footer.jsx';

import AboutPage from './pages/AboutPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import AwarenessPage from './pages/AwarenessPage.jsx';
import TestimonialsPage from './pages/TestimonialsPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AdminApp from './admin/AdminApp.jsx';

import './App.css';

function MainAppContent() {
  const { currentPath } = useRouter();

  // Normalize path
  const path = currentPath || '/';

  // Dedicated Admin Route - Completely independent from public sanctuary views
  if (path.startsWith('/admin')) {
    return <AdminApp />;
  }

  // Determine which page view to render
  const isHome = path === '/' || path === '';
  const isAbout = path === '/about';
  const isServices = path.startsWith('/services');
  const isExplore = path === '/explore' || path === '/explore/' || path === '/explore/emotional-body-map' || path === '/explore/emotional-body-map/';
  const isAwareness = path.startsWith('/awareness');
  const isTestimonials = path === '/testimonials';
  const isContact = path === '/contact';

  const isKnownRoute = isHome || isAbout || isServices || isExplore || isAwareness || isTestimonials || isContact;

  return (
    <div className="page-viewport" id="top">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {/* 
        HOMEPAGE: Preserves the exact, pixel-accurate original framed hero
        with midnight navy background, thin gold border, logo, and artwork.
      */}
      {isHome && (
        <>
          <div className="outer-frame-wrapper">
            <div className="hero-framed-card">
              {/* Subtle cosmic particles / starfield background overlay */}
              <div className="cosmic-starfield" aria-hidden="true" />
              
              {/* Subtle ambient lighting */}
              <div className="ambient-blue-glow" aria-hidden="true" />
              <div className="ambient-corner-glow" aria-hidden="true" />

              {/* Navigation Header */}
              <Header />

              {/* Hero Two-Column Grid */}
              <main id="main-content" tabIndex={-1} className="hero-main-container">
                <div className="hero-left-column">
                  <HeroContent />
                </div>
                <div className="hero-right-column">
                  <MeditationArtwork />
                </div>
              </main>
            </div>
          </div>

          {/* Extended Homepage Sections */}
          <Sections />
        </>
      )}

      {/* 
        SUBPAGES: Shared layout with consistent header, background atmosphere, 
        page content, and rich footer.
      */}
      {!isHome && (
        <div className="subpage-layout-wrapper">
          {/* Background cosmic atmosphere */}
          <div className="cosmic-starfield" aria-hidden="true" />
          <div className="ambient-blue-glow subpage-glow" aria-hidden="true" />

          {/* Header inside frame banner */}
          <div className="subpage-header-wrapper">
            <Header />
          </div>

          {/* Main Subpage Content */}
          <main id="main-content" tabIndex={-1} className="subpage-main-content">
            {isAbout && <AboutPage />}
            {isServices && <ServicesPage />}
            {isExplore && <ExplorePage />}
            {isAwareness && <AwarenessPage />}
            {isTestimonials && <TestimonialsPage />}
            {isContact && <ContactPage />}
            {!isKnownRoute && <NotFoundPage />}
          </main>
        </div>
      )}

      {/* Global Sanctuary Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <MainAppContent />
    </RouterProvider>
  );
}
