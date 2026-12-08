import React, { useState } from 'react';
import './ContactPage.css';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Sound Healing & Acoustic Therapy',
    sessionType: 'In-Studio Private Sanctuary Session',
    message: '',
    consent: false
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Please enter your full name.';
    if (!formData.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Please provide a contact phone number.';
    }
    if (!formData.message.trim()) {
      errs.message = 'Please share your intention or inquiry message.';
    }
    if (!formData.consent) {
      errs.consent = 'Please confirm consent to be contacted regarding your inquiry.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
          sessionType: formData.sessionType,
          message: formData.message
        })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSubmittedSuccess(true);
      } else {
        setSubmitError(
          data?.error ||
            'Unable to reach the sanctuary booking service right now. Please try again or use Direct Email Dispatch on the left.'
        );
      }
    } catch (err) {
      setSubmitError(
        'Network error while transmitting your inquiry. Please retry or use Direct Email Dispatch on the left.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="subpage-container contact-page">
      <section className="subpage-hero">
        <span className="subpage-eyebrow">REACH OUT &amp; CONNECT</span>
        <h1 className="subpage-title">Connect with Pause &amp; Vibe</h1>
        <p className="subpage-lead">
          We welcome your inquiries, session reservations, and questions with warmth and presence.
        </p>
      </section>

      <div className="contact-layout-grid">
        {/* Contact Info & Verified Channels Column */}
        <div className="contact-info-col">
          <div className="info-card-box">
            <span className="section-eyebrow">STUDIO CONCIERGE</span>
            <h2 className="info-lead-name">Fatema Noorani</h2>
            <p className="info-lead-role">
              Lead Practitioner &bull; Yoga Instructor, Garbha Sanskar Coach, Chakra Healer, Sound Therapist &amp; Yogic Nutritionist
            </p>

            <div className="verified-channels-list">
              <div className="channel-item">
                <span className="channel-label">PHONE / WHATSAPP:</span>
                <div className="channel-numbers">
                  <a href="tel:+918306907788" className="channel-link">+91 8306907788</a>
                  <a href="tel:+919327422792" className="channel-link">+91 9327422792</a>
                </div>
              </div>

              <div className="channel-item">
                <span className="channel-label">DIRECT EMAIL:</span>
                <a href="mailto:pausenvibe@gmail.com" className="channel-link">pausenvibe@gmail.com</a>
              </div>

              <div className="channel-item">
                <span className="channel-label">SANCTUARY HOURS:</span>
                <span className="channel-text">Monday &ndash; Saturday: 7:00 AM &ndash; 7:30 PM IST</span>
                <span className="channel-subtext">Private appointments scheduled by advance reservation</span>
              </div>
            </div>

            <div className="contact-sanctuary-visual">
              <img
                src="/assets/celestial/sanctuary-stones-candle.jpg"
                alt="Zen stones beside a candle reflecting softly on still twilight water"
                className="contact-sanctuary-img"
                decoding="async"
              />
            </div>

            <div className="direct-mailto-card">
              <h4>Direct Email Dispatch</h4>
              <p>Prefer sending an instant email directly from your email client?</p>
              <a 
                href={`mailto:pausenvibe@gmail.com?subject=Session Inquiry - ${encodeURIComponent(formData.service)}&body=Hello Fatema,%0D%0A%0D%0AMy name is ${encodeURIComponent(formData.name || '')}. I am interested in ${encodeURIComponent(formData.service)} (${encodeURIComponent(formData.sessionType)}).%0D%0A%0D%0APhone: ${encodeURIComponent(formData.phone || '')}%0D%0A%0D%0AMessage:%0D%0A${encodeURIComponent(formData.message || '')}`}
                className="btn-secondary direct-mail-btn"
              >
                Open in Email App &rarr;
              </a>
            </div>
          </div>
        </div>

        {/* Interactive Booking & Inquiry Form Column */}
        <div className="contact-form-col">
          <div className="form-wrapper-box" id="book">
            <span className="form-eyebrow">SESSION INQUIRY</span>
            <h3 className="form-title">Reserve Your Sacred Time</h3>
            <p className="form-sub">
              Fill in your details below and our studio concierge will respond within 24 hours.
            </p>

            {submittedSuccess ? (
              <div className="form-success-box" role="status">
                <div className="success-check">&#10003;</div>
                <h4>Inquiry Received with Reverence</h4>
                <p>
                  Thank you, <strong>{formData.name}</strong>. Your request for{' '}
                  <strong>{formData.service}</strong> has been noted. We will contact you at{' '}
                  <strong>{formData.email}</strong> or <strong>{formData.phone}</strong> shortly.
                </p>
                <div className="fallback-mailto-notice">
                  <span>A copy of your inquiry details is also prepared:</span>
                  <a 
                    href={`mailto:pausenvibe@gmail.com?subject=Session Inquiry Confirmation - ${formData.name}&body=Inquiry for ${formData.service}`}
                    className="direct-mail-confirm"
                  >
                    Send Direct Copy to Studio Concierge
                  </a>
                </div>
                <button 
                  className="btn-primary" 
                  onClick={() => {
                    setSubmittedSuccess(false);
                    setFormData({
                      name: '', email: '', phone: '',
                      service: 'Sound Healing & Acoustic Therapy',
                      sessionType: 'In-Studio Private Sanctuary Session',
                      message: '', consent: false
                    });
                  }}
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form className="sanctuary-contact-form" onSubmit={handleSubmit} noValidate>
                {/* Name */}
                <div className="input-group">
                  <label htmlFor="user-name">Your Full Name *</label>
                  <input 
                    id="user-name"
                    type="text" 
                    placeholder="e.g., Ananya Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={errors.name ? 'error' : ''}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-err' : undefined}
                  />
                  {errors.name && <span id="name-err" className="error-text">{errors.name}</span>}
                </div>

                {/* Email & Phone */}
                <div className="input-row-2col">
                  <div className="input-group">
                    <label htmlFor="user-email">Email Address *</label>
                    <input 
                      id="user-email"
                      type="email" 
                      placeholder="e.g., ananya@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={errors.email ? 'error' : ''}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'email-err' : undefined}
                    />
                    {errors.email && <span id="email-err" className="error-text">{errors.email}</span>}
                  </div>

                  <div className="input-group">
                    <label htmlFor="user-phone">Phone Number *</label>
                    <input 
                      id="user-phone"
                      type="tel" 
                      placeholder="+91 ..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={errors.phone ? 'error' : ''}
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? 'phone-err' : undefined}
                    />
                    {errors.phone && <span id="phone-err" className="error-text">{errors.phone}</span>}
                  </div>
                </div>

                {/* Service Dropdown */}
                <div className="input-group">
                  <label htmlFor="service-select">Service Interested In *</label>
                  <select 
                    id="service-select"
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  >
                    <option value="Sound Healing & Acoustic Therapy">Sound Healing &amp; Acoustic Therapy</option>
                    <option value="Chakra Alignment & Subtle Energy">Chakra Alignment &amp; Subtle Energy</option>
                    <option value="Yoga Practices & Mindful Movement">Yoga Practices &amp; Mindful Movement</option>
                    <option value="Pregnancy Yoga / Garbha Sanskar">Pregnancy Yoga / Garbha Sanskar</option>
                    <option value="Guided Meditation & Mindfulness">Guided Meditation &amp; Mindfulness</option>
                    <option value="Ayurvedic Nutrition Guidance">Ayurvedic Nutrition Guidance</option>
                    <option value="Swara Yoga (Curriculum Waitlist)">Swara Yoga (Curriculum Waitlist)</option>
                    <option value="Personalized Holistic Sanctuary Retreat">Personalized Holistic Sanctuary Retreat</option>
                  </select>
                </div>

                {/* Session Type */}
                <div className="input-group">
                  <label htmlFor="session-type">Preferred Session Format</label>
                  <select 
                    id="session-type"
                    value={formData.sessionType}
                    onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                  >
                    <option value="In-Studio Private Sanctuary Session">In-Studio Private Sanctuary Session</option>
                    <option value="Small Community Group Circle">Small Community Group Circle</option>
                    <option value="Online Virtual Guided Session">Online Virtual Guided Session</option>
                  </select>
                </div>

                {/* Message */}
                <div className="input-group">
                  <label htmlFor="user-msg">Your Message / Intentions *</label>
                  <textarea 
                    id="user-msg"
                    rows="4" 
                    placeholder="Tell us what you hope to experience or any specific questions you have..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={errors.message ? 'error' : ''}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'msg-err' : undefined}
                  />
                  {errors.message && <span id="msg-err" className="error-text">{errors.message}</span>}
                </div>

                {/* Consent Checkbox */}
                <div className="consent-checkbox-row">
                  <input 
                    type="checkbox" 
                    id="privacy-consent"
                    checked={formData.consent}
                    onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                    aria-invalid={!!errors.consent}
                  />
                  <label htmlFor="privacy-consent">
                    I consent to Pause &amp; Vibe contacting me regarding this session inquiry. Your information is never sold or shared.
                  </label>
                </div>
                {errors.consent && <span className="error-text">{errors.consent}</span>}
                {submitError && (
                  <p className="error-text" role="alert" style={{ marginTop: '0.75rem', display: 'block' }}>
                    {submitError}
                  </p>
                )}

                {/* Submit Button */}
                <button 
                  type="submit" 
                  className="btn-primary submit-inquiry-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Transmitting with Grace...' : 'Submit Session Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
