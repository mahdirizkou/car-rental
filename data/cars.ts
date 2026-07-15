import type { Car } from '@/types';

/**
 * =============================================================================
 * CAR FLEET — EDIT THIS FILE TO ADD / REMOVE / UPDATE CARS
 * =============================================================================
 *
 * The site is trilingual. Every text a visitor reads (description, highlights,
 * image alt text) is written in all three languages:
 *     { en: 'English', fr: 'Français', ar: 'العربية' }
 *
 * HOW TO ADD A NEW CAR (no coding experience needed):
 * ----------------------------------------------------
 * 1. Copy one whole car block — everything from `{` to `},`.
 * 2. Paste it at the end of the list (before the closing `];`).
 * 3. Change the values. Rules:
 *      - `id`     : any unique text, e.g. "car-09".
 *      - `slug`   : lowercase words separated by dashes → the URL. Keep it
 *                   keyword-rich and UNIQUE, e.g. "rent-kia-picanto-casablanca".
 *      - `category`: "economy" | "suv" | "luxury" | "van"
 *      - `transmission`: "manual" | "automatic"
 *      - `fuel`   : "petrol" | "diesel" | "hybrid" | "electric"
 *      - text fields: fill in en / fr / ar. (If you only speak one language,
 *                     you can temporarily copy the same text into all three.)
 *      - `pricePerDay`: keep it EQUAL to tieredPricing.days1to3.
 *      - `featured`: true = shown on the homepage. `available: false` = hidden.
 * 4. Save. The car, its localized detail pages, sitemap entries and structured
 *    data all update automatically.
 *
 * Prices are in the currency set in data/config.ts (default: MAD).
 * =============================================================================
 */

export const cars: Car[] = [
  {
    id: 'car-01',
    slug: 'rent-dacia-duster-casablanca',
    name: 'Dacia Duster 2024',
    brand: 'Dacia',
    category: 'suv',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'White Dacia Duster SUV parked on a street in Casablanca',
          fr: 'SUV Dacia Duster blanc garé dans une rue de Casablanca',
          ar: 'سيارة داسيا داستر الرياضية البيضاء متوقفة في شارع بالدار البيضاء',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Side view of a Dacia Duster compact SUV',
          fr: 'Vue latérale d’un SUV compact Dacia Duster',
          ar: 'منظر جانبي لسيارة داسيا داستر المدمجة',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Interior dashboard of the Dacia Duster',
          fr: 'Tableau de bord intérieur de la Dacia Duster',
          ar: 'لوحة القيادة الداخلية لسيارة داسيا داستر',
        },
      },
    ],
    pricePerDay: 350,
    tieredPricing: { days1to3: 350, days4to7: 320, days8plus: 290 },
    transmission: 'manual',
    fuel: 'diesel',
    seats: 5,
    doors: 5,
    luggage: 3,
    ac: true,
    year: 2024,
    featured: true,
    available: true,
    description: {
      en: 'The Dacia Duster is the perfect all-rounder for exploring Morocco — from Casablanca city streets to the Atlas Mountains. Rugged, economical on fuel, and comfortable for five.',
      fr: 'La Dacia Duster est la polyvalente idéale pour explorer le Maroc — des rues de Casablanca aux montagnes de l’Atlas. Robuste, économe en carburant et confortable pour cinq personnes.',
      ar: 'داسيا داستر هي السيارة المثالية متعددة الاستخدامات لاستكشاف المغرب — من شوارع الدار البيضاء إلى جبال الأطلس. متينة وموفّرة للوقود ومريحة لخمسة ركّاب.',
    },
    highlights: {
      en: [
        'Great ground clearance for mountain roads',
        'Very low fuel consumption (diesel)',
        'Spacious boot for family luggage',
      ],
      fr: [
        'Bonne garde au sol pour les routes de montagne',
        'Très faible consommation (diesel)',
        'Coffre spacieux pour les bagages familiaux',
      ],
      ar: [
        'ارتفاع جيّد عن الأرض لطرق الجبال',
        'استهلاك منخفض جدًا للوقود (ديزل)',
        'صندوق واسع لأمتعة العائلة',
      ],
    },
  },
  {
    id: 'car-02',
    slug: 'rent-renault-clio-casablanca',
    name: 'Renault Clio 2023',
    brand: 'Renault',
    category: 'economy',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Compact Renault Clio economy hatchback in red',
          fr: 'Compacte Renault Clio économique de couleur rouge',
          ar: 'سيارة رينو كليو الاقتصادية المدمجة باللون الأحمر',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Renault Clio parked near the Casablanca coastline',
          fr: 'Renault Clio garée près du littoral de Casablanca',
          ar: 'رينو كليو متوقفة قرب ساحل الدار البيضاء',
        },
      },
    ],
    pricePerDay: 220,
    tieredPricing: { days1to3: 220, days4to7: 200, days8plus: 180 },
    transmission: 'manual',
    fuel: 'petrol',
    seats: 5,
    doors: 5,
    luggage: 2,
    ac: true,
    year: 2023,
    featured: true,
    available: true,
    description: {
      en: 'Nimble, fuel-efficient and easy to park — the Renault Clio is our most popular economy car for getting around Casablanca on a budget.',
      fr: 'Agile, économe et facile à garer — la Renault Clio est notre voiture économique la plus populaire pour circuler à Casablanca sans se ruiner.',
      ar: 'رشيقة وموفّرة للوقود وسهلة الركن — رينو كليو هي أكثر سياراتنا الاقتصادية رواجًا للتنقّل في الدار البيضاء بميزانية محدودة.',
    },
    highlights: {
      en: [
        'Cheapest daily rate in the fleet',
        'Easy to park in the medina',
        'Bluetooth & USB connectivity',
      ],
      fr: [
        'Tarif journalier le plus bas de la flotte',
        'Facile à garer dans la médina',
        'Connectivité Bluetooth et USB',
      ],
      ar: [
        'أرخص سعر يومي في الأسطول',
        'سهلة الركن في المدينة القديمة',
        'اتصال بلوتوث ومنفذ USB',
      ],
    },
  },
  {
    id: 'car-03',
    slug: 'rent-mercedes-c-class-casablanca',
    name: 'Mercedes-Benz C-Class 2024',
    brand: 'Mercedes-Benz',
    category: 'luxury',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Silver Mercedes-Benz C-Class luxury sedan',
          fr: 'Berline de luxe Mercedes-Benz Classe C argentée',
          ar: 'سيارة مرسيدس-بنز الفئة C الفاخرة باللون الفضي',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Front view of a Mercedes-Benz C-Class at dusk',
          fr: 'Vue avant d’une Mercedes-Benz Classe C au crépuscule',
          ar: 'منظر أمامي لسيارة مرسيدس-بنز الفئة C عند الغسق',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Luxury leather interior of the Mercedes C-Class',
          fr: 'Intérieur cuir de luxe de la Mercedes Classe C',
          ar: 'المقصورة الجلدية الفاخرة لسيارة مرسيدس الفئة C',
        },
      },
    ],
    pricePerDay: 900,
    tieredPricing: { days1to3: 900, days4to7: 830, days8plus: 750 },
    transmission: 'automatic',
    fuel: 'diesel',
    seats: 5,
    doors: 4,
    luggage: 3,
    ac: true,
    year: 2024,
    featured: true,
    available: true,
    description: {
      en: 'Arrive in style. The Mercedes-Benz C-Class combines German engineering with elegant comfort — ideal for business trips, weddings, and special occasions in Casablanca.',
      fr: 'Arrivez avec style. La Mercedes-Benz Classe C allie l’ingénierie allemande à un confort élégant — idéale pour les voyages d’affaires, les mariages et les occasions spéciales à Casablanca.',
      ar: 'اوصل بأناقة. تجمع مرسيدس-بنز الفئة C بين الهندسة الألمانية والراحة الأنيقة — مثالية لرحلات العمل والأعراس والمناسبات الخاصة في الدار البيضاء.',
    },
    highlights: {
      en: [
        'Premium leather interior',
        'Smooth automatic transmission',
        'Advanced driver-assistance & safety',
      ],
      fr: [
        'Intérieur en cuir haut de gamme',
        'Boîte automatique fluide',
        'Aides à la conduite et sécurité avancées',
      ],
      ar: [
        'مقصورة جلدية فاخرة',
        'ناقل حركة أوتوماتيكي سلس',
        'أنظمة مساعدة القيادة والسلامة المتقدمة',
      ],
    },
  },
  {
    id: 'car-04',
    slug: 'rent-hyundai-tucson-casablanca',
    name: 'Hyundai Tucson 2023',
    brand: 'Hyundai',
    category: 'suv',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Grey Hyundai Tucson SUV on a coastal road',
          fr: 'SUV Hyundai Tucson gris sur une route côtière',
          ar: 'سيارة هيونداي توسان الرمادية على طريق ساحلي',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Hyundai Tucson parked in front of a modern building',
          fr: 'Hyundai Tucson garée devant un bâtiment moderne',
          ar: 'هيونداي توسان متوقفة أمام مبنى عصري',
        },
      },
    ],
    pricePerDay: 450,
    tieredPricing: { days1to3: 450, days4to7: 410, days8plus: 370 },
    transmission: 'automatic',
    fuel: 'hybrid',
    seats: 5,
    doors: 5,
    luggage: 4,
    ac: true,
    year: 2023,
    featured: false,
    available: true,
    description: {
      en: 'A modern hybrid SUV with generous space and low running costs. The Hyundai Tucson is a comfortable choice for families and longer road trips.',
      fr: 'Un SUV hybride moderne, spacieux et économique à l’usage. Le Hyundai Tucson est un choix confortable pour les familles et les longs trajets.',
      ar: 'سيارة دفع رباعي هجينة عصرية بمساحة واسعة وتكاليف تشغيل منخفضة. هيونداي توسان خيار مريح للعائلات والرحلات الطويلة.',
    },
    highlights: {
      en: [
        'Hybrid engine = excellent fuel economy',
        'Roomy 5-seat cabin',
        'Large panoramic touchscreen',
      ],
      fr: [
        'Moteur hybride = excellente économie de carburant',
        'Habitacle spacieux 5 places',
        'Grand écran tactile panoramique',
      ],
      ar: [
        'محرك هجين = اقتصاد ممتاز في الوقود',
        'مقصورة واسعة بخمسة مقاعد',
        'شاشة لمس بانورامية كبيرة',
      ],
    },
  },
  {
    id: 'car-05',
    slug: 'rent-peugeot-208-casablanca',
    name: 'Peugeot 208 2023',
    brand: 'Peugeot',
    category: 'economy',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Blue Peugeot 208 economy car in the city',
          fr: 'Peugeot 208 économique bleue en ville',
          ar: 'سيارة بيجو 208 الاقتصادية الزرقاء في المدينة',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Rear view of a Peugeot 208 hatchback',
          fr: 'Vue arrière d’une Peugeot 208',
          ar: 'منظر خلفي لسيارة بيجو 208',
        },
      },
    ],
    pricePerDay: 240,
    tieredPricing: { days1to3: 240, days4to7: 215, days8plus: 195 },
    transmission: 'manual',
    fuel: 'petrol',
    seats: 5,
    doors: 5,
    luggage: 2,
    ac: true,
    year: 2023,
    featured: false,
    available: true,
    description: {
      en: 'Stylish French design meets everyday practicality. The Peugeot 208 is a refined economy hatchback that feels a class above its price.',
      fr: 'Le design français élégant rencontre la praticité du quotidien. La Peugeot 208 est une citadine économique raffinée qui paraît d’une catégorie supérieure à son prix.',
      ar: 'تصميم فرنسي أنيق يلتقي بالعملية اليومية. بيجو 208 سيارة اقتصادية أنيقة تبدو أرقى من فئتها السعرية.',
    },
    highlights: {
      en: [
        'Distinctive i-Cockpit dashboard',
        'Comfortable and quiet ride',
        'Low fuel consumption',
      ],
      fr: [
        'Tableau de bord i-Cockpit distinctif',
        'Conduite confortable et silencieuse',
        'Faible consommation de carburant',
      ],
      ar: [
        'لوحة قيادة i-Cockpit مميّزة',
        'قيادة مريحة وهادئة',
        'استهلاك منخفض للوقود',
      ],
    },
  },
  {
    id: 'car-06',
    slug: 'rent-range-rover-evoque-casablanca',
    name: 'Range Rover Evoque 2024',
    brand: 'Land Rover',
    category: 'luxury',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Black Range Rover Evoque luxury SUV',
          fr: 'SUV de luxe Range Rover Evoque noir',
          ar: 'سيارة رينج روفر إيفوك الفاخرة السوداء',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Range Rover Evoque parked by the ocean',
          fr: 'Range Rover Evoque garée au bord de l’océan',
          ar: 'رينج روفر إيفوك متوقفة قرب المحيط',
        },
      },
    ],
    pricePerDay: 1200,
    tieredPricing: { days1to3: 1200, days4to7: 1100, days8plus: 990 },
    transmission: 'automatic',
    fuel: 'diesel',
    seats: 5,
    doors: 5,
    luggage: 3,
    ac: true,
    year: 2024,
    featured: true,
    available: true,
    description: {
      en: 'The Range Rover Evoque is a statement of premium comfort and capability. Perfect for those who want a commanding drive with unmistakable style.',
      fr: 'Le Range Rover Evoque incarne le confort et les capacités haut de gamme. Parfait pour ceux qui veulent une conduite dominante et un style inimitable.',
      ar: 'رينج روفر إيفوك تجسيد للراحة والقدرة الفاخرة. مثالية لمن يريدون قيادة مهيبة بأسلوب لا يُخطئه أحد.',
    },
    highlights: {
      en: [
        'Premium British luxury SUV',
        'All-terrain capability',
        'Panoramic roof & premium sound',
      ],
      fr: [
        'SUV de luxe britannique haut de gamme',
        'Capacités tout-terrain',
        'Toit panoramique et son premium',
      ],
      ar: [
        'سيارة دفع رباعي بريطانية فاخرة',
        'قدرة على جميع التضاريس',
        'سقف بانورامي ونظام صوت متميّز',
      ],
    },
  },
  {
    id: 'car-07',
    slug: 'rent-dacia-lodgy-7-seater-casablanca',
    name: 'Dacia Lodgy 7-Seater 2023',
    brand: 'Dacia',
    category: 'van',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Dacia Lodgy 7-seater family van interior',
          fr: 'Intérieur du monospace familial Dacia Lodgy 7 places',
          ar: 'المقصورة الداخلية لحافلة داسيا لودجي العائلية بسبعة مقاعد',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Dacia Lodgy people carrier parked outside',
          fr: 'Monospace Dacia Lodgy garé à l’extérieur',
          ar: 'حافلة داسيا لودجي متوقفة في الخارج',
        },
      },
    ],
    pricePerDay: 480,
    tieredPricing: { days1to3: 480, days4to7: 440, days8plus: 400 },
    transmission: 'manual',
    fuel: 'diesel',
    seats: 7,
    doors: 5,
    luggage: 5,
    ac: true,
    year: 2023,
    featured: false,
    available: true,
    description: {
      en: 'Travelling as a group? The Dacia Lodgy seats seven with plenty of luggage space — the smart, economical choice for families and small tour groups.',
      fr: 'Vous voyagez en groupe ? La Dacia Lodgy accueille sept personnes avec un grand espace de rangement — le choix malin et économique pour les familles et les petits groupes.',
      ar: 'تسافرون كمجموعة؟ تتّسع داسيا لودجي لسبعة أشخاص مع مساحة أمتعة وفيرة — الخيار الذكي والاقتصادي للعائلات والمجموعات السياحية الصغيرة.',
    },
    highlights: {
      en: [
        'True 7-seater with 3 rows',
        'Huge luggage capacity',
        'Economical diesel engine',
      ],
      fr: [
        'Vrai 7 places avec 3 rangées',
        'Énorme capacité de chargement',
        'Moteur diesel économique',
      ],
      ar: [
        '7 مقاعد حقيقية بثلاثة صفوف',
        'سعة أمتعة كبيرة جدًا',
        'محرك ديزل اقتصادي',
      ],
    },
  },
  {
    id: 'car-08',
    slug: 'rent-mercedes-vito-van-casablanca',
    name: 'Mercedes-Benz Vito 2024',
    brand: 'Mercedes-Benz',
    category: 'van',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Mercedes-Benz Vito passenger van in white',
          fr: 'Van de passagers Mercedes-Benz Vito blanc',
          ar: 'حافلة ركّاب مرسيدس-بنز فيتو باللون الأبيض',
        },
      },
      {
        src: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
        alt: {
          en: 'Spacious interior of the Mercedes Vito minibus',
          fr: 'Intérieur spacieux du minibus Mercedes Vito',
          ar: 'المقصورة الواسعة لحافلة مرسيدس فيتو الصغيرة',
        },
      },
    ],
    pricePerDay: 750,
    tieredPricing: { days1to3: 750, days4to7: 690, days8plus: 620 },
    transmission: 'automatic',
    fuel: 'diesel',
    seats: 8,
    doors: 5,
    luggage: 6,
    ac: true,
    year: 2024,
    featured: false,
    available: true,
    description: {
      en: 'The Mercedes-Benz Vito is our premium 8-seater — ideal for airport group transfers, corporate travel, and comfortable long-distance journeys with the whole team.',
      fr: 'Le Mercedes-Benz Vito est notre 8 places haut de gamme — idéal pour les transferts de groupe à l’aéroport, les déplacements professionnels et les longs trajets confortables en équipe.',
      ar: 'مرسيدس-بنز فيتو هي حافلتنا الفاخرة بثمانية مقاعد — مثالية لنقل المجموعات من المطار والسفر المؤسسي والرحلات الطويلة المريحة مع الفريق بأكمله.',
    },
    highlights: {
      en: [
        'Comfortable 8-passenger seating',
        'Automatic transmission',
        'Ample luggage space for airport runs',
      ],
      fr: [
        'Sièges confortables pour 8 passagers',
        'Boîte automatique',
        'Grand espace bagages pour les transferts aéroport',
      ],
      ar: [
        'مقاعد مريحة لثمانية ركّاب',
        'ناقل حركة أوتوماتيكي',
        'مساحة أمتعة وافرة لرحلات المطار',
      ],
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  Helper functions — you usually do not need to edit anything below here.    */
/* -------------------------------------------------------------------------- */

/** Return every car (optionally only the available ones). */
export function getAllCars(onlyAvailable = false): Car[] {
  return onlyAvailable ? cars.filter((c) => c.available) : cars;
}

/** Find a single car by its URL slug. Returns undefined if not found. */
export function getCarBySlug(slug: string): Car | undefined {
  return cars.find((c) => c.slug === slug);
}

/** Cars flagged as featured (for the homepage). */
export function getFeaturedCars(): Car[] {
  return cars.filter((c) => c.featured && c.available);
}

/** Cars in the same category, excluding the given slug (for "related cars"). */
export function getRelatedCars(slug: string, limit = 3): Car[] {
  const current = getCarBySlug(slug);
  if (!current) return [];
  return cars
    .filter((c) => c.slug !== slug && c.category === current.category && c.available)
    .slice(0, limit);
}

/** All distinct categories present in the fleet. */
export function getCategories(): Car['category'][] {
  return Array.from(new Set(cars.map((c) => c.category)));
}
