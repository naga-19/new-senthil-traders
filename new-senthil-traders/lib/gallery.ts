import type { Locale } from './i18n';

export type GalleryCategory = 'products' | 'business' | 'factory';

export interface GalleryItem {
  id: string;
  src: string;
  category: GalleryCategory;
  title: Record<Locale, string>;
  caption: Record<Locale, string>;
}

/**
 * Representative photographs prepared for Phase 1 UI/UX presentation.
 * Replace with authentic company-owned photography prior to public launch.
 */
export const galleryItems: GalleryItem[] = [
  {
    id: 'prod-groundnut',
    src: '/images/groundnut-cake.jpg',
    category: 'products',
    title: {
      en: 'Groundnut Oil Cake',
      ta: 'நிலக்கடலை புண்ணாக்கு',
      ml: 'നിലക്കടല പിണ്ണാക്ക്',
    },
    caption: {
      en: 'Representative image of natural pressed groundnut oil cake slabs and coarse pieces.',
      ta: 'இயற்கை நிலக்கடலை புண்ணாக்கு தகடுகள் மற்றும் குருணையின் மாதிரிப் படம்.',
      ml: 'പ്രകൃതിദത്ത നിലക്കടല പിണ്ണാക്കിന്റെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'prod-neem-cake',
    src: '/images/neem-cake.jpg',
    category: 'products',
    title: {
      en: 'Neem Cake',
      ta: 'வேப்பம் புண்ணாக்கு',
      ml: 'വേപ്പിൻ പിണ്ണാക്ക്',
    },
    caption: {
      en: 'Representative image of coarse brown neem seed cake meal with fresh neem leaves.',
      ta: 'வேப்பம் புண்ணாக்கு குருணையின் மாதிரிப் படம்.',
      ml: 'വേപ്പിൻ പിണ്ണാക്കിന്റെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'prod-neem-oil',
    src: '/images/neem-oil.jpg',
    category: 'products',
    title: {
      en: 'Neem Oil',
      ta: 'வேப்ப எண்ணெய்',
      ml: 'വേപ്പെണ്ണ',
    },
    caption: {
      en: 'Representative image showcasing cold-pressed amber neem oil.',
      ta: 'வேப்ப எண்ணெயின் மாதிரிப் படம்.',
      ml: 'വേപ്പെണ്ണയുടെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'prod-neem-powder',
    src: '/images/neem-powder.jpg',
    category: 'products',
    title: {
      en: 'Neem Powder',
      ta: 'வேப்பம் தூள்',
      ml: 'വേപ്പിൻ പൊടി',
    },
    caption: {
      en: 'Representative image of finely ground neem powder prepared for trade enquiries.',
      ta: 'நுண்ணிய வேப்பம் தூளின் மாதிரிப் படம்.',
      ml: 'നേർത്ത വേപ്പിൻ പൊടിയുടെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'prod-karanja',
    src: '/images/karanja-cake.jpg',
    category: 'products',
    title: {
      en: 'Karanja Cake',
      ta: 'புங்கம் புண்ணாக்கு',
      ml: 'പൊങ്ങം പിണ്ണാക്ക്',
    },
    caption: {
      en: 'Representative image of karanja (Pongamia) cake chunks and meal.',
      ta: 'புங்கம் புண்ணாக்கின் மாதிரிப் படம்.',
      ml: 'പൊങ്ങം പിണ്ണാക്കിന്റെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'prod-moova',
    src: '/images/moova-cake.jpg',
    category: 'products',
    title: {
      en: 'Moova Cake',
      ta: 'இலுப்பை புண்ணாக்கு',
      ml: 'ഇരിപ്പ പിണ്ണാക്ക്',
    },
    caption: {
      en: 'Representative image of moova (Mahua) pressed oil cake flakes.',
      ta: 'இலுப்பை புண்ணாக்கின் மாதிரிப் படம்.',
      ml: 'ഇരിപ്പ പിണ്ണാക്കിന്റെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'biz-quality',
    src: '/images/quality-inspection.jpg',
    category: 'business',
    title: {
      en: 'Quality Inspection & Handling',
      ta: 'தரப் பரிசோதனை & கையாளுதல்',
      ml: 'ഗുണനിലവാര പരിശോധനയും കൈകാര്യം ചെയ്യലും',
    },
    caption: {
      en: 'Representative image illustrating batch-level visual inspection prior to packing.',
      ta: 'பேக்கிங்கிற்கு முன் தொகுதி வாரியான தரச் சரிபார்ப்பின் மாதிரிப் படம்.',
      ml: 'പാക്കിംഗിന് മുമ്പുള്ള ഗുണനിലവാര പരിശോധനയുടെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'biz-warehouse',
    src: '/images/warehouse-dispatch.jpg',
    category: 'business',
    title: {
      en: 'Wholesale Warehouse & Dispatch',
      ta: 'மொத்த சேமிப்பு கிடங்கு & அனுப்புதல்',
      ml: 'മൊത്തവ്യാപാര വെയർഹൗസും വിതരണവും',
    },
    caption: {
      en: 'Representative view of organized burlap sack storage prepared for bulk loading.',
      ta: 'மொத்த ஏற்றுதலுக்காக ஒழுங்கமைக்கப்பட்ட மூட்டை சேமிப்பின் மாதிரிப் படம்.',
      ml: 'ബൾക്ക് ലോഡിംഗിനായി ക്രമീകരിച്ച ചാക്ക് സംഭരണത്തിന്റെ മാതൃകാ ചിത്രം.',
    },
  },
  {
    id: 'biz-fields',
    src: '/images/hero-farm.jpg',
    category: 'business',
    title: {
      en: 'South Indian Agricultural Roots',
      ta: 'தென்னிந்திய வேளாண் வேர்கள்',
      ml: 'ദക്ഷിണേന്ത്യൻ കാർഷിക പശ്ചാത്തലം',
    },
    caption: {
      en: 'Representative agricultural landscape representing our regional customer base.',
      ta: 'எங்கள் பிராந்திய வாடிக்கையாளர் தளத்தைக் குறிக்கும் வேளாண் காட்சி.',
      ml: 'ഞങ്ങളുടെ പ്രാദേശിക കാർഷിക ഉപഭോക്തൃ മേഖലയെ സൂചിപ്പിക്കുന്ന ചിത്രം.',
    },
  },
  {
    id: 'fac-mill',
    src: '/images/factory-mill.jpg',
    category: 'factory',
    title: {
      en: 'Processing Mill Environment',
      ta: 'பதப்படுத்தும் ஆலை சூழல்',
      ml: 'സംസ്കരണ മിൽ പരിസരം',
    },
    caption: {
      en: 'Representative photograph of a clean oil extraction and oil cake processing facility.',
      ta: 'எண்ணெய் பிழிதல் மற்றும் புண்ணாக்கு தயாரிப்பு ஆலையின் மாதிரிப் படம்.',
      ml: 'എണ്ണ ആട്ടൽ, പിണ്ണാക്ക് സംസ്കരണ മില്ലിന്റെ മാതൃകാ ചിത്രം.',
    },
  },
];
