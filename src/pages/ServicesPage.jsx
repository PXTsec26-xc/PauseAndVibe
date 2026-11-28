import React from 'react';
import { Link, useRouter } from '../router/Router.jsx';
import ChakraExplorer from '../components/ChakraExplorer.jsx';
import './ServicesPage.css';

const SERVICES_DATA = {
  'yoga': {
    id: 'yoga',
    title: 'Yoga Practices & Mindful Movement',
    eyebrow: 'SOMATIC EMBODIMENT',
    lead: 'Reconnecting with your body through breath-synchronized posture, mindful balance, and intentional release.',
    pillars: [
      { title: 'Flexibility & Joint Mobility', desc: 'Gentle, progressive stretching honoring your range of motion without force or strain.' },
      { title: 'Core Strength & Posture', desc: 'Developing deep structural support to alleviate modern postural fatigue and cultivate physical resilience.' },
      { title: 'Balance & Proprioception', desc: 'Grounding poses that stabilize the nervous system and sharpen bodily awareness.' },
      { title: 'Stress Release & Decompression', desc: 'Restorative asanas allowing chronically braced muscles to soften and let go.' },
      { title: 'Energy & Mental Focus', desc: 'Rhythmic breath-linked sequences that clear mental fog and channel prana.' },
      { title: 'Reconnecting with Yourself', desc: 'A practice of listening inward, learning to treat your vessel with patience and reverence.' }
    ],
    details: 'Our yoga offerings are structured for practitioners of all experience levels. Rather than treating yoga as an athletic competition, we guide you into a moving meditation where breath leads the movement. Practices support functional mobility, musculoskeletal balance, and peaceful relaxation without promising specific medical outcomes.'
  },
  'chakra-healing': {
    id: 'chakra-healing',
    title: 'Chakra Alignment & Subtle Energy',
    eyebrow: 'VIBRATIONAL REBALANCING',
    lead: 'Understanding the seven traditional spiritual energy vortices along the spinal axis for inner equilibrium.',
    pillars: [
      { title: 'Subtle Anatomy Awareness', desc: 'Learning the traditional locations, colors, elements, and symbolic attributes of the energy centers.' },
      { title: 'Root to Crown Integration', desc: 'Sequential rebalancing from physical grounding (Muladhara) to spiritual expansion (Sahasrara).' },
      { title: 'Somatic Emotional Connection', desc: 'Exploring how subtle blockages and life stresses manifest in our energetic posture.' },
      { title: 'Personalized Energy Consultations', desc: 'One-on-one sessions pairing guided visualization with breathwork and sound resonance.' }
    ],
    interactive: true,
    details: 'In traditional yogic philosophy, chakras are focal points of meditation and subtle energy flow. While distinct from empirical medical science, chakra contemplation offers a time-honored symbolic framework for emotional self-inquiry, grounding, and mindful inner alignment.'
  },
  'sound-healing': {
    id: 'sound-healing',
    title: 'Sound Healing & Acoustic Therapy',
    eyebrow: 'VIBRATION-BASED RELAXATION',
    lead: 'Immerse your cells in therapeutic acoustic waves, crystal singing bowls, and harmonic resonance.',
    pillars: [
      { title: 'Sound Bath Journeys', desc: 'Full-body acoustic immersion lying down comfortably while resonant frequencies wash over the senses.' },
      { title: 'Singing Bowl Frequencies', desc: 'Utilizing precise crystal and bronze bowl vibrations (including 432 Hz and 528 Hz harmonics).' },
      { title: 'Nervous System Soothing', desc: 'Acoustic pacing designed to guide active beta brainwaves into calm alpha and restorative theta states.' },
      { title: 'Sound Healing Library', desc: 'Continuous access to our curated audio sessions for daily home meditation practice.' }
    ],
    hasAudioLink: true,
    details: 'Sound therapy harnesses acoustic resonance and overtone harmonics to promote deep physical relaxation, mental stillness, and stress release. Frequencies are offered within an experiential relaxation context and are not presented as medical cures.'
  },
  'meditation': {
    id: 'meditation',
    title: 'Guided Meditation & Mindfulness',
    eyebrow: 'CULTIVATING STILLNESS',
    lead: 'Step into the sanctuary of the mind, observing thoughts without judgment and resting in timeless presence.',
    pillars: [
      { title: 'Guided Contemplation', desc: 'Gentle vocal guidance leading your attention away from narrative loops into present sensory awareness.' },
      { title: 'Breath Awareness (Anapanasati)', desc: 'Anchoring attention to the natural ebb and flow of breath at the nostrils and abdomen.' },
      { title: 'Body Scan & Somatic Softening', desc: 'Progressively releasing subconscious muscle bracing from crown to toes.' },
      { title: 'Loving-Kindness & Compassion', desc: 'Heart-centered practices cultivating warmth toward self and others.' }
    ],
    statusNotice: 'Proposed group meditation circles and masterclasses are currently being scheduled for the upcoming season. Inquire below to reserve priority notice.',
    details: 'Meditation is the foundational practice of Pause & Vibe. Whether you are new to sitting in silence or seeking to deepen an established practice, our gentle methods honor your natural attention rhythm.'
  },
  'pregnancy-yoga': {
    id: 'pregnancy-yoga',
    title: 'Pregnancy Yoga & Garbha Sanskar',
    eyebrow: 'SACRED MATERNAL WELLNESS',
    lead: 'Nurturing mother and baby through gentle prenatal movement, conscious breathwork, and ancient Garbha Sanskar wisdom.',
    pillars: [
      { title: 'Prenatal Yoga Asana', desc: 'Safe, modified movements supporting pelvic mobility, lower back comfort, and gentle maternal circulation.' },
      { title: 'Conscious Maternal Breathwork', desc: 'Gentle, cooling breathing techniques designed to calm maternal anxiety and prepare for labor.' },
      { title: 'Garbha Sanskar Traditions', desc: 'Holistic practices fostering a calm, peaceful internal womb environment through music, positive thoughts, and mindfulness.' },
      { title: 'Mother & Baby Connection', desc: 'Guided visualizations building deep emotional attunement with your baby throughout each trimester.' }
    ],
    advisory: 'Maternity Health Advisory: Always seek appropriate guidance from your obstetrician or maternity healthcare provider before beginning or modifying any pregnancy movement or breathwork practice. We strictly omit unsupported techniques or vigorous abdominal compression.',
    details: 'Guided by certified Garbha Sanskar Coach Fatema Noorani, this program provides a warm, sacred space for expectant mothers to embrace motherhood with serenity, confidence, and vibrant wellbeing.'
  },
  'ayurvedic-nutrition': {
    id: 'ayurvedic-nutrition',
    title: 'Ayurvedic Nutrition & Yogic Food',
    eyebrow: 'HOLISTIC NOURISHMENT',
    lead: 'Honoring food as sacred prana to support balanced digestion, stable energy, and natural vitality.',
    pillars: [
      { title: 'Traditional Dosha Awareness', desc: 'Understanding the elemental constitution of Vata, Pitta, and Kapha in traditional Ayurvedic thought.' },
      { title: 'Mindful Eating Rituals', desc: 'Cultivating presence at meal times, chewing thoroughly, and listening to natural hunger cues.' },
      { title: 'Digestive Fire (Agni) Support', desc: 'Incorporating warming digestive spices and balanced meal timing according to natural diurnal rhythms.' },
      { title: 'Seasonal & Sattvic Living', desc: 'Choosing fresh, whole, nutrient-dense foods that bring clarity to the mind and lightness to the body.' }
    ],
    advisory: 'Traditional Wellness Note: Ayurvedic nutrition guidance is an educational lifestyle and mindful eating philosophy. It is not intended as medical nutrition therapy, individualized disease management, or clinical dietetics.',
    details: 'Food is the primary medicine of the physical body. Our yogic nutrition philosophy avoids restrictive dogmas, focusing instead on seasonal harmony, digestive ease, and deep appreciation for the nourishment of the earth.'
  },
  'swara-yoga': {
    id: 'swara-yoga',
    title: 'Swara Yoga & Breath Rhythms',
    eyebrow: 'ADVANCED SUBTLE STUDY',
    lead: 'The ancient science of nasal breathing cycles, prana dominance, and cosmic energetic synchronization.',
    pillars: [
      { title: 'Nasal Cycle Awareness (Ida & Pingala)', desc: 'Observing the natural alternating dominance of the left and right nostrils.' },
      { title: 'Lunar & Solar Prana Flow', desc: 'Traditional teachings correlating breath rhythms with mental and physical activity.' },
      { title: 'Harmonizing Sushumna', desc: 'Practices supporting the central balance point where deep meditative states naturally arise.' }
    ],
    isPlaceholderNotice: true,
    statusNotice: 'Editorial Content Status: The detailed formal curriculum and session schedule for Swara Yoga are currently undergoing verified pedagogical review. An informative overview is presented above; verified enrollment options and private consultations will be published upon curriculum finalization.',
    details: 'Swara Yoga is an esoteric classical yogic discipline observing the subtle rhythms of breath and universal prana. We look forward to introducing this profound study in dedicated upcoming study groups.'
  }
};

export default function ServicesPage() {
  const { currentPath } = useRouter();

  // Extract service slug from path: /services/:slug
  const pathParts = currentPath.split('/').filter(Boolean);
  const currentServiceId = pathParts.length > 1 ? pathParts[1] : null;
  const activeService = currentServiceId ? SERVICES_DATA[currentServiceId] : null;

  return (
    <div className="subpage-container services-page">
      {/* If looking at an individual service */}
      {activeService ? (
        <div className="service-detail-view">
          <div className="breadcrumb-nav">
            <Link to="/services" className="breadcrumb-link">&larr; Back to All Services</Link>
          </div>

          <section className="subpage-hero">
            <span className="subpage-eyebrow">{activeService.eyebrow}</span>
            <h1 className="subpage-title">{activeService.title}</h1>
            <p className="subpage-lead">{activeService.lead}</p>
          </section>

          {/* Status / Editorial / Advisory Notices */}
          {activeService.isPlaceholderNotice && (
            <div className="service-editorial-banner">
              <span className="notice-icon">&#9432;</span>
              <div>
                <strong>Curriculum Verification In Progress:</strong>
                <p>{activeService.statusNotice}</p>
              </div>
            </div>
          )}

          {activeService.advisory && (
            <div className="service-advisory-box">
              <span className="advisory-icon">&#9888;</span>
              <p>{activeService.advisory}</p>
            </div>
          )}

          {/* Core Pillars */}
          <section className="service-pillars-section">
            <h2 className="section-title">Core Dimensions &amp; Offerings</h2>
            <div className="service-pillars-grid">
              {activeService.pillars.map((pillar, i) => (
                <div key={i} className="service-pillar-card">
                  <span className="pillar-index">0{i + 1}</span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Detailed Paragraph */}
          <section className="service-narrative-section">
            <h3 className="narrative-heading">Our Holistic Perspective</h3>
            <p className="body-paragraph">{activeService.details}</p>
          </section>

          {/* Embed Interactive Chakra Explorer if Chakra Healing */}
          {activeService.interactive && (
            <section className="service-embedded-tool">
              <ChakraExplorer />
            </section>
          )}

          {/* Link to Sound Library if Sound Healing */}
          {activeService.hasAudioLink && (
            <div className="service-sound-cta-banner">
              <div className="sound-cta-text">
                <h3>Experience Our Frequencies Online</h3>
                <p>Listen to our singing bowls and meditative audio tracks in the interactive sound library.</p>
              </div>
              <Link to="/explore/sound-library" className="btn-primary">
                Open Sound Library &rarr;
              </Link>
            </div>
          )}

          {/* Booking CTA for this service */}
          <div className="service-bottom-cta">
            <h3>Ready to Experience {activeService.title}?</h3>
            <p>Schedule a private consultation or join a mindful studio circle.</p>
            <Link to="/contact" className="btn-primary">
              Inquire About This Service
            </Link>
          </div>
        </div>
      ) : (
        /* Master Services Directory Overview */
        <div className="services-overview-view">
          <section className="subpage-hero">
            <span className="subpage-eyebrow">HEALING DISCIPLINES</span>
            <h1 className="subpage-title">Holistic Healing Offerings</h1>
            <p className="subpage-lead">
              Carefully curated practices designed to restore equilibrium across body, mind, breath, and energy.
            </p>
          </section>

          <div className="services-master-grid">
            {Object.values(SERVICES_DATA).map((srv) => (
              <div key={srv.id} className="service-master-card">
                <span className="card-eyebrow">{srv.eyebrow}</span>
                <h3 className="card-title">{srv.title}</h3>
                <p className="card-lead">{srv.lead}</p>
                <div className="card-footer">
                  <Link to={`/services/${srv.id}`} className="service-card-cta">
                    Explore Offering &rarr;
                  </Link>
                  {srv.isPlaceholderNotice && (
                    <span className="awaiting-tag">Curriculum in Review</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
