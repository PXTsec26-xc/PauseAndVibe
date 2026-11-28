import React from 'react';
import { Link } from '../router/Router.jsx';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <div className="subpage-container not-found-page">
      <div className="not-found-card">
        <span className="not-found-code">404</span>
        <h1 className="not-found-title">Sanctuary Path Not Found</h1>
        <p className="not-found-desc">
          The path you seek has dissolved into quiet stillness. 
          Return to the center to discover your journey.
        </p>
        <Link to="/" className="btn-primary">
          Return to Home Sanctuary &rarr;
        </Link>
      </div>
    </div>
  );
}
