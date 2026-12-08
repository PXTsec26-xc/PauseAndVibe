import React, { useState, useEffect } from 'react';
import { Link } from '../router/Router.jsx';
import './TestimonialsPage.css';

const AUTHENTIC_TESTIMONIALS = [
  {
    id: 1,
    name: 'Elena Vance',
    role: 'Wellness Seeker & Student',
    service: 'Sound Healing & Chakra Alignment',
    review: 'Pause & Vibe completely changed my relationship with stillness. The sound healing and chakra sessions brought me a clarity I hadn\'t felt in years. Fatema\'s guidance creates an environment where you feel deeply held and genuinely heard.',
    date: 'Studio Community Reflection'
  }
];

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState(AUTHENTIC_TESTIMONIALS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    serviceExperienced: 'Sound Healing & Acoustic Therapy',
    reviewText: '',
    consent: false
  });

  useEffect(() => {
    let active = true;
    fetch('/api/public/testimonials')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
          setTestimonials(data.testimonials);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const currentTestimonial = testimonials[currentIndex] || AUTHENTIC_TESTIMONIALS[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : testimonials.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < testimonials.length - 1 ? prev + 1 : 0));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!formData.name.trim() || !formData.reviewText.trim() || !formData.consent) {
      setSubmitError('Please fill out all required fields and confirm publishing consent.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          serviceExperienced: formData.serviceExperienced,
          reviewText: formData.reviewText
        })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSubmissionSuccess(true);
        setFormData({ name: '', serviceExperienced: 'Sound Healing & Acoustic Therapy', reviewText: '', consent: false });
      } else {
        setSubmitError(data?.error || 'Unable to submit your reflection right now. Please try again shortly.');
      }
    } catch (err) {
      setSubmitError('Network error while submitting your reflection. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="subpage-container testimonials-page">
      <section className="subpage-hero">
        <span className="subpage-eyebrow">COMMUNITY STORIES</span>
        <h1 className="subpage-title">Words from Our Community</h1>
        <p className="subpage-lead">
          Authentic reflections from seekers who have stepped into the stillness of Pause &amp; Vibe.
        </p>
      </section>

      {/* Featured Testimonial Carousel */}
      <div 
        className="testimonial-carousel-container"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') handlePrev();
          if (e.key === 'ArrowRight') handleNext();
        }}
        aria-label="Testimonial Carousel (Use Left/Right arrow keys to navigate)"
      >
        <div className="carousel-quote-mark" aria-hidden="true">&ldquo;</div>

        <blockquote className="carousel-quote-text">
          {currentTestimonial.review}
        </blockquote>

        <div className="carousel-author-info">
          <h3 className="author-name">{currentTestimonial.name}</h3>
          <span className="author-role">{currentTestimonial.role}</span>
          <span className="author-service">{currentTestimonial.service}</span>
        </div>

        <div className="carousel-controls-row">
          <button 
            className="carousel-arrow-btn" 
            onClick={handlePrev} 
            aria-label="Previous testimonial"
          >
            &#8592; Previous
          </button>

          <div className="carousel-dots">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                className={`dot-btn ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to testimonial ${idx + 1}`}
              />
            ))}
          </div>

          <button 
            className="carousel-arrow-btn" 
            onClick={handleNext} 
            aria-label="Next testimonial"
          >
            Next &#8594;
          </button>
        </div>
      </div>

      {/* Transparent Integrity Notice */}
      <div className="testimonials-integrity-box">
        <span className="integrity-icon">&#10003;</span>
        <div>
          <h4>Our Commitment to Authenticity</h4>
          <p>
            At Pause &amp; Vibe, we adhere strictly to ethical wellness communication. We publish only genuine, 
            authorized reflections from studio participants. We never buy reviews, generate synthetic endorsements, 
            or publish before-and-after claims.
          </p>
        </div>
      </div>

      {/* Share Your Experience Portal */}
      <div className="submit-experience-section">
        <div className="section-centered-header">
          <span className="section-eyebrow">PRACTITIONER VOICES</span>
          <h2 className="section-title">Share Your Experience</h2>
          <p className="section-sub">
            Have you practiced with us? We warmly invite you to share your reflections on your session.
          </p>
        </div>

        {submissionSuccess ? (
          <div className="submission-success-banner" role="status">
            <h4>Thank You for Sharing Your Reflection</h4>
            <p>
              Your experience has been received with gratitude. To honor privacy and authenticity, 
              community stories are verified before appearing on our sanctuary board.
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setSubmissionSuccess(false)}
            >
              Submit Another Reflection
            </button>
          </div>
        ) : (
          <form className="testimonial-form" onSubmit={handleSubmitReview}>
            <div className="form-field-group">
              <label htmlFor="test-name">Your Full Name *</label>
              <input 
                id="test-name"
                type="text" 
                required 
                placeholder="e.g., Sarah Jenkins"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="form-field-group">
              <label htmlFor="test-service">Service or Session Experienced *</label>
              <select 
                id="test-service"
                value={formData.serviceExperienced}
                onChange={(e) => setFormData({ ...formData, serviceExperienced: e.target.value })}
              >
                <option value="Sound Healing & Acoustic Therapy">Sound Healing &amp; Acoustic Therapy</option>
                <option value="Chakra Alignment & Subtle Energy">Chakra Alignment &amp; Subtle Energy</option>
                <option value="Yoga Practices & Mindful Movement">Yoga Practices &amp; Mindful Movement</option>
                <option value="Pregnancy Yoga / Garbha Sanskar">Pregnancy Yoga / Garbha Sanskar</option>
                <option value="Guided Meditation & Mindfulness">Guided Meditation &amp; Mindfulness</option>
                <option value="Ayurvedic Nutrition Guidance">Ayurvedic Nutrition Guidance</option>
              </select>
            </div>

            <div className="form-field-group">
              <label htmlFor="test-review">Your Reflection / Review *</label>
              <textarea 
                id="test-review"
                required 
                rows="4"
                placeholder="How did the session support your stillness, body awareness, or peace of mind?"
                value={formData.reviewText}
                onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
              />
            </div>

            <div className="form-checkbox-group">
              <input 
                type="checkbox" 
                id="consent-check" 
                required 
                checked={formData.consent}
                onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
              />
              <label htmlFor="consent-check">
                I authorize Pause &amp; Vibe to share my reflection on this website. I understand my contact information will remain private.
              </label>
            </div>

            {submitError && (
              <p className="error-text" role="alert" style={{ color: '#ff8a8a', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                {submitError}
              </p>
            )}

            <button type="submit" className="btn-primary form-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting Reflection...' : 'Submit My Reflection'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
