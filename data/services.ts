import type { Service } from '@/types';

/**
 * =============================================================================
 * SERVICES (trilingual)
 * =============================================================================
 * Shown on the /services page. Each `icon` is an emoji used as a lightweight,
 * dependency-free icon. Every text is written in English, French and Arabic.
 * =============================================================================
 */

export const services: Service[] = [
  {
    id: 'svc-airport',
    slug: 'airport-pickup',
    icon: '✈️',
    title: {
      en: 'Airport Pickup & Drop-off',
      fr: 'Prise en charge et dépose à l’aéroport',
      ar: 'الاستلام والتسليم من المطار',
    },
    shortDescription: {
      en: 'Free meet-and-greet car delivery at Mohammed V Airport (CMN).',
      fr: 'Livraison de voiture avec accueil gratuit à l’aéroport Mohammed V (CMN).',
      ar: 'توصيل السيارة مع استقبال مجاني في مطار محمد الخامس (CMN).',
    },
    description: {
      en: 'Skip the queues. We meet you at arrivals with your car keys ready, so you can drive off the moment you land. Free of charge at Mohammed V Airport, day or night.',
      fr: 'Évitez les files d’attente. Nous vous accueillons à l’arrivée avec les clés prêtes, pour que vous puissiez partir dès votre atterrissage. Gratuit à l’aéroport Mohammed V, jour et nuit.',
      ar: 'تجاوز الطوابير. نستقبلك في صالة الوصول ومفاتيح سيارتك جاهزة، لتنطلق فور هبوطك. مجانًا في مطار محمد الخامس، ليلًا ونهارًا.',
    },
    features: {
      en: [
        'Free delivery & collection at CMN airport',
        'Meet-and-greet at arrivals',
        'Available 24/7, including late-night flights',
        'Flight tracking so we are there even if you are delayed',
      ],
      fr: [
        'Livraison et reprise gratuites à l’aéroport CMN',
        'Accueil à l’arrivée',
        'Disponible 24/7, y compris les vols de nuit',
        'Suivi des vols pour être présents même en cas de retard',
      ],
      ar: [
        'توصيل واستلام مجاني في مطار CMN',
        'استقبال في صالة الوصول',
        'متاح على مدار الساعة، بما في ذلك الرحلات المتأخرة',
        'تتبّع الرحلات لنكون في انتظارك حتى عند التأخير',
      ],
    },
  },
  {
    id: 'svc-longterm',
    slug: 'long-term-rental',
    icon: '📆',
    title: {
      en: 'Long-Term Rental',
      fr: 'Location longue durée',
      ar: 'التأجير طويل الأمد',
    },
    shortDescription: {
      en: 'Discounted monthly rates for rentals of one week or longer.',
      fr: 'Tarifs mensuels réduits pour les locations d’une semaine ou plus.',
      ar: 'أسعار شهرية مخفّضة للتأجير لأسبوع أو أكثر.',
    },
    description: {
      en: 'Need a car for a few weeks or months? Our long-term rentals come with significantly reduced daily rates, priority support, and flexible terms — perfect for business travellers and extended stays.',
      fr: 'Besoin d’une voiture pour quelques semaines ou mois ? Nos locations longue durée offrent des tarifs journaliers nettement réduits, un support prioritaire et des conditions flexibles — parfait pour les voyageurs d’affaires et les longs séjours.',
      ar: 'تحتاج سيارة لبضعة أسابيع أو أشهر؟ يأتي تأجيرنا طويل الأمد بأسعار يومية مخفّضة كثيرًا ودعم ذي أولوية وشروط مرنة — مثالي لمسافري الأعمال والإقامات الطويلة.',
    },
    features: {
      en: [
        'Up to 20% cheaper per day',
        'Flexible monthly contracts',
        'Free servicing and maintenance included',
        'Swap vehicles as your needs change',
      ],
      fr: [
        'Jusqu’à 20 % moins cher par jour',
        'Contrats mensuels flexibles',
        'Entretien et maintenance gratuits inclus',
        'Changez de véhicule selon vos besoins',
      ],
      ar: [
        'أرخص بنسبة تصل إلى 20% في اليوم',
        'عقود شهرية مرنة',
        'الصيانة والخدمة مجانًا',
        'تبديل السيارات وفق تغيّر احتياجاتك',
      ],
    },
  },
  {
    id: 'svc-chauffeur',
    slug: 'chauffeur-service',
    icon: '🧑‍✈️',
    title: {
      en: 'Chauffeur Service',
      fr: 'Service avec chauffeur',
      ar: 'خدمة السائق الخاص',
    },
    shortDescription: {
      en: 'Sit back and relax with a professional, licensed driver.',
      fr: 'Détendez-vous avec un chauffeur professionnel et agréé.',
      ar: 'استرخِ مع سائق محترف ومرخّص.',
    },
    description: {
      en: 'Let us take the wheel. Our experienced, English- and French-speaking chauffeurs know Casablanca and beyond. Ideal for business meetings, weddings, city tours, and stress-free travel.',
      fr: 'Laissez-nous prendre le volant. Nos chauffeurs expérimentés, parlant anglais et français, connaissent Casablanca et ses environs. Idéal pour les réunions d’affaires, les mariages, les visites de la ville et les déplacements sans stress.',
      ar: 'دعنا نقود عنك. سائقونا ذوو الخبرة، الناطقون بالإنجليزية والفرنسية، يعرفون الدار البيضاء وما حولها. مثالي لاجتماعات العمل والأعراس والجولات في المدينة والسفر بلا توتّر.',
    },
    features: {
      en: [
        'Professional, licensed drivers',
        'English, French & Arabic speaking',
        'Perfect for events and business travel',
        'Hourly, daily, or multi-day options',
      ],
      fr: [
        'Chauffeurs professionnels et agréés',
        'Parlant anglais, français et arabe',
        'Parfait pour les événements et les voyages d’affaires',
        'Options à l’heure, à la journée ou sur plusieurs jours',
      ],
      ar: [
        'سائقون محترفون ومرخّصون',
        'يتحدّثون الإنجليزية والفرنسية والعربية',
        'مثالي للمناسبات وسفر الأعمال',
        'خيارات بالساعة أو اليوم أو عدة أيام',
      ],
    },
  },
  {
    id: 'svc-delivery',
    slug: 'hotel-delivery',
    icon: '🏨',
    title: {
      en: 'Hotel & City Delivery',
      fr: 'Livraison à l’hôtel et en ville',
      ar: 'التوصيل إلى الفندق وداخل المدينة',
    },
    shortDescription: {
      en: 'We bring the car to your hotel, home, or office.',
      fr: 'Nous amenons la voiture à votre hôtel, domicile ou bureau.',
      ar: 'نُحضر السيارة إلى فندقك أو منزلك أو مكتبك.',
    },
    description: {
      en: 'Wherever you are in Casablanca, we will deliver your rental car to your door and collect it when you are done. Convenient, contactless, and included at no extra cost within the city.',
      fr: 'Où que vous soyez à Casablanca, nous livrons votre voiture de location à votre porte et la récupérons une fois terminé. Pratique, sans contact et inclus sans frais supplémentaires dans la ville.',
      ar: 'أينما كنت في الدار البيضاء، نوصّل سيارتك المستأجرة إلى بابك ونستلمها عند انتهائك. مريح وبدون تلامس ومشمول دون رسوم إضافية داخل المدينة.',
    },
    features: {
      en: [
        'Free delivery across Casablanca',
        'Contactless key handover',
        'Delivery to hotels, homes & offices',
        'Collection from anywhere in the city',
      ],
      fr: [
        'Livraison gratuite dans tout Casablanca',
        'Remise des clés sans contact',
        'Livraison aux hôtels, domiciles et bureaux',
        'Reprise partout dans la ville',
      ],
      ar: [
        'توصيل مجاني في كل أنحاء الدار البيضاء',
        'تسليم المفاتيح دون تلامس',
        'التوصيل إلى الفنادق والمنازل والمكاتب',
        'الاستلام من أي مكان في المدينة',
      ],
    },
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}
