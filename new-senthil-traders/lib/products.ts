import type { Locale } from './i18n';

export type CategorySlug =
  | 'groundnut-cake'
  | 'neem-cake'
  | 'karanja-cake'
  | 'neem-oil'
  | 'neem-powder'
  | 'moova-cake';

export interface ProductCategory {
  slug: CategorySlug;
  image: string;
  names: Record<Locale, string>;
  shortDesc: Record<Locale, string>;
  group: Record<Locale, string>;
}

export interface Product {
  slug: CategorySlug;
  categorySlug: CategorySlug;
  image: string;
  galleryImages: string[];
  featured: boolean;
  names: Record<Locale, string>;
  shortDescriptions: Record<Locale, string>;
  descriptions: Record<Locale, string>;
  groupLabel: Record<Locale, string>;
  highlights: Record<Locale, string[]>;
  specifications: {
    form: Record<Locale, string>;
    origin: Record<Locale, string>;
    typicalPackaging: Record<Locale, string>;
    application: Record<Locale, string>;
    availability: Record<Locale, string>;
    pricing: Record<Locale, string>;
    labSpecs: Record<Locale, string>;
  };
  packagingOptions: Record<Locale, string[]>;
}

/**
 * Initial Phase 1 catalogue matching the 6 confirmed product categories.
 * Draft notice: Confirm actual grades, lab specifications, packaging sizes,
 * stock availability, and pricing directly with New Senthil Traders before launch.
 */
export const productCategories: ProductCategory[] = [
  {
    slug: 'groundnut-cake',
    image: '/images/groundnut-cake.jpg',
    names: {
      en: 'Groundnut Cake',
      ta: 'நிலக்கடலை புண்ணாக்கு',
      ml: 'നിലക്കടല പിണ്ണാക്ക്',
    },
    shortDesc: {
      en: 'Expeller-pressed natural groundnut oil cake for wholesale enquiry.',
      ta: 'மொத்த விசாரணைக்கான இயற்கை நிலக்கடலை புண்ணாக்கு.',
      ml: 'മൊത്തവ്യാപാര അന്വേഷണത്തിനായുള്ള പ്രകൃതിദത്ത നിലക്കടല പിണ്ണാക്ക്.',
    },
    group: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
  },
  {
    slug: 'neem-cake',
    image: '/images/neem-cake.jpg',
    names: {
      en: 'Neem Cake',
      ta: 'வேப்பம் புண்ணாக்கு',
      ml: 'വേപ്പിൻ പിണ്ണാക്ക്',
    },
    shortDesc: {
      en: 'Natural neem seed cake prepared for agricultural buyer enquiries.',
      ta: 'வேளாண் வாடிக்கையாளர் விசாரணைக்கான வேப்பம் புண்ணாக்கு.',
      ml: 'കാർഷിക ആവശ്യങ്ങൾക്കായുള്ള വേപ്പിൻ പിണ്ണാക്ക്.',
    },
    group: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
  },
  {
    slug: 'karanja-cake',
    image: '/images/karanja-cake.jpg',
    names: {
      en: 'Karanja Cake',
      ta: 'புங்கம் புண்ணாக்கு',
      ml: 'പൊങ്ങം പിണ്ണാക്ക്',
    },
    shortDesc: {
      en: 'Karanja (Pongamia) oil cake available for bulk trade enquiries.',
      ta: 'மொத்த வணிக விசாரணைக்கான புங்கம் புண்ணாக்கு.',
      ml: 'ബൾക്ക് വ്യാപാര അന്വേഷണത്തിനായുള്ള പൊങ്ങം പിണ്ണാക്ക്.',
    },
    group: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
  },
  {
    slug: 'neem-oil',
    image: '/images/neem-oil.jpg',
    names: {
      en: 'Neem Oil',
      ta: 'வேப்ப எண்ணெய்',
      ml: 'വേപ്പെണ്ണ',
    },
    shortDesc: {
      en: 'Neem seed oil offered for commercial and agricultural quotations.',
      ta: 'வணிக மற்றும் வேளாண் விசாரணைக்கான வேப்ப எண்ணெய்.',
      ml: 'വാണിജ്യ, കാർഷിക അന്വേഷണങ്ങൾക്കായുള്ള വേപ്പെണ്ണ.',
    },
    group: { en: 'Natural Oils', ta: 'இயற்கை எண்ணெய்', ml: 'പ്രകൃതിദത്ത എണ്ണ' },
  },
  {
    slug: 'neem-powder',
    image: '/images/neem-powder.jpg',
    names: {
      en: 'Neem Powder',
      ta: 'வேப்பம் தூள்',
      ml: 'വേപ്പിൻ പൊടി',
    },
    shortDesc: {
      en: 'Finely ground neem powder for wholesale and packaging enquiries.',
      ta: 'மொத்த மற்றும் பேக்கிங் விசாரணைக்கான வேப்பம் தூள்.',
      ml: 'മൊത്തവിതരണ അന്വേഷണത്തിനായുള്ള വേപ്പിൻ പൊടി.',
    },
    group: { en: 'Powders', ta: 'தூள்கள்', ml: 'പൊടികൾ' },
  },
  {
    slug: 'moova-cake',
    image: '/images/moova-cake.jpg',
    names: {
      en: 'Moova Cake',
      ta: 'இலுப்பை புண்ணாக்கு',
      ml: 'ഇരിപ്പ പിണ്ണാക്ക്',
    },
    shortDesc: {
      en: 'Moova (Mahua) oil cake available for direct wholesale quotation.',
      ta: 'நேரடி மொத்த விலைப்புள்ளிக்கான இலுப்பை புண்ணாக்கு.',
      ml: 'നേരിട്ടുള്ള മൊത്തവില ക്വട്ടേഷനായുള്ള ഇരിപ്പ പിണ്ണാക്ക്.',
    },
    group: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
  },
];

export const products: Product[] = [
  {
    slug: 'groundnut-cake',
    categorySlug: 'groundnut-cake',
    image: '/images/groundnut-cake.jpg',
    galleryImages: ['/images/groundnut-cake.jpg', '/images/warehouse-dispatch.jpg'],
    featured: true,
    names: {
      en: 'Groundnut Cake',
      ta: 'நிலக்கடலை புண்ணாக்கு',
      ml: 'നിലക്കടല പിണ്ണാക്ക്',
    },
    groupLabel: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
    shortDescriptions: {
      en: 'Natural pressed groundnut oil cake offered for wholesale, dealer, and bulk enquiries.',
      ta: 'மொத்த வியாபாரம் மற்றும் டீலர் விசாரணைகளுக்கான இயற்கை நிலக்கடலை புண்ணாக்கு.',
      ml: 'മൊത്തവ്യാപാരത്തിനും ഡീലർ അന്വേഷണങ്ങൾക്കുമുള്ള പ്രകൃതിദത്ത നിലക്കടല പിണ്ണാക്ക്.',
    },
    descriptions: {
      en: 'Groundnut oil cake is a traditional agricultural byproduct derived after pressing oil from groundnut kernels. New Senthil Traders handles direct wholesale and bulk enquiries for groundnut cake; confirm current grade, slab or crushed form, intended usage, and packing sizes with our team before ordering.',
      ta: 'நிலக்கடலையில் இருந்து எண்ணெய் பிழிந்த பின் கிடைக்கும் பாரம்பரிய வேளாண் பொருளே நிலக்கடலை புண்ணாக்கு ஆகும். தரம், வடிவம் (தகடு / குருணை), பயன்பாடு மற்றும் பேக்கிங் அளவுகளை ஆர்டருக்கு முன் எங்கள் குழுவுடன் உறுதிப்படுத்தவும்.',
      ml: 'നിലക്കടലയിൽ നിന്ന് എണ്ണ ആട്ടിയെടുത്ത ശേഷം ലഭിക്കുന്ന പരമ്പരാഗത കാർഷിക ഉൽപ്പന്നമാണ് നിലക്കടല പിണ്ണാക്ക്. ഓർഡറിന് മുമ്പ് ഗ്രേഡ്, രൂപം, ഉപയോഗം, പാക്കിംഗ് അളവുകൾ എന്നിവ ഞങ്ങളുടെ ടീമുമായി സ്ഥിരീകരിക്കുക.',
    },
    highlights: {
      en: [
        'Available for bulk and wholesale quotation requests',
        'Confirm slab, flake, or crushed form per order',
        'Batch availability and moisture expectations shared upon enquiry',
        'Suitable packing arranged for commercial transport loads',
      ],
      ta: [
        'மொத்த மற்றும் வியாபார விலைப்புள்ளிக்குக் கிடைக்கும்',
        'தகடு அல்லது குருணை வடிவத்தை ஆர்டருக்கு முன் உறுதிப்படுத்தலாம்',
        'இருப்பு மற்றும் ஈரப்பத விவரங்கள் விசாரணையின் போது பகிரப்படும்',
        'வணிக போக்குவரத்துக்கு ஏற்ற பேக்கிங் வசதி',
      ],
      ml: [
        'മൊത്തവ്യാപാര ക്വട്ടേഷൻ ആവശ്യങ്ങൾക്ക് ലഭ്യം',
        'സ്ലാബ് അല്ലെങ്കിൽ പൊടിച്ച രൂപം ഓർഡറിന് മുമ്പ് സ്ഥിരീകരിക്കാം',
        'ലഭ്യതയും ഈർപ്പ വിവരങ്ങളും അന്വേഷണ സമയത്ത് അറിയിക്കും',
        'വാണിജ്യ ഗതാഗതത്തിന് അനുയോജ്യമായ പാക്കിംഗ്',
      ],
    },
    specifications: {
      form: {
        en: 'Slab / Flakes / Coarse Meal (confirm on enquiry)',
        ta: 'தகடு / குருணை / தூள் (விசாரணையில் உறுதிப்படுத்தவும்)',
        ml: 'സ്ലാബ് / ഫ്ലേക്സ് / തരികൾ (അന്വേഷണത്തിൽ സ്ഥിരീകരിക്കുക)',
      },
      origin: {
        en: 'Tamil Nadu, India (Pending confirmation)',
        ta: 'தமிழ்நாடு, இந்தியா (உறுதிப்படுத்தல் நிலுவையில்)',
        ml: 'തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)',
      },
      typicalPackaging: {
        en: 'Jute / HDPE bulk sacks (sizes confirmed on quote)',
        ta: 'சணல் / HDPE மூட்டைகள் (அளவு விசாரணையில் உறுதி செய்யப்படும்)',
        ml: 'ജ്യൂട്ട് / HDPE ചാക്കുകൾ (അളവ് ക്വട്ടേഷനിൽ ഉറപ്പാക്കും)',
      },
      application: {
        en: 'Confirm intended agricultural or feed-grade usage before purchase',
        ta: 'வாங்கும் முன் வேளாண் அல்லது தீவன பயன்பாட்டை உறுதிப்படுத்தவும்',
        ml: 'വാങ്ങുന്നതിന് മുമ്പ് കാർഷിക / തീറ്റ ഉപയോഗം സ്ഥിരീകരിക്കുക',
      },
      availability: {
        en: 'Enquire for current stock',
        ta: 'தற்போதைய இருப்பிற்கு விசாரிக்கவும்',
        ml: 'നിലവിലെ സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
      },
      pricing: {
        en: 'Quote on enquiry (market-linked)',
        ta: 'விசாரணையின் அடிப்படையில் விலைப்புள்ளி',
        ml: 'അന്വേഷണത്തിന്റെ അടിസ്ഥാനത്തിൽ വില',
      },
      labSpecs: {
        en: 'Shared per lot upon enquiry (pending lab sheet upload)',
        ta: 'ஒவ்வொரு தொகுதிக்கும் விசாரணையில் பகிரப்படும்',
        ml: 'ഓരോ ലോട്ടിനും അന്വേഷണത്തിൽ ലഭ്യമാക്കും',
      },
    },
    packagingOptions: {
      en: [
        'Standard wholesale gunny / jute bags (confirm kg per bag)',
        'Moisture-resistant HDPE woven sacks (confirm availability)',
        'Full or part truckload bulk dispatch coordination',
      ],
      ta: [
        'வழக்கமான மொத்த சணல் மூட்டைகள் (எடையை உறுதிப்படுத்தவும்)',
        'HDPE நெசவு மூட்டைகள் (இருப்பை உறுதிப்படுத்தவும்)',
        'முழு அல்லது பகுதி லாரி சுமை அனுப்புதல்',
      ],
      ml: [
        'സാധാരണ മൊത്തവ്യാപാര ചാക്കുകൾ (തൂക്കം സ്ഥിരീകരിക്കുക)',
        'HDPE നെയ്ത ചാക്കുകൾ (ലഭ്യത സ്ഥിരീകരിക്കുക)',
        'പൂർണ്ണ അല്ലെങ്കിൽ ഭാഗിക ലോഡ് വിതരണം',
      ],
    },
  },
  {
    slug: 'neem-cake',
    categorySlug: 'neem-cake',
    image: '/images/neem-cake.jpg',
    galleryImages: ['/images/neem-cake.jpg', '/images/quality-inspection.jpg', '/images/factory-mill.jpg'],
    featured: true,
    names: {
      en: 'Neem Cake',
      ta: 'வேப்பம் புண்ணாக்கு',
      ml: 'വേപ്പിൻ പിണ്ണാക്ക്',
    },
    groupLabel: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
    shortDescriptions: {
      en: 'Natural neem seed cake for agricultural input distributors, farms, and wholesale buyers.',
      ta: 'வேளாண் விநியோகஸ்தர்கள் மற்றும் விவசாயிகளுக்கான இயற்கை வேப்பம் புண்ணாக்கு.',
      ml: 'കാർഷിക വിതരണക്കാർക്കും കർഷകർക്കുമുള്ള പ്രകൃതിദത്ത വേപ്പിൻ പിണ്ണാക്ക്.',
    },
    descriptions: {
      en: 'Neem cake is the solid organic residue obtained after pressing neem seeds for oil. It is widely requested by agricultural distributors, nurseries, and estates. Contact New Senthil Traders to confirm current lot grade, granulation format, packing options, and wholesale pricing.',
      ta: 'வேப்ப விதைகளில் இருந்து எண்ணெய் எடுத்த பிறகு கிடைக்கும் இயற்கை வேளாண் எச்சமே வேப்பம் புண்ணாக்கு ஆகும். தரம், குருணை வடிவம், பேக்கிங் மற்றும் மொத்த விலையை அறிய எங்களைத் தொடர்பு கொள்ளவும்.',
      ml: 'വേപ്പിൻ കുരുവിൽ നിന്ന് എണ്ണ ആട്ടിയെടുത്ത ശേഷം ലഭിക്കുന്ന ജൈവ അവശിഷ്ടമാണ് വേപ്പിൻ പിണ്ണാക്ക്. നിലവിലെ ഗ്രേഡ്, പാക്കിംഗ്, മൊത്തവില എന്നിവയ്ക്കായി ബന്ധപ്പെടുക.',
    },
    highlights: {
      en: [
        'Direct wholesale enquiry channel for estates and dealers',
        'Ask about crushed, coarse meal, or pelletized formats',
        'Lot-level specifications provided upon request',
        'Flexible bulk sack dispatch options',
      ],
      ta: [
        'தோட்டங்கள் மற்றும் வியாபாரிகளுக்கான நேரடி மொத்த விசாரணை',
        'குருணை அல்லது தூள் வடிவங்கள் குறித்து விசாரிக்கலாம்',
        'தொகுதி வாரியான விவரங்கள் கோரிக்கையின் பேரில் பகிரப்படும்',
        'நெகிழ்வான மொத்த மூட்டை அனுப்புதல்',
      ],
      ml: [
        'എസ്റ്റേറ്റുകൾക്കും ഡീലർമാർക്കുമുള്ള നേരിട്ടുള്ള അന്വേഷണ സൗകര്യം',
        'പൊടിച്ചതോ തരിയായതോ ആയ രൂപങ്ങൾ അന്വേഷിക്കാം',
        'ലോട്ട് തലത്തിലുള്ള വിവരങ്ങൾ ആവശ്യപ്പെടുമ്പോൾ നൽകും',
        'ബൾക്ക് ചാക്ക് വിതരണ സൗകര്യം',
      ],
    },
    specifications: {
      form: {
        en: 'Coarse Meal / Granules / Crushed Cake (confirm)',
        ta: 'குருணை / உடைத்த புண்ணாக்கு (உறுதிப்படுத்தவும்)',
        ml: 'തരികൾ / പൊടിച്ച പിണ്ണാക്ക് (സ്ഥിരീകരിക്കുക)',
      },
      origin: {
        en: 'Tamil Nadu, India (Pending confirmation)',
        ta: 'தமிழ்நாடு, இந்தியா (உறுதிப்படுத்தல் நிலுவையில்)',
        ml: 'തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)',
      },
      typicalPackaging: {
        en: 'Woven HDPE / Jute sacks (confirm bag weight)',
        ta: 'HDPE / சணல் மூட்டைகள் (எடையை உறுதிப்படுத்தவும்)',
        ml: 'HDPE / ജ്യൂട്ട് ചാക്കുകൾ (തൂക്കം സ്ഥിരീകരിക്കുക)',
      },
      application: {
        en: 'Agricultural soil input enquiry (confirm usage guidelines)',
        ta: 'வேளாண் மண் மேம்பாட்டு விசாரணை (பயன்பாட்டு வழிகாட்டி உறுதிப்படுத்தவும்)',
        ml: 'കാർഷിക മണ്ണ് സംരക്ഷണ അന്വേഷണം (ഉപയോഗ രീതി സ്ഥിരീകരിക്കുക)',
      },
      availability: {
        en: 'Enquire for current stock',
        ta: 'தற்போதைய இருப்பிற்கு விசாரிக்கவும்',
        ml: 'നിലവിലെ സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
      },
      pricing: {
        en: 'Quote on enquiry (market-linked)',
        ta: 'விசாரணையின் அடிப்படையில் விலைப்புள்ளி',
        ml: 'അന്വേഷണത്തിന്റെ അടിസ്ഥാനത്തിൽ വില',
      },
      labSpecs: {
        en: 'Azadirachtin / oil residue / NPK values shared only if lab-tested per lot',
        ta: 'ஆய்வக அறிக்கை உள்ள தொகுதிகளுக்கு மட்டும் விவரம் பகிரப்படும்',
        ml: 'ലാബ് പരിശോധന ലഭ്യമായ ലോട്ടുകൾക്ക് മാത്രം വിവരങ്ങൾ നൽകും',
      },
    },
    packagingOptions: {
      en: [
        'Bulk woven HDPE bags for moisture protection',
        'Traditional jute gunny sacks on request',
        'Custom wholesale order volume planning (confirm MOQ)',
      ],
      ta: [
        'ஈரப்பத பாதுகாப்பிற்கான HDPE மூட்டைகள்',
        'கோரிக்கையின் பேரில் சணல் மூட்டைகள்',
        'தேவைக்கேற்ப மொத்த ஆர்டர் திட்டமிடல் (MOQ உறுதிப்படுத்தவும்)',
      ],
      ml: [
        'ഈർപ്പം തട്ടാത്ത HDPE ചാക്കുകൾ',
        'ആവശ്യമെങ്കിൽ ജ്യൂട്ട് ചാക്കുകൾ',
        'വ്യാപാര അളവനുസരിച്ചുള്ള ബൾക്ക് പാക്കിംഗ് (MOQ സ്ഥിരീകരിക്കുക)',
      ],
    },
  },
  {
    slug: 'karanja-cake',
    categorySlug: 'karanja-cake',
    image: '/images/karanja-cake.jpg',
    galleryImages: ['/images/karanja-cake.jpg', '/images/warehouse-dispatch.jpg'],
    featured: true,
    names: {
      en: 'Karanja Cake',
      ta: 'புங்கம் புண்ணாக்கு',
      ml: 'പൊങ്ങം പിണ്ണാക്ക്',
    },
    groupLabel: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
    shortDescriptions: {
      en: 'Natural Karanja (Pongamia) cake listing for agricultural wholesale and trade buyers.',
      ta: 'வேளாண் மொத்த வியாபாரிகளுக்கான இயற்கை புங்கம் புண்ணாக்கு.',
      ml: 'കാർഷിക മൊത്തവ്യാപാരികൾക്കായുള്ള പ്രകൃതിദത്ത പൊങ്ങം പിണ്ണാക്ക്.',
    },
    descriptions: {
      en: 'Karanja cake (derived from Pongamia seeds after oil extraction) is supplied on enquiry for agricultural and commercial buyers. Reach out to confirm seasonal availability, particle size, packing format, and current wholesale terms.',
      ta: 'புங்கம் விதைகளில் இருந்து எண்ணெய் எடுத்த பிறகு கிடைக்கும் இயற்கை புண்ணாக்கு ஆகும். பருவகால இருப்பு, அளவு, பேக்கிங் மற்றும் தற்போதைய மொத்த விலை விவரங்களை அறிய தொடர்பு கொள்ளவும்.',
      ml: 'പൊങ്ങം കുരുവിൽ നിന്ന് എണ്ണ എടുത്ത ശേഷം ലഭിക്കുന്ന പ്രകൃതിദത്ത പിണ്ണാക്കാണിത്. സീസണൽ ലഭ്യത, പാക്കിംഗ്, മൊത്തവ്യാപാര നിബന്ധനകൾ എന്നിവ അറിയാൻ ബന്ധപ്പെടുക.',
    },
    highlights: {
      en: [
        'Seasonal sourcing verified per customer enquiry',
        'Available for dealer and estate wholesale requests',
        'Clear confirmation of crushed or coarse cake format',
        'Coordinated dispatch planning across South India',
      ],
      ta: [
        'வாடிக்கையாளர் விசாரணையின் போது பருவகால இருப்பு உறுதி செய்யப்படும்',
        'டீலர் மற்றும் தோட்ட மொத்த ஆர்டர்களுக்கு கிடைக்கும்',
        'உடைத்த அல்லது குருணை வடிவ உறுதிப்படுத்தல்',
        'தென்னிந்தியா முழுவதும் அனுப்புதல் ஒருங்கிணைப்பு',
      ],
      ml: [
        'അന്വേഷണ സമയത്ത് സീസണൽ ലഭ്യത സ്ഥിരീകരിക്കുന്നു',
        'ഡീലർമാർക്കും എസ്റ്റേറ്റുകൾക്കും ബൾക്ക് ഓർഡറുകൾ',
        'പൊടിച്ചതോ തരിയായതോ ആയ രൂപം സ്ഥിരീകരിക്കൽ',
        'ദക്ഷിണേന്ത്യയിലുടനീളം വിതരണ ഏകോപനം',
      ],
    },
    specifications: {
      form: {
        en: 'Crushed Cake / Coarse Meal (confirm on enquiry)',
        ta: 'உடைத்த புண்ணாக்கு / குருணை (உறுதிப்படுத்தவும்)',
        ml: 'പൊടിച്ച പിണ്ണാക്ക് / തരികൾ (സ്ഥിരീകരിക്കുക)',
      },
      origin: {
        en: 'Tamil Nadu, India (Pending confirmation)',
        ta: 'தமிழ்நாடு, இந்தியா (உறுதிப்படுத்தல் நிலுவையில்)',
        ml: 'തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)',
      },
      typicalPackaging: {
        en: 'Bulk HDPE / Jute sacks (sizes confirmed on quote)',
        ta: 'HDPE / சணல் மூட்டைகள் (அளவு விசாரணையில் உறுதி)',
        ml: 'HDPE / ജ്യൂട്ട് ചാക്കുകൾ (അളവ് ക്വട്ടേഷനിൽ)',
      },
      application: {
        en: 'Confirm intended agricultural application with our team',
        ta: 'வேளாண் பயன்பாட்டை எங்கள் குழுவுடன் உறுதிப்படுத்தவும்',
        ml: 'കാർഷിക ഉപയോഗം ഞങ്ങളുടെ ടീമുമായി സ്ഥിരീകരിക്കുക',
      },
      availability: {
        en: 'Seasonal — enquire for current stock',
        ta: 'பருவகால இருப்பு — விசாரிக்கவும்',
        ml: 'സീസണൽ — സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
      },
      pricing: {
        en: 'Quote on enquiry',
        ta: 'விசாரணையில் விலைப்புள்ளி',
        ml: 'അന്വേഷണത്തിൽ വില',
      },
      labSpecs: {
        en: 'Available upon request where lot test reports exist',
        ta: 'ஆய்வக அறிக்கை உள்ள இடங்களில் கோரிக்கைக்கு வழங்கப்படும்',
        ml: 'ലാബ് റിപ്പോർട്ട് ലഭ്യമാണെങ്കിൽ ആവശ്യപ്പെടുമ്പോൾ നൽകും',
      },
    },
    packagingOptions: {
      en: [
        'Dry-stored bulk woven sacks (confirm kg weight)',
        'Standard jute bag option subject to stock',
        'Palletized / stacked loading for wholesale buyers',
      ],
      ta: [
        'உலர் சேமிப்பு நெசவு மூட்டைகள் (எடையை உறுதிப்படுத்தவும்)',
        'இருப்புக்கு ஏற்ப சணல் மூட்டை விருப்பம்',
        'மொத்த வாடிக்கையாளர்களுக்கு ஒழுங்கமைக்கப்பட்ட ஏற்றுதல்',
      ],
      ml: [
        'ഉണങ്ങിയ രീതിയിൽ സൂക്ഷിക്കുന്ന നെയ്ത ചാക്കുകൾ',
        'സ്റ്റോക്ക് അനുസരിച്ച് ജ്യൂട്ട് ചാക്കുകൾ',
        'മൊത്തവ്യാപാര ലോഡിംഗിനുള്ള സജ്ജീകരണം',
      ],
    },
  },
  {
    slug: 'neem-oil',
    categorySlug: 'neem-oil',
    image: '/images/neem-oil.jpg',
    galleryImages: ['/images/neem-oil.jpg', '/images/factory-mill.jpg'],
    featured: true,
    names: {
      en: 'Neem Oil',
      ta: 'வேப்ப எண்ணெய்',
      ml: 'വേപ്പെണ്ണ',
    },
    groupLabel: { en: 'Natural Oils', ta: 'இயற்கை எண்ணெய்', ml: 'പ്രകൃതിദത്ത എണ്ണ' },
    shortDescriptions: {
      en: 'Neem oil offered for commercial, agricultural, and wholesale bulk container enquiries.',
      ta: 'வணிக, வேளாண் மற்றும் மொத்த டிரம்/கேன் விசாரணைகளுக்கான வேப்ப எண்ணெய்.',
      ml: 'വാണിജ്യ, കാർഷിക, ബൾക്ക് കണ്ടെയ്നർ അന്വേഷണങ്ങൾക്കായുള്ള വേപ്പെണ്ണ.',
    },
    descriptions: {
      en: 'Neem oil extracted from neem seeds is available for wholesale enquiry. Contact our team to confirm extraction method, filtration grade, intended end-use, container sizes (cans, drums, or bulk), and current dispatch availability.',
      ta: 'வேப்ப விதைகளில் இருந்து பிழிந்தெடுக்கப்படும் வேப்ப எண்ணெய் மொத்த விசாரணைக்கு கிடைக்கிறது. பிரித்தெடுக்கும் முறை, வடிகட்டல் தரம், பயன்பாடு மற்றும் கேன்/டிரம் அளவுகளை அறிய தொடர்பு கொள்ளவும்.',
      ml: 'വേപ്പിൻ കുരുവിൽ നിന്ന് ആട്ടിയെടുക്കുന്ന വേപ്പെണ്ണ മൊത്തവിതരണ അന്വേഷണങ്ങൾക്ക് ലഭ്യമാണ്. വേർതിരിച്ചെടുക്കുന്ന രീതി, ഗ്രേഡ്, പാക്കിംഗ് അളവുകൾ എന്നിവ സ്ഥിരീകരിക്കാൻ ബന്ധപ്പെടുക.',
    },
    highlights: {
      en: [
        'Enquire for bulk drums, jerry cans, or commercial quantities',
        'Extraction grade and intended usage confirmed before sale',
        'Leak-checked liquid handling and transport preparation',
        'Direct quote reflecting live seed and oil market rates',
      ],
      ta: [
        'மொத்த டிரம், கேன் அல்லது வணிக அளவுகளுக்கு விசாரிக்கலாம்',
        'தரம் மற்றும் பயன்பாடு விற்பனைக்கு முன் உறுதி செய்யப்படும்',
        'பாதுகாப்பான திரவ சேமிப்பு மற்றும் போக்குவரத்து தயார்நிலை',
        'நடப்பு சந்தை விலைக்கு ஏற்ப நேரடி விலைப்புள்ளி',
      ],
      ml: [
        'ഡ്രമ്മുകൾ, കാനുകൾ, വാണിജ്യ അളവുകൾ എന്നിവയ്ക്കായി അന്വേഷിക്കാം',
        'ഗ്രേഡും ഉപയോഗവും വിൽപ്പനയ്ക്ക് മുമ്പ് സ്ഥിരീകരിക്കും',
        'സുരക്ഷിതമായ ലിക്വിഡ് ഹാൻഡ്ലിംഗ് & പാക്കിംഗ്',
        'വിപണി നിരക്കിനനുസരിച്ചുള്ള നേരിട്ടുള്ള ക്വട്ടേഷൻ',
      ],
    },
    specifications: {
      form: {
        en: 'Liquid Oil (confirm filtered/crude grade)',
        ta: 'திரவ எண்ணெய் (தரத்தை உறுதிப்படுத்தவும்)',
        ml: 'ദ്രാവക എണ്ണ (ഫിൽറ്റർ/ക്രൂഡ് ഗ്രേഡ് സ്ഥിരീകരിക്കുക)',
      },
      origin: {
        en: 'Tamil Nadu, India (Pending confirmation)',
        ta: 'தமிழ்நாடு, இந்தியா (உறுதிப்படுத்தல் நிலுவையில்)',
        ml: 'തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)',
      },
      typicalPackaging: {
        en: 'Carboys / HDPE drums / Bulk containers (confirm)',
        ta: 'கேன் / HDPE டிரம் / மொத்த கொள்கலன்கள் (உறுதிப்படுத்தவும்)',
        ml: 'കാനുകൾ / HDPE ഡ്രമ്മുകൾ / ബൾക്ക് (സ്ഥിരീകരിക്കുക)',
      },
      application: {
        en: 'Confirm non-edible agricultural or industrial application',
        ta: 'வேளாண் அல்லது தொழில்துறை பயன்பாட்டை உறுதிப்படுத்தவும்',
        ml: 'കാർഷിക അല്ലെങ്കിൽ വ്യാവസായിക ഉപയോഗം സ്ഥിരീകരിക്കുക',
      },
      availability: {
        en: 'Enquire for current stock',
        ta: 'தற்போதைய இருப்பிற்கு விசாரிக்கவும்',
        ml: 'നിലവിലെ സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
      },
      pricing: {
        en: 'Quote on enquiry (per litre / per kg)',
        ta: 'விசாரணையில் விலைப்புள்ளி (லிட்டர் / கிலோ)',
        ml: 'അന്വേഷണത്തിൽ വില (ലിറ്റർ / കി.ഗ്രാം)',
      },
      labSpecs: {
        en: 'No unverified purity/Azadirachtin ppm claimed; request lot specs',
        ta: 'சரிபார்க்கப்படாத சதவீதம் கூறப்படவில்லை; தொகுதி விவரத்தைக் கேட்கவும்',
        ml: 'സ്ഥിരീകരിക്കാത്ത ppm അവകാശവാദമില്ല; ലോട്ട് വിവരങ്ങൾ ചോദിക്കുക',
      },
    },
    packagingOptions: {
      en: [
        'Sealed HDPE jerry cans / carboys (sizes confirmed on enquiry)',
        'Industrial steel or HDPE drums for bulk buyers',
        'Tanker or multi-drum transport coordination on request',
      ],
      ta: [
        'முத்திரையிடப்பட்ட HDPE கேன்கள் (அளவை உறுதிப்படுத்தவும்)',
        'மொத்த வாடிக்கையாளர்களுக்கு டிரம் பேக்கிங்',
        'தேவைக்கு ஏற்ப போக்குவரத்து ஒருங்கிணைப்பு',
      ],
      ml: [
        'സീൽ ചെയ്ത HDPE കാനുകൾ (അളവ് അന്വേഷണത്തിൽ)',
        'ബൾക്ക് ഉപഭോക്താക്കൾക്കായി ഡ്രം പാക്കിംഗ്',
        'ആവശ്യമെങ്കിൽ ഗതാഗത ഏകോപനം',
      ],
    },
  },
  {
    slug: 'neem-powder',
    categorySlug: 'neem-powder',
    image: '/images/neem-powder.jpg',
    galleryImages: ['/images/neem-powder.jpg', '/images/quality-inspection.jpg'],
    featured: false,
    names: {
      en: 'Neem Powder',
      ta: 'வேப்பம் தூள்',
      ml: 'വേപ്പിൻ പൊടി',
    },
    groupLabel: { en: 'Powders', ta: 'தூள்கள்', ml: 'പൊടികൾ' },
    shortDescriptions: {
      en: 'Finely ground neem powder listing for agricultural, wholesale, and custom-packing enquiries.',
      ta: 'வேளாண் மற்றும் மொத்த பேக்கிங் விசாரணைக்கான நுண்ணிய வேப்பம் தூள்.',
      ml: 'കാർഷിക, മൊത്തവ്യാപാര പാക്കിംഗ് അന്വേഷണങ്ങൾക്കായുള്ള വേപ്പിൻ പൊടി.',
    },
    descriptions: {
      en: 'Neem powder is offered in ground form for business and wholesale enquiries. Please confirm directly whether your requirement is neem leaf powder or finely ground neem seed cake powder, along with mesh size, packaging, and minimum order quantity.',
      ta: 'வணிக மற்றும் மொத்த விசாரணைகளுக்காக வேப்பம் தூள் வழங்கப்படுகிறது. உங்களுக்குத் தேவையானது வேப்பிலை தூளா அல்லது வேப்பம் புண்ணாக்கு தூளா என்பதையும், நய அளவு மற்றும் பேக்கிங்கையும் நேரடியாக உறுதிப்படுத்தவும்.',
      ml: 'വ്യാപാര, മൊത്തവിതരണ അന്വേഷണങ്ങൾക്കായി വേപ്പിൻ പൊടി ലഭ്യമാണ്. വേപ്പില പൊടിയാണോ വേപ്പിൻ പിണ്ണാക്ക് പൊടിയാണോ ആവശ്യമെന്നും പാക്കിംഗും MOQ-ഉം നേരിട്ട് സ്ഥിരീകരിക്കുക.',
    },
    highlights: {
      en: [
        'Clarify leaf vs. seed cake powder base on enquiry',
        'Request mesh/fineness and moisture requirements upfront',
        'Available for wholesale sacks and commercial orders',
        'Direct confirmation of fresh lot availability',
      ],
      ta: [
        'விசாரணையில் வேப்பிலை அல்லது புண்ணாக்கு தூள் என்பதைத் தெளிவுபடுத்தலாம்',
        'நய அளவு மற்றும் ஈரப்பத தேவையைக் குறிப்பிடலாம்',
        'மொத்த மூட்டை மற்றும் வணிக ஆர்டர்களுக்குக் கிடைக்கும்',
        'புதிய தொகுதி இருப்பை நேரடியாக உறுதிப்படுத்தலாம்',
      ],
      ml: [
        'ഇല പൊടിയോ പിണ്ണാക്ക് പൊടിയോ എന്ന് അന്വേഷണത്തിൽ വ്യക്തമാക്കാം',
        'പൊടിയുടെ മൃദുത്വവും ഈർപ്പ ആവശ്യങ്ങളും അറിയിക്കാം',
        'ബൾക്ക് ചാക്കുകളിലും വാണിജ്യ ഓർഡറുകളിലും ലഭ്യം',
        'ലഭ്യത നേരിട്ട് സ്ഥിരീകരിക്കാം',
      ],
    },
    specifications: {
      form: {
        en: 'Fine / Medium Ground Powder (confirm base & mesh)',
        ta: 'நுண்ணிய / நடுத்தர தூள் (அடிப்படை & அளவை உறுதிப்படுத்தவும்)',
        ml: 'നേർത്ത / ഇടത്തരം പൊടി (സ്ഥിരീകരിക്കുക)',
      },
      origin: {
        en: 'Tamil Nadu, India (Pending confirmation)',
        ta: 'தமிழ்நாடு, இந்தியா (உறுதிப்படுத்தல் நிலுவையில்)',
        ml: 'തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)',
      },
      typicalPackaging: {
        en: 'Lined HDPE / Kraft / Jute bags (confirm options)',
        ta: 'லைனர் கொண்ட HDPE / சணல் பைகள் (உறுதிப்படுத்தவும்)',
        ml: 'ലൈനറുള്ള HDPE / ജ്യൂട്ട് ബാഗുകൾ (സ്ഥിരീകരിക്കുക)',
      },
      application: {
        en: 'Confirm agricultural or commercial intended use',
        ta: 'வேளாண் அல்லது வணிக பயன்பாட்டை உறுதிப்படுத்தவும்',
        ml: 'കാർഷിക അല്ലെങ്കിൽ വാണിജ്യ ഉപയോഗം സ്ഥിരീകരിക്കുക',
      },
      availability: {
        en: 'Enquire for current stock',
        ta: 'தற்போதைய இருப்பிற்கு விசாரிக்கவும்',
        ml: 'നിലവിലെ സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
      },
      pricing: {
        en: 'Quote on enquiry',
        ta: 'விசாரணையில் விலைப்புள்ளி',
        ml: 'അന്വേഷണത്തിൽ വില',
      },
      labSpecs: {
        en: 'Moisture & mesh specifications shared per enquiry',
        ta: 'ஈரப்பதம் மற்றும் நய விவரங்கள் விசாரணையில் பகிரப்படும்',
        ml: 'ഈർപ്പവും മറ്റ് വിവരങ്ങളും അന്വേഷണത്തിൽ നൽകും',
      },
    },
    packagingOptions: {
      en: [
        'Moisture-barrier inner lined sacks for fine powder',
        'Wholesale bulk bag sizes confirmed at quotation',
        'Dry storage & clean handling prior to dispatch',
      ],
      ta: [
        'ஈரப்பத தடுப்பு உள் லைனர் கொண்ட மூட்டைகள்',
        'விலைப்புள்ளியின் போது மொத்த மூட்டை அளவுகள் உறுதிப்படுத்தப்படும்',
        'அனுப்பும் முன் உலர் சேமிப்பு மற்றும் தூய கையாளுதல்',
      ],
      ml: [
        'ഈർപ്പം കടക്കാത്ത ഇന്നർ ലൈനറുള്ള ചാക്കുകൾ',
        'ക്വട്ടേഷൻ സമയത്ത് ചാക്ക് അളവുകൾ സ്ഥിരീകരിക്കും',
        'വിതരണത്തിന് മുമ്പ് ഉണങ്ങിയ സംഭരണം',
      ],
    },
  },
  {
    slug: 'moova-cake',
    categorySlug: 'moova-cake',
    image: '/images/moova-cake.jpg',
    galleryImages: ['/images/moova-cake.jpg', '/images/factory-mill.jpg'],
    featured: false,
    names: {
      en: 'Moova Cake',
      ta: 'இலுப்பை புண்ணாக்கு',
      ml: 'ഇരിപ്പ പിണ്ണാക്ക്',
    },
    groupLabel: { en: 'Oil Cakes', ta: 'புண்ணாக்குகள்', ml: 'പിണ്ണാക്കുകൾ' },
    shortDescriptions: {
      en: 'Moova (Mahua / Iluppai) oil cake available for wholesale and agricultural trade enquiries.',
      ta: 'மொத்த மற்றும் வேளாண் வணிக விசாரணைக்கான இலுப்பை புண்ணாக்கு.',
      ml: 'മൊത്തവ്യാപാര, കാർഷിക അന്വേഷണങ്ങൾക്കായുള്ള ഇരിപ്പ (മഹുവ) പിണ്ണാക്ക്.',
    },
    descriptions: {
      en: 'Moova cake (commonly known as Mahua / Iluppai cake) is an oilseed cake requested for select agricultural and commercial applications. Connect with New Senthil Traders to confirm batch availability, form, packaging, and current pricing.',
      ta: 'இலுப்பை புண்ணாக்கு (மஹுவா / மூவா) குறிப்பிட்ட வேளாண் மற்றும் வணிக பயன்பாடுகளுக்காகக் கோரப்படும் எண்ணெய் வித்து புண்ணாக்கு ஆகும். இருப்பு, வடிவம், பேக்கிங் மற்றும் விலையை அறிய தொடர்பு கொள்ளவும்.',
      ml: 'ഇരിപ്പ പിണ്ണാക്ക് (മഹുവ / മൂവ) പ്രത്യേക കാർഷിക, വാണിജ്യ ആവശ്യങ്ങൾക്ക് ഉപയോഗിക്കുന്ന എണ്ണക്കുരു പിണ്ണാക്കാണ്. ലഭ്യത, രൂപം, പാക്കിംഗ്, വില എന്നിവ അറിയാൻ ബന്ധപ്പെടുക.',
    },
    highlights: {
      en: [
        'Direct wholesale enquiry handling for seasonal lots',
        'Confirm cake flake or crushed meal preference',
        'Batch details and intended application verified before order',
        'Arranged in dry, transport-ready bulk sacks',
      ],
      ta: [
        'பருவகால தொகுதிகளுக்கான நேரடி மொத்த விசாரணை',
        'தகடு அல்லது குருணை வடிவ விருப்பத்தை உறுதிப்படுத்தலாம்',
        'ஆர்டருக்கு முன் தொகுதி விவரம் மற்றும் பயன்பாடு சரிபார்க்கப்படும்',
        'போக்குவரத்திற்குத் தயாரான உலர் மூட்டைகளில் வழங்கல்',
      ],
      ml: [
        'സീസണൽ ലോട്ടുകൾക്കായി നേരിട്ടുള്ള മൊത്ത അന്വേഷണം',
        'ഫ്ലേക്സ് അല്ലെങ്കിൽ പൊടിച്ച രൂപം സ്ഥിരീകരിക്കാം',
        'ഓർഡറിന് മുമ്പ് ലോട്ട് വിവരങ്ങളും ഉപയോഗവും ഉറപ്പാക്കും',
        'ഗതാഗതത്തിന് സജ്ജമായ ഉണങ്ങിയ ചാക്കുകളിൽ പാക്കിംഗ്',
      ],
    },
    specifications: {
      form: {
        en: 'Flakes / Coarse Meal / Pressed Cake (confirm)',
        ta: 'தகடு / குருணை / புண்ணாக்கு (உறுதிப்படுத்தவும்)',
        ml: 'ഫ്ലേക്സ് / തരികൾ / പിണ്ണാക്ക് (സ്ഥിരീകരിക്കുക)',
      },
      origin: {
        en: 'Tamil Nadu, India (Pending confirmation)',
        ta: 'தமிழ்நாடு, இந்தியா (உறுதிப்படுத்தல் நிலுவையில்)',
        ml: 'തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)',
      },
      typicalPackaging: {
        en: 'Jute / HDPE bulk sacks (confirm kg weight)',
        ta: 'சணல் / HDPE மூட்டைகள் (எடையை உறுதிப்படுத்தவும்)',
        ml: 'ജ്യൂട്ട് / HDPE ചാക്കുകൾ (തൂക്കം സ്ഥിരീകരിക്കുക)',
      },
      application: {
        en: 'Confirm agricultural or non-edible commercial use',
        ta: 'வேளாண் அல்லது வணிக பயன்பாட்டை உறுதிப்படுத்தவும்',
        ml: 'കാർഷിക അല്ലെങ്കിൽ വാണിജ്യ ഉപയോഗം സ്ഥിരീകരിക്കുക',
      },
      availability: {
        en: 'Seasonal — enquire for current stock',
        ta: 'பருவகால இருப்பு — விசாரிக்கவும்',
        ml: 'സീസണൽ — സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
      },
      pricing: {
        en: 'Quote on enquiry',
        ta: 'விசாரணையில் விலைப்புள்ளி',
        ml: 'അന്വേഷണത്തിൽ വില',
      },
      labSpecs: {
        en: 'Provided upon request where lot tests are available',
        ta: 'ஆய்வக அறிக்கை உள்ள தொகுதிகளுக்கு வழங்கப்படும்',
        ml: 'ലാബ് പരിശോധന ലഭ്യമാണെങ്കിൽ നൽകും',
      },
    },
    packagingOptions: {
      en: [
        'Woven HDPE or jute gunny sacks (confirm standard weight)',
        'Bulk order dispatch coordinated across South India',
        'Moisture-aware warehouse stacking before pickup',
      ],
      ta: [
        'HDPE அல்லது சணல் மூட்டைகள் (வழக்கமான எடையை உறுதிப்படுத்தவும்)',
        'தென்னிந்தியா முழுவதும் மொத்த ஆர்டர் அனுப்புதல்',
        'ஏற்றுவதற்கு முன் ஈரப்பதம் இல்லாத கிடங்கு சேமிப்பு',
      ],
      ml: [
        'HDPE അല്ലെങ്കിൽ ജ്യൂട്ട് ചാക്കുകൾ (തൂക്കം സ്ഥിരീകരിക്കുക)',
        'ദക്ഷിണേന്ത്യയിലുടനീളം ബൾക്ക് വിതരണം',
        'ലോഡിംഗിന് മുമ്പ് സുരക്ഷിതമായ വെയർഹൗസ് സംഭരണം',
      ],
    },
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

export function getRelatedProducts(slug: string, limit = 3): Product[] {
  return products.filter((p) => p.slug !== slug).slice(0, limit);
}

export function getCategoryBySlug(slug: string): ProductCategory | undefined {
  return productCategories.find((c) => c.slug === slug);
}
