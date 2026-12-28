// Editorial guides (SEO content). Plain data on purpose: no imports, so scripts and tests can read it directly.
// Rules mirrored from src/seo/meta.js: no medical claims, no prices, no reviews. Product links reference the real
// catalogue slugs; descriptions describe only what the product records already state.

export const blogPosts = [
  {
    slug: 'how-to-choose-a-sunscreen-in-nepal',
    title: 'How to Choose a Sunscreen in Nepal: SPF and PA Explained',
    description:
      "What SPF and PA actually mean, why Nepal's sun is stronger at altitude, and how to apply and reapply sunscreen so it does its job. A plain-language guide.",
    datePublished: '2026-12-23',
    section: 'Sun Care',
    intro: [
      'Sunscreen is the one skincare step almost everyone under-uses, and in Nepal the sun gives extra reasons not to skip it. Between the altitude, long outdoor commutes and months of clear skies, daily UV exposure adds up faster than most people expect.',
      'This guide explains the labels, the application habits that matter most, and what actually counts as good sun protection for everyday life in Kathmandu, Pokhara and beyond.',
    ],
    sections: [
      {
        h: 'What SPF and PA mean on the label',
        p: [
          'SPF describes how much longer skin protected by the product takes to redden compared with unprotected skin. SPF 50 filters the vast majority of UVB rays - the ones that cause sunburn - but only when the layer on your skin is thick enough and even.',
          'The PA rating (PA+, PA++, PA+++ and so on) is about UVA: the rays that pass through clouds and windows and contribute to tanning, dark spots and premature ageing over time. A broad-spectrum product with a high PA rating is what protects tone and texture, not just against sunburn.',
        ],
      },
      {
        h: 'Why altitude makes Nepal different',
        p: [
          'UV levels rise with altitude: a common rule of thumb from the World Health Organization is roughly 10% more UV for every 1,000 metres you climb. Kathmandu already sits around 1,400 metres, and trekking routes go far higher.',
          'Add reflective surfaces - water, snow, bright concrete - and exposure climbs further. If you spend weekends hiking or work outdoors, a water-resistant, broad-spectrum sunscreen and a hat do more together than any single product can.',
        ],
      },
      {
        h: 'How to apply it so it actually works',
        p: [
          'Under-application is the most common mistake. The standard reference dose is two finger-lengths of product for the face and neck, applied as the last morning step before going out.',
        ],
        list: [
          'Apply sunscreen every morning as the final step of your routine, before makeup or outdoors time.',
          'Reapply every two to three hours of continuous sun exposure, especially outdoors, while commuting or at higher altitudes.',
          'Cover often-missed spots: ears, the back of the neck, eyelids and the backs of hands.',
          'On cloudy days, keep the habit - UVA passes through cloud cover year-round.',
        ],
      },
      {
        h: 'Choosing a texture you will actually use',
        p: [
          'The best sunscreen is the one you apply daily without complaint. Creams suit dry or normal skin; lighter lotions and matte-finish, tinted formulas suit oily or combination skin that dislikes a greasy feel. A tinted formula can also even the look of skin tone while it protects.',
          'Dermaclick offers two broad-spectrum options: a hydrating Sunscreen Cream with SPF 50 PA+++ and hyaluronic acid, and a water-resistant Tinted Sunscreen Lotion with SPF 50 PA+++ and a matte finish. Both are designed for all skin types and daily use.',
        ],
      },
    ],
    products: [
      { slug: 'dermaclick-sunscreen-cream', name: 'Dermaclick Sunscreen Cream', note: 'SPF 50 PA+++ with 1% hyaluronic acid and vitamin E for daily, comfortable wear.' },
      { slug: 'dermaclick-tinted-sunscreen-lotion-spf-50-pa', name: 'Dermaclick Tinted Sunscreen Lotion SPF 50 PA+++', note: 'Matte, water-resistant finish with zinc oxide and titanium dioxide.' },
    ],
    categories: [{ slug: 'sun-care', name: 'Sun Care' }],
    faqs: [
      { q: 'Do I need sunscreen indoors or on cloudy days in Nepal?', a: 'UVA rays pass through clouds and window glass, so if you sit near windows or commute daily, a morning application still earns its place. Reapplication matters mainly when you are outdoors.' },
      { q: 'Which SPF should I use day to day?', a: 'A broad-spectrum SPF 50 with a high PA rating is a sensible daily choice in Nepal, applied generously and reapplied during long outdoor exposure.' },
      { q: 'Can oily skin wear sunscreen without feeling greasy?', a: 'Yes. Lightweight or matte-finish lotions are designed for this. Look for a finish described as matte or non-greasy and apply the two-finger dose rather than skipping the step.' },
    ],
  },
  {
    slug: 'vitamin-c-serum-guide-nepal',
    title: 'Vitamin C Serum Guide: How to Start and What to Expect',
    description:
      'What a 10% vitamin C serum is designed to do, where it fits in a routine, and how to pair it with moisturiser and sunscreen. A practical guide for Nepal.',
    datePublished: '2026-12-23',
    section: 'Serum',
    intro: [
      'Vitamin C is one of the most-searched skincare ingredients in Nepal, and also one of the most misused. Used well, a vitamin C serum is a simple morning step focused on brighter-looking, more even-toned skin.',
      'Here is what to expect from a serum, how to layer it, and how to tell whether it is working for you.',
    ],
    sections: [
      {
        h: 'What a vitamin C serum is designed to do',
        p: [
          'In skincare, vitamin C is an antioxidant. Formulas are designed to improve the look of uneven tone and dullness and to support smoother-looking skin over weeks of consistent use, not overnight.',
          'Concentration matters. A 10% vitamin C serum is a common, well-tolerated strength for daily use - strong enough to be purposeful, gentle enough for most skin types to start with.',
        ],
      },
      {
        h: 'Where it fits in a morning routine',
        p: [
          'The usual order is simple: cleanse, apply the vitamin C serum to dry skin, follow with moisturiser, and finish with sunscreen. Sunscreen is not optional in this pairing - antioxidant care and UV protection each cover what the other cannot.',
        ],
        list: [
          'Morning: gentle cleanser, then vitamin C serum, then moisturiser, then sunscreen.',
          'Evening: cleanse to remove the day, then moisturise. Keep stronger actives on separate routines unless your skin is used to them.',
          'Start once daily. If your skin is new to serums, every other morning for the first couple of weeks is a reasonable pace.',
        ],
      },
      {
        h: 'How to tell if it suits you',
        p: [
          'Give a new serum a fair trial: consistent use for four to six weeks tells you more than any single day. A short patch test on the inner arm for a day or two before first use is a sensible habit with any new product.',
          'If your focus is oil control rather than tone, a niacinamide serum is usually the better-matched choice. Dermaclick offers both: a 10% Vitamin C Serum focused on brightening-looking results, and NA Serum with 10% niacinamide for excess oil and hydration.',
        ],
      },
    ],
    products: [
      { slug: 'dermaclick-vitamin-c-serum', name: 'Dermaclick Vitamin C Serum', note: '10% vitamin C, designed for brighter-looking, more even-toned skin. All skin types.' },
      { slug: 'dermaclick-na-serum', name: 'Dermaclick NA Serum', note: '10% niacinamide with zinc PCA and rice water for oil control and hydration.' },
      { slug: 'dermaclick-sunscreen-cream', name: 'Dermaclick Sunscreen Cream', note: 'The morning partner: SPF 50 PA+++ broad-spectrum protection.' },
    ],
    categories: [{ slug: 'serum', name: 'Serum' }],
    faqs: [
      { q: 'Can I use vitamin C serum every day?', a: 'Yes - a 10% serum is designed for daily use. Start once a day in the morning, and introduce pace gradually if your skin is new to actives.' },
      { q: 'Should vitamin C go on before or after moisturiser?', a: 'Before. Serums are lighter and go onto clean, dry skin first; moisturiser seals over them, and sunscreen always finishes the routine.' },
      { q: 'Vitamin C or niacinamide - which should I pick?', a: 'They have different focuses. Vitamin C is chosen for brightening-looking results; niacinamide for oil control and barrier support. Match the serum to your main concern, or ask us on WhatsApp for a suggestion.' },
    ],
  },
  {
    slug: 'face-wash-for-oily-skin-nepal',
    title: 'Face Wash for Oily Skin: A Simple Routine That Works',
    description:
      'Why harsh cleansing makes oily skin worse, how often to wash, and what a sensible daily routine looks like with a gentle face wash and an oil-control serum.',
    datePublished: '2026-12-23',
    section: 'Face Care',
    intro: [
      'Oily skin in a hot, dusty or humid season can feel like a constant cleanup job, and the instinctive response - scrub harder, wash more often - usually backfires.',
      'This guide keeps it simple: what gentle cleansing actually does, how often to do it, and the routine that keeps oil comfortable without stripping skin.',
    ],
    sections: [
      {
        h: 'Why stripping skin backfires',
        p: [
          'Skin that feels squeaky-tight after washing has been cleansed too hard. Stripping the surface tends to leave skin feeling dehydrated even while it stays oily, which is why over-washing so often ends in a worse-looking shine a few hours later.',
          'A gentle cleanser removes makeup, sunscreen and the day\\u2019s grime without disrupting the skin barrier. That is the goal - clean and comfortable, not squeaky.',
        ],
      },
      {
        h: 'How often should you wash?',
        p: [
          'Twice a day is enough for almost everyone: morning to remove overnight buildup, evening to remove sunscreen, pollution and makeup. After heavy sweating - a workout, a long commute - a plain water rinse or one extra gentle wash is fine.',
        ],
        list: [
          'Wash with lukewarm water; hot water dries the surface and can push skin to feel oilier later.',
          'Use fingertips, not rough scrubs or towels, and pat dry rather than rubbing.',
          'Follow cleansing with a lightweight moisturiser even on oily skin - hydration and oil are different things.',
        ],
      },
      {
        h: 'A routine for oily and combination skin',
        p: [
          'Morning: a gentle face wash, a lightweight moisturiser, then sunscreen - choose a matte or non-greasy finish so the routine feels comfortable under a helmet strap or a mask.',
          'Evening: cleanse again, then an oil-control serum. Dermaclick\\u2019s NA Serum pairs 10% niacinamide with zinc PCA and rice water, designed to help manage excess oil while keeping skin hydrated. The Brightening Face Wash with kojic acid and niacinamide suits those who also want a more even-looking complexion; the Ultra Gentle Cleanser is the plain, no-nonsense option for skin that dislikes fragrance and drama.',
        ],
      },
    ],
    products: [
      { slug: 'dermaclick-face-wash', name: 'Dermaclick Face Wash', note: 'Daily cleanser with 2% kojic acid, 1% alpha arbutin and niacinamide for an even-looking complexion.' },
      { slug: 'dermaclick-ultra-gentle-cleanser', name: 'Dermaclick Ultra Gentle Cleanser', note: 'Removes makeup and impurities without disrupting the skin barrier.' },
      { slug: 'dermaclick-na-serum', name: 'Dermaclick NA Serum', note: '10% niacinamide and zinc PCA for excess-oil control with hydration.' },
    ],
    categories: [{ slug: 'face-care', name: 'Face Care' }, { slug: 'serum', name: 'Serum' }],
    faqs: [
      { q: 'Should I use a face wash more than twice a day for oily skin?', a: 'Usually no. Twice-daily gentle cleansing covers normal routines; rinse with plain water after heavy sweating instead of washing again with a full cleanse.' },
      { q: 'Do I need moisturiser if my skin is already oily?', a: 'Yes. Oil and hydration are different. Skipping moisturiser can leave dehydrated skin that feels uncomfortable, so use a lightweight layer after cleansing.' },
      { q: 'Which Dermaclick cleanser is right for me?', a: 'The Brightening Face Wash suits routines focused on a more even-looking tone; the Ultra Gentle Cleanser suits skin that wants a minimal, barrier-friendly wash. Message us on WhatsApp and we will help you choose.' },
    ],
  },
  {
    slug: 'best-sunscreen-for-nepali-skin',
    title: 'Best Sunscreen for Nepali Skin: A Complete Guide',
    description: 'How to choose sunscreen for Nepali skin and high-altitude sun: SPF 50 PA+++ creams vs tinted lotions, application tips and Nepal-specific advice.',
    datePublished: '2026-12-24',
    dateModified: '2026-12-28',
    section: 'Sun Care',
    intro: [
      'Choosing a sunscreen in Nepal means planning for strong UV exposure: Kathmandu sits around 1,400 metres above sea level, trekking routes climb much higher, and clear skies are common much of the year.',
      'This guide explains what SPF and PA ratings mean, how to choose between a cream and a tinted lotion, and how to get the most from daily sun protection in Nepal.',
    ],
    sections: [
      {
        h: 'Why SPF 50 PA+++ makes sense in Nepal',
        p: [
          'SPF shows how well a sunscreen filters UVB rays, the main cause of sunburn. The PA rating shows UVA protection: the rays that pass through clouds and windows and contribute to tanning, uneven-looking tone and premature skin ageing over time.',
          'UV levels rise with altitude, so a high-altitude country like Nepal gets stronger exposure than coastal regions at the same latitude. A broad-spectrum sunscreen labelled SPF 50 PA+++ is designed to cover both UVA and UVB, and is a sensible everyday choice here.',
        ],
      },
      {
        h: 'Cream or tinted lotion? Match the texture to your skin',
        p: [
          'The best sunscreen is the one you will actually apply every day. If your skin tends to feel dry or normal, a moisturising cream can feel comfortable and support hydration while it protects.',
          'If your skin is oily, combination or prone to shine, a lighter matte-finish lotion is often easier to wear. A tinted formula adds light coverage that can even the look of skin tone while protecting.',
        ],
      },
      {
        h: 'How to apply sunscreen in Nepal',
        p: [
          'Apply sunscreen as the final step of your morning skincare routine, before makeup. Use about two finger-lengths for the face and neck, and do not forget ears, the back of the neck and the backs of hands.',
          'Reapply every two to three hours during continuous outdoor exposure, especially while commuting, hiking or spending time at higher altitude. On cloudy days, keep the habit: UVA still passes through cloud cover.',
        ],
        list: [
          'Morning: apply after moisturiser and before sun exposure.',
          'Outdoors: reapply every two to three hours.',
          'Higher altitude: take extra care with hats, shade and reapplication.',
          'Year-round: keep sunscreen in your routine even in cooler months.',
        ],
      },
      {
        h: 'Dermaclick sun care options',
        p: [
          'Dermaclick offers two broad-spectrum SPF 50 PA+++ options for daily use: a hydrating Sunscreen Cream with 1% Hyaluronic Acid and Vitamin E, and a Tinted Sunscreen Lotion with zinc oxide, titanium dioxide and a matte finish.',
          'Both are designed for daily sun protection. Message us on WhatsApp if you are unsure which texture suits your skin type.',
        ],
      },
    ],
    products: [
      { slug: 'dermaclick-sunscreen-cream', name: 'Dermaclick Sunscreen Cream', note: 'Broad-spectrum SPF 50 PA+++ with 1% hyaluronic acid and vitamin E; suitable for all skin types.' },
      { slug: 'dermaclick-tinted-sunscreen-lotion-spf-50-pa', name: 'Dermaclick Tinted Sunscreen Lotion', note: 'Matte-finish, water-resistant SPF 50 PA+++ lotion with zinc oxide and titanium dioxide.' }
    ],
    categories: [{ slug: 'sun-care', name: 'Sun Care' }],
    faqs: [
      { q: 'Is SPF 50 enough for Nepal?', a: 'A broad-spectrum SPF 50 PA+++ sunscreen is a sensible daily choice for Nepal, applied generously and reapplied during long outdoor exposure.' },
      { q: 'Do I need sunscreen on cloudy days in Nepal?', a: 'Yes. UVA rays pass through clouds, so daily application still helps even when the sky is overcast.' },
      { q: 'Which Dermaclick sunscreen should I choose?', a: 'The Sunscreen Cream is a hydrating SPF 50 PA+++ cream suitable for all skin types. The Tinted Sunscreen Lotion is a matte, water-resistant option with light tint. Message us on WhatsApp and we will help you choose.' },
    ]
  },
  {
    slug: 'skincare-routine-for-nepal-weather',
    title: 'Daily Skincare Routine for Nepal Weather',
    description: 'A step-by-step morning and evening skincare routine for Nepal weather, with cleansing, hydration, serum and sunscreen tips for every season.',
    datePublished: '2026-12-25',
    dateModified: '2026-12-28',
    section: 'Skincare Tips',
    intro: [
      'Nepal’s weather varies from humid summer heat in the Terai to dry mountain air in the hills and Himalayas. A routine that feels comfortable in one season can feel too heavy or too drying in another.',
      'Here is a simple morning and evening routine using Dermaclick products, plus how to adjust it for Nepal’s seasons.',
    ],
    sections: [
      {
        h: 'Morning routine for Nepal weather',
        p: [
          'Start with a gentle cleanse. The Dermaclick Ultra Gentle Cleanser is designed to remove makeup and impurities while leaving skin soft and hydrated, while the Dermaclick Face Wash is a brightening-focused daily cleanser for a fresher, more even-looking complexion.',
          'Follow with a serum suited to your concern. The Vitamin C Serum is a morning antioxidant step designed to support brighter-looking, more even-toned skin; the SA Serum or NA Serum with 10% Niacinamide are options for oil-control-focused routines.',
        ],
        list: [
          'Cleanse with the Ultra Gentle Cleanser or Face Wash.',
          'Apply Vitamin C Serum (or a niacinamide serum for oily skin).',
          'Moisturise with the Dermaclick Moisturizer, which has Vitamin B3 and Vitamin E for lasting hydration.',
          'Finish with broad-spectrum SPF 50 PA+++ sunscreen such as the Dermaclick Sunscreen Cream or Tinted Sunscreen Lotion.',
        ],
      },
      {
        h: 'Evening routine: cleanse, treat, moisturise',
        p: [
          'In the evening, cleanse again to remove sunscreen and the day’s impurities. If you use a treatment serum such as the Kojic Acid Serum for uneven-looking tone or the SA Serum for oily skin, apply it after cleansing.',
          'Finish with moisturiser to support comfortable, hydrated skin overnight. On dry nights, a slightly thicker layer can help, while on humid nights a lighter layer may feel better.',
        ],
      },
      {
        h: 'Adjusting for Nepal’s seasons',
        p: [
          'In the humid Terai summer, lightweight layers and matte sunscreens often feel more comfortable. In the drier winter months and mountain air, focus on hydration: a gentle cleanser, a hydrating serum such as the Rice Toner or NA Serum, and moisturiser help keep skin comfortable.',
          'Altitude matters for sun care all year. Even on cool days, UV exposure can be strong, so keep daily sunscreen in the morning routine.',
        ],
      },
    ],
    products: [
      { slug: 'dermaclick-ultra-gentle-cleanser', name: 'Ultra Gentle Cleanser', note: 'Removes makeup and impurities while leaving skin soft and hydrated.' },
      { slug: 'dermaclick-vitamin-c-serum', name: '10% Vitamin C Serum', note: 'Morning antioxidant step for brighter-looking, more even-toned skin.' },
      { slug: 'dermaclick-moisturizer', name: 'Dermaclick Moisturizer', note: 'Vitamin B3 and Vitamin E for long-lasting hydration.' },
      { slug: 'dermaclick-sunscreen-cream', name: 'Sunscreen Cream', note: 'Broad-spectrum SPF 50 PA+++ daily sun protection.' }
    ],
    categories: [{ slug: 'face-care', name: 'Face Care' }, { slug: 'serum', name: 'Serum' }, { slug: 'sun-care', name: 'Sun Care' }],
    faqs: [
      { q: 'Should I change my routine in winter?', a: 'Yes. During Nepal’s drier winter months and in mountain air, focus on gentle cleansing and hydration with a moisturiser such as the Dermaclick Moisturizer.' },
      { q: 'Do I need sunscreen in Nepal in winter?', a: 'Yes. UV exposure can remain strong at altitude even on cool days, so keep broad-spectrum SPF 50 PA+++ sunscreen in the morning routine.' },
      { q: 'Which cleanser suits oily skin in Nepal’s humid weather?', a: 'The Dermaclick Face Wash is a brightening-focused daily cleanser suitable for all skin types. For a minimal, barrier-friendly cleanse, the Ultra Gentle Cleanser is another option. Message us on WhatsApp for help choosing.' },
    ]
  }
];

export const blogPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug);
