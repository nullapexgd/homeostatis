const openStaxBase = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/'

function openStax(title: string, page: string) {
  return { title, publisher: 'OpenStax · Rice University', url: openStaxBase + page }
}

export const references = {
  homeostasis: openStax('Homeostasis', '1-5-homeostasis'),
  heart: { title: 'How blood flows through the heart', publisher: 'National Heart, Lung, and Blood Institute · NIH', url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow' },
  vessels: openStax('Blood vessels and circulation', '20-chapter-review'),
  lungs: { title: 'How the lungs work', publisher: 'National Heart, Lung, and Blood Institute · NIH', url: 'https://www.nhlbi.nih.gov/health/lungs/respiratory-system' },
  digestion: { title: 'Your digestive system and how it works', publisher: 'National Institute of Diabetes and Digestive and Kidney Diseases · NIH', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works' },
  nerves: openStax('The nervous system and nervous tissue', '12-chapter-review'),
  senses: openStax('The somatic nervous system', '14-chapter-review'),
  hormones: openStax('The endocrine system', '17-chapter-review'),
  glucose: openStax('The endocrine pancreas', '17-9-the-endocrine-pancreas'),
  bones: openStax('Bone tissue and the skeletal system', '6-chapter-review'),
  muscles: openStax('Muscle tissue', '10-chapter-review'),
  skin: openStax('The integumentary system', '5-chapter-review'),
  kidneys: { title: 'Your kidneys and how they work', publisher: 'National Institute of Diabetes and Digestive and Kidney Diseases · NIH', url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work' },
  fluids: openStax('Fluid, electrolyte, and acid-base balance', '26-chapter-review'),
  immunity: openStax('The lymphatic and immune systems', '21-chapter-review'),
  reproduction: openStax('The reproductive system', '27-chapter-review'),
}

export type ReferenceId = keyof typeof references
