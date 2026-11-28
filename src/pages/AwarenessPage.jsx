import React from 'react';
import { Link, useRouter } from '../router/Router.jsx';
import ChakraExplorer from '../components/ChakraExplorer.jsx';
import './AwarenessPage.css';

const AWARENESS_ARTICLES = {
  'chakras': {
    id: 'chakras',
    category: 'CHAKRA HEALING',
    title: 'The Seven Subtle Energy Centers: An Introduction to Yogic Subtle Anatomy',
    lead: 'Chakras represent traditional subtle energy vortices along the spinal axis, mapping the dialogue between human consciousness and physical embodiment.',
    readTime: '6 min read',
    sections: [
      {
        heading: 'What Are Chakras?',
        content: 'Derived from the Sanskrit word for "wheel" or "turning circle," chakras are described in classical tantric and yogic texts as focal intersections where prana (life-force energy) converges. Rather than physical organs detectable by anatomical scalpels, chakras function as a profound psychological and spiritual map connecting bodily states with human consciousness.'
      },
      {
        heading: 'The Traditional Seven Vortices',
        content: 'The classical system identifies seven major centers ascending from the base of the spine to the crown of the head: Muladhara (Root), Svadhisthana (Sacral), Manipura (Solar Plexus), Anahata (Heart), Vishuddha (Throat), Ajna (Third Eye), and Sahasrara (Crown). Each center corresponds with specific developmental themes, colors, sound vibrations (Bija mantras), and traditional elements.'
      },
      {
        heading: 'Awareness Practices for Equilibrium',
        content: 'Rather than "forcing" chakras open, holistic yogic wisdom emphasizes removing energetic agitation through honest self-observation, conscious breathwork, and non-judgmental acceptance of your present emotional state.'
      }
    ],
    showChakraExplorer: true
  },
  'sound-healing': {
    id: 'sound-healing',
    category: 'SOUND HEALING',
    title: 'Understanding Vibration: How Acoustic Frequencies Foster Deep Restoration',
    lead: 'Sound is not merely perceived through the ears; every cell in the human body vibrates in response to acoustic resonance.',
    readTime: '5 min read',
    sections: [
      {
        heading: 'What Is Sound Therapy?',
        content: 'Sound therapy is an ancient contemplative practice utilizing overtone-rich instruments — such as quartz crystal singing bowls, bronze Tibetan bowls, gongs, and vocal humming — to immerse the body in harmonic acoustic fields. When exposed to steady acoustic frequencies, the brain naturally synchronizes through a process known as acoustic entrainment.'
      },
      {
        heading: 'Acoustic Relaxation & the Parasympathetic State',
        content: 'In our fast-paced culture, the nervous system often remains trapped in chronic sympathetic "fight or flight." Sound baths create a sensory container where hyper-vigilance drops. As heart rate slows and breathing deepens, restorative alpha and theta brainwaves become dominant.'
      },
      {
        heading: 'Daily Sound Practices',
        content: 'You do not need an elaborate temple to practice sound awareness. Simple daily vocal humming (Brahmari Pranayama), spending 10 minutes in intentional acoustic stillness, or listening to resonant crystal bowl recordings can noticeably settle daily anxiety.'
      }
    ]
  },
  'breath-meditation': {
    id: 'breath-meditation',
    category: 'BREATH & MEDITATION',
    title: 'The Breath as Bridge: Calming the Nervous System from Within',
    lead: 'The breath is the only autonomic bodily function that you can also consciously control at will — making it your most direct lever for emotional self-regulation.',
    readTime: '7 min read',
    sections: [
      {
        heading: 'Breath Awareness (Prana Samyama)',
        content: 'Before attempting complex breathing exercises, true yogic mastery begins with pure observation. Noticing the natural temperature of the air entering the nostrils, the gentle expansion of the lower ribs, and the natural pause between exhalation and inhalation anchors awareness instantly in the present moment.'
      },
      {
        heading: 'The 4-7-8 and Dirga Pranayama Practices',
        content: 'Techniques like extended exhalations trigger the vagus nerve, signaling the heart and adrenal glands that you are safe. Practicing Dirga Pranayama (the three-part breath filling abdomen, diaphragm, and chest) re-educates the diaphragm after years of habitual chest-breathing.'
      },
      {
        heading: 'Meditation Basics & Mindfulness',
        content: 'Meditation is not about eliminating thoughts; it is about changing your relationship to them. When you observe thoughts like clouds drifting across an infinite blue sky, you discover that you are the sky, not the weather.'
      }
    ]
  },
  'conscious-living': {
    id: 'conscious-living',
    category: 'CONSCIOUS LIVING',
    title: 'Mind-Body Awareness in Daily Life: Small Rituals of Inner Peace',
    lead: 'Spiritual practice does not end when you step off the yoga mat; it truly begins in how you wash the dishes, answer emails, and respond to life’s unexpected delays.',
    readTime: '6 min read',
    sections: [
      {
        heading: 'The Architecture of Daily Habits',
        content: 'Our nervous systems are sculpted by our daily repetitions. Beginning the morning with three intentional deep breaths and a glass of warm water rather than immediately reaching for digital notifications sets a foundation of sovereignty rather than reactivity.'
      },
      {
        heading: 'Honoring the Need to Pause',
        content: 'Micro-pauses — pausing for 60 seconds between tasks, feeling both feet firmly on the ground, and softening the jaw — accumulate throughout the day to prevent the chronic exhaustion that so many accept as normal.'
      },
      {
        heading: 'Inner Reflection & Compassionate Boundaries',
        content: 'True conscious living requires learning to say a sacred "no" to draining obligations so you can say a genuine "yes" to your physical, emotional, and spiritual wellbeing.'
      }
    ]
  }
};

export default function AwarenessPage() {
  const { currentPath } = useRouter();

  // Extract article slug: /awareness/:articleId
  const pathParts = currentPath.split('/').filter(Boolean);
  const activeArticleId = pathParts.length > 1 ? pathParts[1] : null;
  const activeArticle = activeArticleId ? AWARENESS_ARTICLES[activeArticleId] : null;

  return (
    <div className="subpage-container awareness-page">
      {/* If viewing a single article */}
      {activeArticle ? (
        <article className="awareness-article-view">
          <div className="breadcrumb-nav">
            <Link to="/awareness" className="breadcrumb-link">&larr; Back to Awareness Knowledge Center</Link>
          </div>

          <header className="article-header">
            <span className="article-category-badge">{activeArticle.category}</span>
            <h1 className="article-title">{activeArticle.title}</h1>
            <div className="article-meta-row">
              <span>Pause &amp; Vibe Educational Series</span>
              <span>&bull;</span>
              <span>{activeArticle.readTime}</span>
            </div>
            <p className="article-lead-paragraph">{activeArticle.lead}</p>
          </header>

          <div className="article-content-body">
            {activeArticle.sections.map((sec, idx) => (
              <div key={idx} className="article-text-section">
                <h2>{sec.heading}</h2>
                <p>{sec.content}</p>
              </div>
            ))}

            {activeArticle.showChakraExplorer && (
              <div className="article-embedded-explorer">
                <ChakraExplorer compact={true} />
              </div>
            )}
          </div>

          {/* Bottom Article CTA */}
          <div className="article-footer-cta">
            <h3>Explore This Practice in Person</h3>
            <p>Join our holistic circles or book a private session at our studio sanctuary.</p>
            <div className="article-cta-btn-row">
              <Link to="/services" className="btn-primary">
                Browse Services
              </Link>
              <Link to="/contact" className="btn-secondary">
                Inquire via Studio &rarr;
              </Link>
            </div>
          </div>
        </article>
      ) : (
        /* Awareness Center Hub Overview */
        <div className="awareness-overview-view">
          <section className="subpage-hero">
            <span className="subpage-eyebrow">SANCTUARY KNOWLEDGE CENTER</span>
            <h1 className="subpage-title">Healing Begins With Awareness</h1>
            <p className="subpage-lead awareness-statement">
              "Understand yourself before you try to transform yourself."
            </p>
            <p className="awareness-intro-text">
              Welcome to our open educational library. Here, we demystify classical yogic concepts, 
              sound resonance, breathwork, and conscious daily living through grounded, compassionate insights.
            </p>
          </section>

          <div className="awareness-cards-grid">
            {Object.values(AWARENESS_ARTICLES).map((art) => (
              <div key={art.id} className="awareness-card">
                <div className="card-top-info">
                  <span className="art-category">{art.category}</span>
                  <span className="art-read-time">{art.readTime}</span>
                </div>
                <h3 className="art-title">{art.title}</h3>
                <p className="art-lead">{art.lead}</p>
                <Link to={`/awareness/${art.id}`} className="art-read-link">
                  Read Educational Article &rarr;
                </Link>
              </div>
            ))}
          </div>

          {/* Ethical Educational Note */}
          <div className="awareness-disclaimer-box">
            <span className="disclaimer-star">&#10022;</span>
            <p>
              The articles and perspectives shared in the Healing Begins With Awareness portal are offered for 
              educational self-reflection and holistic lifestyle enrichment. They are not medical advice, 
              psychiatric diagnoses, or clinical treatments.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
