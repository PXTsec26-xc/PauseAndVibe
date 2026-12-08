/**
 * Canonical educational dataset for the Pause & Vibe 7-Chakra Emotional Body Map.
 * Coordinates (`xPercent`, `yPercent`) are calibrated against /assets/chakra-body-map.jpg (557x1024).
 */
export const BODY_MAP_CHAKRAS = [
  {
    id: 'muladhara',
    number: 1,
    sanskritDevanagari: 'मूलाधार',
    sanskritName: 'Muladhara',
    englishName: 'Root Chakra',
    colorName: 'Red',
    colorHex: '#ef4444',
    glowRgba: 'rgba(239, 68, 68, 0.72)',
    location: 'Base of the spine',
    themes: ['Grounding', 'Safety', 'Stability', 'Security'],
    description:
      'Traditionally associated with feeling grounded, secure, supported, and connected to the physical world.',
    xPercent: 49.6,
    yPercent: 54.9
  },
  {
    id: 'svadhisthana',
    number: 2,
    sanskritDevanagari: 'स्वाधिष्ठान',
    sanskritName: 'Svadhisthana',
    englishName: 'Sacral Chakra',
    colorName: 'Orange',
    colorHex: '#f97316',
    glowRgba: 'rgba(249, 115, 22, 0.72)',
    location: 'Lower abdomen, below the navel',
    themes: ['Creativity', 'Emotions', 'Pleasure', 'Relationships'],
    description:
      'Traditionally associated with emotional expression, creativity, enjoyment, and connection.',
    xPercent: 49.3,
    yPercent: 46.7
  },
  {
    id: 'manipura',
    number: 3,
    sanskritDevanagari: 'मणिपूर',
    sanskritName: 'Manipura',
    englishName: 'Solar Plexus Chakra',
    colorName: 'Yellow',
    colorHex: '#eab308',
    glowRgba: 'rgba(234, 179, 8, 0.75)',
    location: 'Upper abdomen',
    themes: ['Confidence', 'Personal power', 'Motivation', 'Determination'],
    description:
      'Traditionally associated with self-confidence, personal agency, motivation, and willpower.',
    xPercent: 48.7,
    yPercent: 38.6
  },
  {
    id: 'anahata',
    number: 4,
    sanskritDevanagari: 'अनाहत',
    sanskritName: 'Anahata',
    englishName: 'Heart Chakra',
    colorName: 'Green',
    colorHex: '#22c55e',
    glowRgba: 'rgba(34, 197, 94, 0.75)',
    location: 'Centre of the chest',
    themes: ['Love', 'Compassion', 'Kindness', 'Acceptance'],
    description:
      'Traditionally associated with compassion, emotional connection, empathy, and openness.',
    xPercent: 49.2,
    yPercent: 30.2
  },
  {
    id: 'vishuddha',
    number: 5,
    sanskritDevanagari: 'विशुद्ध',
    sanskritName: 'Vishuddha',
    englishName: 'Throat Chakra',
    colorName: 'Blue',
    colorHex: '#38bdf8',
    glowRgba: 'rgba(56, 189, 248, 0.78)',
    location: 'Throat',
    themes: ['Communication', 'Truth', 'Expression', 'Authenticity'],
    description:
      'Traditionally associated with honest communication, self-expression, and speaking with clarity.',
    xPercent: 49.2,
    yPercent: 21.1
  },
  {
    id: 'ajna',
    number: 6,
    sanskritDevanagari: 'आज्ञा',
    sanskritName: 'Ajna',
    englishName: 'Third Eye Chakra',
    colorName: 'Indigo',
    colorHex: '#6366f1',
    glowRgba: 'rgba(99, 102, 241, 0.78)',
    location: 'Between the eyebrows',
    themes: ['Intuition', 'Insight', 'Awareness', 'Clarity'],
    description:
      'Traditionally associated with intuition, reflection, perception, and inner awareness.',
    xPercent: 48.8,
    yPercent: 10.6
  },
  {
    id: 'sahasrara',
    number: 7,
    sanskritDevanagari: 'सहस्रार',
    sanskritName: 'Sahasrara',
    englishName: 'Crown Chakra',
    colorName: 'Violet',
    colorHex: '#c084fc',
    glowRgba: 'rgba(192, 132, 252, 0.78)',
    location: 'Top of the head',
    themes: ['Spiritual awareness', 'Consciousness', 'Connection'],
    description:
      'Traditionally associated with spiritual reflection, awareness, and a sense of connection.',
    xPercent: 49.1,
    yPercent: 5.2
  }
];
