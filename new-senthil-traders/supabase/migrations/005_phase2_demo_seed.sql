-- Phase 2 DEMO SEED DATA — New Senthil Traders
-- IMPORTANT: Marked as DEMO DATA. Confirm all grades, packaging, pricing,
-- business contact info, and upload real images to Supabase Storage before launch.
-- Prices are intentionally NULL (quote on enquiry) — no invented prices.
-- Contact fields are intentionally blank — no invented phone/email/address.

begin;

-- ---------------------------------------------------------------------------
-- 1. Categories (6 initial categories)
-- ---------------------------------------------------------------------------
insert into public.categories (name, slug, description, image_url, is_active, sort_order, name_en, name_ta, name_ml)
values
  ('Groundnut Cake', 'groundnut-cake', 'DEMO: Expeller-pressed natural groundnut oil cake.', 'categories/groundnut-cake.jpg', true, 1, 'Groundnut Cake', 'நிலக்கடலை புண்ணாக்கு', 'നിലക്കടല പിണ്ണാക്ക്'),
  ('Neem Cake', 'neem-cake', 'DEMO: Natural neem seed cake for agricultural enquiries.', 'categories/neem-cake.jpg', true, 2, 'Neem Cake', 'வேப்பம் புண்ணாக்கு', 'വേപ്പിൻ പിണ്ണാക്ക്'),
  ('Karanja Cake', 'karanja-cake', 'DEMO: Natural Karanja (Pongamia) oil cake.', 'categories/karanja-cake.jpg', true, 3, 'Karanja Cake', 'புங்கம் புண்ணாக்கு', 'പൊങ്ങം പിണ്ണാക്ക്'),
  ('Neem Oil', 'neem-oil', 'DEMO: Neem oil for agricultural and commercial enquiries.', 'categories/neem-oil.jpg', true, 4, 'Neem Oil', 'வேப்ப எண்ணெய்', 'വേപ്പെണ്ണ'),
  ('Neem Powder', 'neem-powder', 'DEMO: Finely ground neem powder for wholesale enquiries.', 'categories/neem-powder.jpg', true, 5, 'Neem Powder', 'வேப்பம் தூள்', 'വേപ്പിൻ പൊടി'),
  ('Moova Cake', 'moova-cake', 'DEMO: Moova (Mahua / Iluppai) oil cake.', 'categories/moova-cake.jpg', true, 6, 'Moova Cake', 'இலுப்பை புண்ணாக்கு', 'ഇരിപ്പ പിണ്ണാക്ക്')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Category Translations (EN / TA / ML)
-- ---------------------------------------------------------------------------
insert into public.category_translations (category_id, language_code, name, description)
select c.id, v.lang, v.name, v.description
from (values
  ('groundnut-cake', 'en', 'Groundnut Cake', 'Expeller-pressed natural groundnut oil cake for wholesale enquiry.'),
  ('groundnut-cake', 'ta', 'நிலக்கடலை புண்ணாக்கு', 'மொத்த விசாரணைக்கான இயற்கை நிலக்கடலை புண்ணாக்கு.'),
  ('groundnut-cake', 'ml', 'നിലക്കടല പിണ്ണാക്ക്', 'മൊത്തവ്യാപാര അന്വേഷണത്തിനായുള്ള പ്രകൃതിദത്ത നിലക്കടല പിണ്ണാക്ക്.'),
  ('neem-cake', 'en', 'Neem Cake', 'Natural neem seed cake prepared for agricultural buyer enquiries.'),
  ('neem-cake', 'ta', 'வேப்பம் புண்ணாக்கு', 'வேளாண் வாடிக்கையாளர் விசாரணைக்கான வேப்பம் புண்ணாக்கு.'),
  ('neem-cake', 'ml', 'വേപ്പിൻ പിണ്ണാക്ക്', 'കാർഷിക ആവശ്യങ്ങൾക്കായുള്ള വേപ്പിൻ പിണ്ണാക്ക്.'),
  ('karanja-cake', 'en', 'Karanja Cake', 'Karanja (Pongamia) oil cake available for bulk trade enquiries.'),
  ('karanja-cake', 'ta', 'புங்கம் புண்ணாக்கு', 'மொத்த வணிக விசாரணைக்கான புங்கம் புண்ணாக்கு.'),
  ('karanja-cake', 'ml', 'പൊങ്ങം പിണ്ണാക്ക്', 'ബൾക്ക് വ്യാപാര അന്വേഷണത്തിനായുള്ള പൊങ്ങം പിണ്ണാക്ക്.'),
  ('neem-oil', 'en', 'Neem Oil', 'Neem seed oil offered for commercial and agricultural quotations.'),
  ('neem-oil', 'ta', 'வேப்ப எண்ணெய்', 'வணிக மற்றும் வேளாண் விசாரணைக்கான வேப்ப எண்ணெய்.'),
  ('neem-oil', 'ml', 'വേപ്പെണ്ണ', 'വാണിജ്യ, കാർഷിക അന്വേഷണങ്ങൾക്കായുള്ള വേപ്പെണ്ണ.'),
  ('neem-powder', 'en', 'Neem Powder', 'Finely ground neem powder for wholesale and packaging enquiries.'),
  ('neem-powder', 'ta', 'வேப்பம் தூள்', 'மொத்த மற்றும் பேக்கிங் விசாரணைக்கான வேப்பம் தூள்.'),
  ('neem-powder', 'ml', 'വേപ്പിൻ പൊടി', 'മൊത്തവിതരണ അന്വേഷണത്തിനായുള്ള വേപ്പിൻ പൊടി.'),
  ('moova-cake', 'en', 'Moova Cake', 'Moova (Mahua) oil cake available for direct wholesale quotation.'),
  ('moova-cake', 'ta', 'இலுப்பை புண்ணாக்கு', 'நேரடி மொத்த விலைப்புள்ளிக்கான இலுப்பை புண்ணாக்கு.'),
  ('moova-cake', 'ml', 'ഇരിപ്പ പിണ്ണാക്ക്', 'നേരിട്ടുള്ള മൊത്തവില ക്വട്ടേഷനായുള്ള ഇരിപ്പ പിണ്ണാക്ക്.')
) as v(slug, lang, name, description)
join public.categories c on c.slug = v.slug
on conflict (category_id, language_code) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Products (6 DEMO products matching initial categories; price = NULL)
-- ---------------------------------------------------------------------------
insert into public.products (category_id, slug, sku, price, unit, stock_quantity, is_active, is_featured)
select c.id, v.slug, v.sku, null, v.unit, null, true, v.is_featured
from (values
  ('groundnut-cake', 'NST-GNC-DEMO', 'Enquire for qty', true),
  ('neem-cake', 'NST-NMC-DEMO', 'Enquire for qty', true),
  ('karanja-cake', 'NST-KJC-DEMO', 'Enquire for qty', true),
  ('neem-oil', 'NST-NMO-DEMO', 'Enquire for qty', true),
  ('neem-powder', 'NST-NMP-DEMO', 'Enquire for qty', false),
  ('moova-cake', 'NST-MVC-DEMO', 'Enquire for qty', false)
) as v(slug, sku, unit, is_featured)
join public.categories c on c.slug = v.slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Product Translations (EN / TA / ML + structured JSONB specifications)
-- ---------------------------------------------------------------------------
insert into public.product_translations (product_id, language_code, locale, name, short_description, description, specifications)
select p.id, v.lang, v.lang, v.name, v.short_desc, v.description, v.specs::jsonb
from (values
  (
    'groundnut-cake', 'en', 'Groundnut Cake',
    'Natural pressed groundnut oil cake offered for wholesale, dealer, and bulk enquiries.',
    'Groundnut oil cake is a traditional agricultural byproduct derived after pressing oil from groundnut kernels. Confirm current grade, form, intended usage, and packing sizes before ordering.',
    '{"form":"Slab / Flakes / Coarse Meal (confirm)","origin":"Tamil Nadu, India (Pending confirmation)","typicalPackaging":"Jute / HDPE bulk sacks (confirm kg)","application":"Confirm intended agricultural or feed-grade usage","availability":"Enquire for current stock","pricing":"Quote on enquiry","labSpecs":"Shared per lot on enquiry","demo":true}'
  ),
  (
    'groundnut-cake', 'ta', 'நிலக்கடலை புண்ணாக்கு',
    'மொத்த வியாபாரம் மற்றும் டீலர் விசாரணைகளுக்கான இயற்கை நிலக்கடலை புண்ணாக்கு.',
    'நிலக்கடலையில் இருந்து எண்ணெய் பிழிந்த பின் கிடைக்கும் பாரம்பரிய வேளாண் பொருள். ஆர்டருக்கு முன் தரம், வடிவம் மற்றும் பேக்கிங்கை உறுதிப்படுத்தவும்.',
    '{"form":"தகடு / குருணை (உறுதிப்படுத்தவும்)","origin":"தமிழ்நாடு, இந்தியா (நிலுவையில்)","typicalPackaging":"சணல் / HDPE மூட்டைகள்","application":"வேளாண் / தீவன பயன்பாட்டை உறுதிப்படுத்தவும்","availability":"இருப்பிற்கு விசாரிக்கவும்","pricing":"விசாரணையில் விலைப்புள்ளி","labSpecs":"தொகுதி வாரியாக பகிரப்படும்","demo":true}'
  ),
  (
    'groundnut-cake', 'ml', 'നിലക്കടല പിണ്ണാക്ക്',
    'മൊത്തവ്യാപാരത്തിനും ഡീലർ അന്വേഷണങ്ങൾക്കുമുള്ള പ്രകൃതിദത്ത നിലക്കടല പിണ്ണാക്ക്.',
    'നിലക്കടലയിൽ നിന്ന് എണ്ണ ആട്ടിയെടുത്ത ശേഷം ലഭിക്കുന്ന കാർഷിക ഉൽപ്പന്നം. ഗ്രേഡും പാക്കിംഗും സ്ഥിരീകരിക്കുക.',
    '{"form":"സ്ലാബ് / തരികൾ (സ്ഥിരീകരിക്കുക)","origin":"തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)","typicalPackaging":"ജ്യൂട്ട് / HDPE ചാക്കുകൾ","application":"ഉപയോഗം സ്ഥിരീകരിക്കുക","availability":"സ്റ്റോക്കിനായി അന്വേഷിക്കുക","pricing":"അന്വേഷണത്തിൽ വില","labSpecs":"ലോട്ട് തലത്തിൽ നൽകും","demo":true}'
  ),
  (
    'neem-cake', 'en', 'Neem Cake',
    'Natural neem seed cake for agricultural input distributors, farms, and wholesale buyers.',
    'Neem cake is the solid organic residue obtained after pressing neem seeds for oil. Contact New Senthil Traders to confirm grade, granulation format, and packing options.',
    '{"form":"Coarse Meal / Granules (confirm)","origin":"Tamil Nadu, India (Pending confirmation)","typicalPackaging":"Woven HDPE / Jute sacks","application":"Agricultural soil input enquiry","availability":"Enquire for current stock","pricing":"Quote on enquiry","labSpecs":"Shared only if lab-tested per lot","demo":true}'
  ),
  (
    'neem-cake', 'ta', 'வேப்பம் புண்ணாக்கு',
    'வேளாண் விநியோகஸ்தர்கள் மற்றும் விவசாயிகளுக்கான இயற்கை வேப்பம் புண்ணாக்கு.',
    'வேப்ப விதைகளில் இருந்து எண்ணெய் எடுத்த பிறகு கிடைக்கும் இயற்கை எச்சம். தரம் மற்றும் பேக்கிங் விவரங்களை அறிய தொடர்பு கொள்ளவும்.',
    '{"form":"குருணை / உடைத்த புண்ணாக்கு","origin":"தமிழ்நாடு, இந்தியா (நிலுவையில்)","typicalPackaging":"HDPE / சணல் மூட்டைகள்","application":"வேளாண் மண் மேம்பாட்டு விசாரணை","availability":"இருப்பிற்கு விசாரிக்கவும்","pricing":"விசாரணையில் விலைப்புள்ளி","labSpecs":"ஆய்வக அறிக்கை உள்ள தொகுதிகளுக்கு மட்டும்","demo":true}'
  ),
  (
    'neem-cake', 'ml', 'വേപ്പിൻ പിണ്ണാക്ക്',
    'കാർഷിക വിതരണക്കാർക്കും കർഷകർക്കുമുള്ള പ്രകൃതിദത്ത വേപ്പിൻ പിണ്ണാക്ക്.',
    'വേപ്പിൻ കുരുവിൽ നിന്ന് എണ്ണ ആട്ടിയെടുത്ത ശേഷം ലഭിക്കുന്ന ജൈവ അവശിഷ്ടം. ഗ്രേഡും പാക്കിംഗും ചോദിക്കുക.',
    '{"form":"തരികൾ / പൊടിച്ച പിണ്ണാക്ക്","origin":"തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)","typicalPackaging":"HDPE / ജ്യൂട്ട് ചാക്കുകൾ","application":"കാർഷിക മണ്ണ് സംരക്ഷണ അന്വേഷണം","availability":"സ്റ്റോക്കിനായി അന്വേഷിക്കുക","pricing":"അന്വേഷണത്തിൽ വില","labSpecs":"ലാബ് റിപ്പോർട്ട് ലഭ്യമായ ലോട്ടുകൾക്ക് മാത്രം","demo":true}'
  ),
  (
    'karanja-cake', 'en', 'Karanja Cake',
    'Natural Karanja (Pongamia) cake listing for agricultural wholesale and trade buyers.',
    'Karanja cake derived from Pongamia seeds after oil extraction. Confirm seasonal availability, particle size, packing format, and wholesale terms.',
    '{"form":"Crushed Cake / Coarse Meal (confirm)","origin":"Tamil Nadu, India (Pending confirmation)","typicalPackaging":"Bulk HDPE / Jute sacks","application":"Confirm intended agricultural application","availability":"Seasonal — enquire for stock","pricing":"Quote on enquiry","labSpecs":"Shared on request when available","demo":true}'
  ),
  (
    'karanja-cake', 'ta', 'புங்கம் புண்ணாக்கு',
    'வேளாண் மொத்த வியாபாரிகளுக்கான இயற்கை புங்கம் புண்ணாக்கு.',
    'புங்கம் விதைகளில் இருந்து எண்ணெய் எடுத்த பிறகு கிடைக்கும் புண்ணாக்கு. பருவகால இருப்பை உறுதிப்படுத்த தொடர்பு கொள்ளவும்.',
    '{"form":"உடைத்த புண்ணாக்கு / குருணை","origin":"தமிழ்நாடு, இந்தியா (நிலுவையில்)","typicalPackaging":"HDPE / சணல் மூட்டைகள்","application":"வேளாண் பயன்பாட்டை உறுதிப்படுத்தவும்","availability":"பருவகால இருப்பு — விசாரிக்கவும்","pricing":"விசாரணையில் விலைப்புள்ளி","labSpecs":"கோரிக்கையின் பேரில் வழங்கப்படும்","demo":true}'
  ),
  (
    'karanja-cake', 'ml', 'പൊങ്ങം പിണ്ണാക്ക്',
    'കാർഷിക മൊത്തവ്യാപാരികൾക്കായുള്ള പ്രകൃതിദത്ത പൊങ്ങം പിണ്ണാക്ക്.',
    'പൊങ്ങം കുരുവിൽ നിന്ന് എണ്ണ എടുത്ത ശേഷം ലഭിക്കുന്ന പിണ്ണാക്ക്. സീസണൽ ലഭ്യത ഉറപ്പാക്കുക.',
    '{"form":"പൊടിച്ച പിണ്ണാക്ക് / തരികൾ","origin":"തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)","typicalPackaging":"HDPE / ജ്യൂട്ട് ചാക്കുകൾ","application":"കാർഷിക ഉപയോഗം സ്ഥിരീകരിക്കുക","availability":"സീസണൽ — അന്വേഷിക്കുക","pricing":"അന്വേഷണത്തിൽ വില","labSpecs":"ലഭ്യമാണെങ്കിൽ നൽകും","demo":true}'
  ),
  (
    'neem-oil', 'en', 'Neem Oil',
    'Neem oil offered for commercial, agricultural, and wholesale bulk container enquiries.',
    'Neem oil extracted from neem seeds. Confirm extraction method, filtration grade, intended end-use, and container sizes directly with our team.',
    '{"form":"Liquid Oil (confirm grade)","origin":"Tamil Nadu, India (Pending confirmation)","typicalPackaging":"Carboys / HDPE drums / Bulk","application":"Confirm non-edible agricultural or industrial use","availability":"Enquire for current stock","pricing":"Quote on enquiry (per L / kg)","labSpecs":"No unverified ppm claimed; request lot specs","demo":true}'
  ),
  (
    'neem-oil', 'ta', 'வேப்ப எண்ணெய்',
    'வணிக, வேளாண் மற்றும் மொத்த டிரம்/கேன் விசாரணைகளுக்கான வேப்ப எண்ணெய்.',
    'வேப்ப விதைகளில் இருந்து பிழிந்தெடுக்கப்படும் வேப்ப எண்ணெய். தரம் மற்றும் டிரம் அளவுகளை அறிய தொடர்பு கொள்ளவும்.',
    '{"form":"திரவ எண்ணெய் (தரத்தை உறுதிப்படுத்தவும்)","origin":"தமிழ்நாடு, இந்தியா (நிலுவையில்)","typicalPackaging":"கேன் / HDPE டிரம்","application":"வேளாண் / தொழில்துறை பயன்பாட்டை உறுதிப்படுத்தவும்","availability":"இருப்பிற்கு விசாரிக்கவும்","pricing":"விசாரணையில் விலைப்புள்ளி","labSpecs":"சரிபார்க்கப்படாத ppm கூறப்படவில்லை","demo":true}'
  ),
  (
    'neem-oil', 'ml', 'വേപ്പെണ്ണ',
    'വാണിജ്യ, കാർഷിക, ബൾക്ക് കണ്ടെയ്നർ അന്വേഷണങ്ങൾക്കായുള്ള വേപ്പെണ്ണ.',
    'വേപ്പിൻ കുരുവിൽ നിന്ന് ആട്ടിയെടുക്കുന്ന വേപ്പെണ്ണ. ഗ്രേഡും പാക്കിംഗ് അളവുകളും സ്ഥിരീകരിക്കുക.',
    '{"form":"ദ്രാവക എണ്ണ (ഗ്രേഡ് സ്ഥിരീകരിക്കുക)","origin":"തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)","typicalPackaging":"കാനുകൾ / HDPE ഡ്രമ്മുകൾ","application":"കാർഷിക / വ്യാവസായിക ഉപയോഗം സ്ഥിരീകരിക്കുക","availability":"സ്റ്റോക്കിനായി അന്വേഷിക്കുക","pricing":"അന്വേഷണത്തിൽ വില","labSpecs":"സ്ഥിരീകരിക്കാത്ത ppm അവകാശവാദമില്ല","demo":true}'
  ),
  (
    'neem-powder', 'en', 'Neem Powder',
    'Finely ground neem powder listing for agricultural, wholesale, and custom-packing enquiries.',
    'Neem powder offered in ground form. Confirm whether requirement is leaf powder or neem seed cake powder, along with mesh size and MOQ.',
    '{"form":"Fine / Medium Ground Powder (confirm base)","origin":"Tamil Nadu, India (Pending confirmation)","typicalPackaging":"Lined HDPE / Jute bags","application":"Confirm agricultural or commercial use","availability":"Enquire for current stock","pricing":"Quote on enquiry","labSpecs":"Moisture & mesh shared per enquiry","demo":true}'
  ),
  (
    'neem-powder', 'ta', 'வேப்பம் தூள்',
    'வேளாண் மற்றும் மொத்த பேக்கிங் விசாரணைக்கான நுண்ணிய வேப்பம் தூள்.',
    'வணிக மற்றும் மொத்த விசாரணைகளுக்கான வேப்பம் தூள். வேப்பிலை அல்லது புண்ணாக்கு தூள் என்பதை உறுதிப்படுத்தவும்.',
    '{"form":"நுண்ணிய / நடுத்தர தூள்","origin":"தமிழ்நாடு, இந்தியா (நிலுவையில்)","typicalPackaging":"லைனர் கொண்ட HDPE / சணல் பைகள்","application":"வேளாண் / வணிக பயன்பாடு","availability":"இருப்பிற்கு விசாரிக்கவும்","pricing":"விசாரணையில் விலைப்புள்ளி","labSpecs":"ஈரப்பதம் & நய அளவு விசாரணையில்","demo":true}'
  ),
  (
    'neem-powder', 'ml', 'വേപ്പിൻ പൊടി',
    'കാർഷിക, മൊത്തവ്യാപാര പാക്കിംഗ് അന്വേഷണങ്ങൾക്കായുള്ള വേപ്പിൻ പൊടി.',
    'ഇല പൊടിയാണോ പിണ്ണാക്ക് പൊടിയാണോ ആവശ്യമെന്നും പാക്കിംഗും MOQ-ഉം നേരിട്ട് സ്ഥിരീകരിക്കുക.',
    '{"form":"നേർത്ത / ഇടത്തരം പൊടി","origin":"തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)","typicalPackaging":"ലൈനറുള്ള HDPE / ജ്യൂട്ട് ബാഗുകൾ","application":"കാർഷിക / വാണിജ്യ ഉപയോഗം","availability":"സ്റ്റോക്കിനായി അന്വേഷിക്കുക","pricing":"അന്വേഷണത്തിൽ വില","labSpecs":"ഈർപ്പ വിവരങ്ങൾ അന്വേഷണത്തിൽ","demo":true}'
  ),
  (
    'moova-cake', 'en', 'Moova Cake',
    'Moova (Mahua / Iluppai) oil cake available for wholesale and agricultural trade enquiries.',
    'Moova (Mahua / Iluppai) oilseed cake requested for select agricultural and commercial applications. Confirm batch availability, form, and pricing.',
    '{"form":"Flakes / Coarse Meal (confirm)","origin":"Tamil Nadu, India (Pending confirmation)","typicalPackaging":"Jute / HDPE bulk sacks","application":"Confirm agricultural or non-edible commercial use","availability":"Seasonal — enquire for stock","pricing":"Quote on enquiry","labSpecs":"Shared on request when available","demo":true}'
  ),
  (
    'moova-cake', 'ta', 'இலுப்பை புண்ணாக்கு',
    'மொத்த மற்றும் வேளாண் வணிக விசாரணைக்கான இலுப்பை புண்ணாக்கு.',
    'குறிப்பிட்ட வேளாண் மற்றும் வணிக பயன்பாடுகளுக்கான இலுப்பை (மஹுவா) புண்ணாக்கு. இருப்பு மற்றும் விலையை அறிய தொடர்பு கொள்ளவும்.',
    '{"form":"தகடு / குருணை","origin":"தமிழ்நாடு, இந்தியா (நிலுவையில்)","typicalPackaging":"சணல் / HDPE மூட்டைகள்","application":"வேளாண் / வணிக பயன்பாடு","availability":"பருவகால இருப்பு — விசாரிக்கவும்","pricing":"விசாரணையில் விலைப்புள்ளி","labSpecs":"கோரிக்கையின் பேரில் வழங்கப்படும்","demo":true}'
  ),
  (
    'moova-cake', 'ml', 'ഇരിപ്പ പിണ്ണാക്ക്',
    'മൊത്തവ്യാപാര, കാർഷിക അന്വേഷണങ്ങൾക്കായുള്ള ഇരിപ്പ (മഹുവ) പിണ്ണാക്ക്.',
    'പ്രത്യേക കാർഷിക, വാണിജ്യ ആവശ്യങ്ങൾക്കുള്ള ഇരിപ്പ (മഹുവ) പിണ്ണാക്ക്. ലഭ്യതയും വിലയും അറിയാൻ ബന്ധപ്പെടുക.',
    '{"form":"ഫ്ലേക്സ് / തരികൾ","origin":"തമിഴ്നാട്, ഇന്ത്യ (സ്ഥിരീകരണം ബാക്കി)","typicalPackaging":"ജ്യൂട്ട് / HDPE ചാക്കുകൾ","application":"കാർഷിക / വാണിജ്യ ഉപയോഗം","availability":"സീസണൽ — അന്വേഷിക്കുക","pricing":"അന്വേഷണത്തിൽ വില","labSpecs":"ലഭ്യമാണെങ്കിൽ നൽകും","demo":true}'
  )
) as v(slug, lang, name, short_desc, description, specs)
join public.products p on p.slug = v.slug
on conflict (product_id, language_code) do nothing;

-- ---------------------------------------------------------------------------
-- 5. Product Images (Storage-relative paths inside `product-images` bucket)
-- Upload matching files to Supabase Storage bucket `product-images`.
-- ---------------------------------------------------------------------------
insert into public.product_images (product_id, storage_path, alt_text, alt_en, alt_ta, alt_ml, sort_order, is_primary)
select p.id, v.path, v.alt_en, v.alt_en, v.alt_ta, v.alt_ml, 1, true
from (values
  ('groundnut-cake', 'products/groundnut-cake.jpg', 'Groundnut Cake', 'நிலக்கடலை புண்ணாக்கு', 'നിലക്കടല പിണ്ണാക്ക്'),
  ('neem-cake', 'products/neem-cake.jpg', 'Neem Cake', 'வேப்பம் புண்ணாக்கு', 'വേപ്പിൻ പിണ്ണാക്ക്'),
  ('karanja-cake', 'products/karanja-cake.jpg', 'Karanja Cake', 'புங்கம் புண்ணாக்கு', 'പൊങ്ങം പിണ്ണാക്ക്'),
  ('neem-oil', 'products/neem-oil.jpg', 'Neem Oil', 'வேப்ப எண்ணெய்', 'വേപ്പെണ്ണ'),
  ('neem-powder', 'products/neem-powder.jpg', 'Neem Powder', 'வேப்பம் தூள்', 'വേപ്പിൻ പൊടി'),
  ('moova-cake', 'products/moova-cake.jpg', 'Moova Cake', 'இலுப்பை புண்ணாக்கு', 'ഇരിപ്പ പിണ്ണാക്ക്')
) as v(slug, path, alt_en, alt_ta, alt_ml)
join public.products p on p.slug = v.slug
where not exists (
  select 1 from public.product_images pi
  where pi.product_id = p.id and pi.is_primary = true
);

-- ---------------------------------------------------------------------------
-- 6. Site Content (Baseline trilingual CMS entries)
-- ---------------------------------------------------------------------------
insert into public.site_content (content_key, language_code, locale, title, description, content, body)
values
  ('home_hero', 'en', 'en', 'Quality Agricultural Products. Trusted Wholesale Supply.', 'Direct enquiries for Groundnut Cake, Neem Cake, Karanja Cake, Neem Oil, Neem Powder, and Moova Cake.', 'DEMO content — confirm final hero copy with New Senthil Traders.', 'DEMO content — confirm final hero copy with New Senthil Traders.'),
  ('home_hero', 'ta', 'ta', 'தரமான வேளாண் பொருட்கள். நம்பகமான மொத்த விநியோகம்.', 'நிலக்கடலை, வேப்பம், புங்கம், இலுப்பை புண்ணாக்கு, வேப்ப எண்ணெய் மற்றும் வேப்பம் தூள்.', 'மாதிரி உள்ளடக்கம் — இறுதி உரையை உறுதிப்படுத்தவும்.', 'மாதிரி உள்ளடக்கம் — இறுதி உரையை உறுதிப்படுத்தவும்.'),
  ('home_hero', 'ml', 'ml', 'ഗുണമേന്മയുള്ള കാർഷിക ഉൽപ്പന്നങ്ങൾ. വിശ്വസനീയമായ മൊത്തവിതരണം.', 'നിലക്കടല, വേപ്പിൻ, പൊങ്ങം, ഇരിപ്പ പിണ്ണാക്ക്, വേപ്പെണ്ണ, വേപ്പിൻ പൊടി.', 'മാതൃകാ ഉള്ളടക്കം — അന്തിമ വാചകം സ്ഥിരീകരിക്കുക.', 'മാതൃകാ ഉള്ളടക്കം — അന്തിമ വാചകം സ്ഥിരീകരിക്കുക.')
on conflict (content_key, language_code) do nothing;

-- ---------------------------------------------------------------------------
-- 7. Site Settings (Safe unverified placeholders — no invented contacts)
-- ---------------------------------------------------------------------------
insert into public.site_settings (key, setting_key, value, setting_value)
values
  ('business_profile', 'business_profile', '{"brand_name":"New Senthil Traders","region":"Tamil Nadu, India","verified":false}'::jsonb, '{"brand_name":"New Senthil Traders","region":"Tamil Nadu, India","verified":false}'::jsonb),
  ('contact_info', 'contact_info', '{"phone":null,"email":null,"whatsapp":null,"address":null,"maps_embed_url":null,"verified":false}'::jsonb, '{"phone":null,"email":null,"whatsapp":null,"address":null,"maps_embed_url":null,"verified":false}'::jsonb)
on conflict (setting_key) do nothing;

commit;
