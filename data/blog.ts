import type { BlogPost } from '@/types';

/**
 * =============================================================================
 * BLOG POSTS (trilingual content marketing)
 * =============================================================================
 * A lightweight blog to help you rank for informational searches. Add a post by
 * copying a block. `content` is an array of paragraphs per language (kept as
 * plain text so non-developers can edit it easily). Each post generates
 * localized Article schema.
 * =============================================================================
 */

export const blogPosts: BlogPost[] = [
  {
    slug: 'best-road-trips-from-casablanca',
    date: '2026-06-25',
    author: 'Atlas Car Rental Team',
    readingTime: 6,
    coverImage: {
      src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
      alt: {
        en: 'Scenic coastal road trip route from Casablanca, Morocco',
        fr: 'Itinéraire pittoresque le long de la côte au départ de Casablanca, Maroc',
        ar: 'طريق ساحلي خلّاب لرحلة انطلاقًا من الدار البيضاء، المغرب',
      },
    },
    title: {
      en: '5 Unforgettable Road Trips to Take From Casablanca',
      fr: '5 road trips inoubliables au départ de Casablanca',
      ar: '5 رحلات برية لا تُنسى انطلاقًا من الدار البيضاء',
    },
    excerpt: {
      en: 'From the blue city of Chefchaouen to the surf town of Taghazout, here are the best road trips to enjoy with a rental car from Casablanca.',
      fr: 'De la ville bleue de Chefchaouen au spot de surf de Taghazout, voici les meilleurs road trips à faire avec une voiture de location au départ de Casablanca.',
      ar: 'من مدينة شفشاون الزرقاء إلى بلدة تغازوت لركوب الأمواج، إليك أفضل الرحلات البرية بسيارة مستأجرة انطلاقًا من الدار البيضاء.',
    },
    content: {
      en: [
        'Morocco is a country made for the open road. With a comfortable rental car and a full tank of fuel, some of the most beautiful destinations in North Africa are just a few hours from Casablanca.',
        '1. Marrakech (3 hours): The Red City is an easy motorway drive south. Wander the souks, relax in the Jardin Majorelle, and use Marrakech as a gateway to the Atlas Mountains.',
        '2. Chefchaouen (4.5 hours): The famous blue-painted mountain town is worth every kilometre. A capable SUV like the Dacia Duster makes the winding roads a pleasure.',
        '3. Essaouira (3 hours): A breezy Atlantic port town with ramparts, seafood, and windsurfing. Perfect for a weekend escape.',
        '4. Fes (3 hours): Dive into the world’s largest car-free medina and centuries of history. Park outside the old city and explore on foot.',
        '5. Rabat (1 hour): Morocco’s elegant capital is the easiest trip of all — ideal for a relaxed day out with the family.',
        'Every one of these journeys is more comfortable, more flexible, and often cheaper than organised tours when you have your own car. Message us on WhatsApp and we’ll help you pick the perfect vehicle for your route.',
      ],
      fr: [
        'Le Maroc est un pays fait pour la route. Avec une voiture de location confortable et le plein de carburant, certaines des plus belles destinations d’Afrique du Nord ne sont qu’à quelques heures de Casablanca.',
        '1. Marrakech (3 heures) : la ville rouge est accessible par autoroute vers le sud. Flânez dans les souks, détendez-vous au Jardin Majorelle et faites de Marrakech votre porte d’entrée vers l’Atlas.',
        '2. Chefchaouen (4h30) : la célèbre ville bleue de montagne vaut chaque kilomètre. Un SUV capable comme la Dacia Duster rend les routes sinueuses un vrai plaisir.',
        '3. Essaouira (3 heures) : une ville portuaire atlantique venteuse, avec ses remparts, ses fruits de mer et sa planche à voile. Parfaite pour une escapade d’un week-end.',
        '4. Fès (3 heures) : plongez dans la plus grande médina sans voitures au monde et des siècles d’histoire. Garez-vous à l’extérieur de la vieille ville et explorez à pied.',
        '5. Rabat (1 heure) : l’élégante capitale du Maroc est le trajet le plus simple — idéal pour une journée détendue en famille.',
        'Chacun de ces voyages est plus confortable, plus flexible et souvent moins cher que les circuits organisés lorsque vous avez votre propre voiture. Écrivez-nous sur WhatsApp et nous vous aiderons à choisir le véhicule idéal pour votre itinéraire.',
      ],
      ar: [
        'المغرب بلد صُنع للطرق المفتوحة. مع سيارة مستأجرة مريحة وخزّان وقود ممتلئ، تصبح بعض أجمل وجهات شمال أفريقيا على بُعد ساعات قليلة من الدار البيضاء.',
        '1. مراكش (3 ساعات): المدينة الحمراء على بُعد رحلة سهلة عبر الطريق السيّار جنوبًا. تجوّل في الأسواق، واسترخِ في حديقة ماجوريل، واتّخذ من مراكش بوابة نحو جبال الأطلس.',
        '2. شفشاون (4.5 ساعة): بلدة الجبل الزرقاء الشهيرة تستحق كل كيلومتر. سيارة دفع رباعي قادرة مثل داسيا داستر تجعل الطرق المتعرّجة متعة.',
        '3. الصويرة (3 ساعات): مدينة ميناء أطلسية منعشة بأسوارها ومأكولاتها البحرية ورياضة ركوب الأمواج الشراعي. مثالية لعطلة نهاية أسبوع.',
        '4. فاس (3 ساعات): انغمس في أكبر مدينة قديمة خالية من السيارات في العالم وقرون من التاريخ. اركن خارج المدينة القديمة واستكشفها سيرًا.',
        '5. الرباط (ساعة واحدة): العاصمة المغربية الأنيقة هي أسهل رحلة على الإطلاق — مثالية ليوم هادئ مع العائلة.',
        'كل رحلة من هذه الرحلات أكثر راحة ومرونة، وغالبًا أرخص من الجولات المنظّمة عندما تملك سيارتك الخاصة. راسِلنا عبر واتساب وسنساعدك في اختيار السيارة المثالية لمسارك.',
      ],
    },
  },
  {
    slug: 'tips-for-renting-a-car-in-morocco',
    date: '2026-06-10',
    author: 'Atlas Car Rental Team',
    readingTime: 5,
    coverImage: {
      src: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
      alt: {
        en: 'Rental car parked on a Moroccan road at sunset',
        fr: 'Voiture de location garée sur une route marocaine au coucher du soleil',
        ar: 'سيارة مستأجرة متوقفة على طريق مغربي عند الغروب',
      },
    },
    title: {
      en: 'Renting a Car in Morocco: 8 Tips for a Smooth Trip',
      fr: 'Louer une voiture au Maroc : 8 conseils pour un voyage serein',
      ar: 'استئجار سيارة في المغرب: 8 نصائح لرحلة سلسة',
    },
    excerpt: {
      en: 'Everything first-time visitors should know before renting a car in Morocco — from documents and insurance to driving etiquette.',
      fr: 'Tout ce que les nouveaux visiteurs doivent savoir avant de louer une voiture au Maroc — des documents à l’assurance en passant par les règles de conduite.',
      ar: 'كل ما يجب أن يعرفه الزوّار لأول مرة قبل استئجار سيارة في المغرب — من المستندات والتأمين إلى آداب القيادة.',
    },
    content: {
      en: [
        'Renting a car is the best way to experience Morocco at your own pace. Here are eight tips to make sure your trip goes smoothly.',
        '1. Bring the right documents: a valid driving licence (held for at least a year), your passport, and a payment card for the deposit.',
        '2. Choose the right car for your route. City trips are easy in an economy car, but mountain and desert roads are more comfortable in an SUV.',
        '3. Always check that insurance is included. With us, full insurance comes as standard — no hidden extras.',
        '4. Understand the fuel policy. We use a simple full-to-full system: collect the car full, return it full.',
        '5. Keep some cash for tolls on the main motorways (autoroutes), which are fast and well maintained.',
        '6. Drive defensively in cities. Traffic in Casablanca can be busy — take it steady and use your mirrors.',
        '7. Save our WhatsApp number. If you ever need help on the road, we offer 24/7 support.',
        '8. Book early in peak season. The best cars go quickly during summer and holidays — reserve ahead on WhatsApp.',
      ],
      fr: [
        'Louer une voiture est la meilleure façon de découvrir le Maroc à votre rythme. Voici huit conseils pour que votre voyage se passe sans accroc.',
        '1. Apportez les bons documents : un permis de conduire valide (détenu depuis au moins un an), votre passeport et une carte de paiement pour la caution.',
        '2. Choisissez la voiture adaptée à votre itinéraire. Les trajets en ville sont faciles avec une voiture économique, mais les routes de montagne et du désert sont plus confortables en SUV.',
        '3. Vérifiez toujours que l’assurance est incluse. Chez nous, l’assurance complète est de série — sans supplément caché.',
        '4. Comprenez la politique de carburant. Nous appliquons un simple « plein à plein » : récupérez la voiture pleine, rendez-la pleine.',
        '5. Gardez du liquide pour les péages des autoroutes, rapides et bien entretenues.',
        '6. Conduisez de manière préventive en ville. La circulation à Casablanca peut être dense — restez calme et utilisez vos rétroviseurs.',
        '7. Enregistrez notre numéro WhatsApp. En cas de besoin sur la route, nous offrons une assistance 24/7.',
        '8. Réservez tôt en haute saison. Les meilleures voitures partent vite l’été et pendant les vacances — réservez à l’avance sur WhatsApp.',
      ],
      ar: [
        'استئجار سيارة هو أفضل طريقة لاكتشاف المغرب على راحتك. إليك ثماني نصائح لضمان رحلة سلسة.',
        '1. أحضِر المستندات الصحيحة: رخصة قيادة سارية (صادرة منذ سنة على الأقل)، وجواز سفرك، وبطاقة دفع للتأمين.',
        '2. اختر السيارة المناسبة لمسارك. رحلات المدينة سهلة بسيارة اقتصادية، لكن طرق الجبال والصحراء أكثر راحة بسيارة دفع رباعي.',
        '3. تأكّد دائمًا من أن التأمين مشمول. لدينا، التأمين الشامل قياسي — دون إضافات خفية.',
        '4. افهم سياسة الوقود. نعتمد نظام «ممتلئ إلى ممتلئ» البسيط: استلم السيارة ممتلئة وأعِدها ممتلئة.',
        '5. احتفظ ببعض النقود لرسوم الطرق السيّارة الرئيسية، فهي سريعة وجيّدة الصيانة.',
        '6. قُد بحذر في المدن. قد تكون حركة المرور في الدار البيضاء مزدحمة — تمهّل واستخدم المرايا.',
        '7. احفظ رقم واتساب الخاص بنا. إذا احتجت مساعدة على الطريق، فنحن نقدّم دعمًا على مدار الساعة.',
        '8. احجز مبكرًا في موسم الذروة. أفضل السيارات تُحجز بسرعة في الصيف والعطلات — احجز مسبقًا عبر واتساب.',
      ],
    },
  },
  {
    slug: 'economy-vs-suv-which-rental-car',
    date: '2026-05-28',
    author: 'Atlas Car Rental Team',
    readingTime: 4,
    coverImage: {
      src: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
      alt: {
        en: 'An economy hatchback next to an SUV rental car',
        fr: 'Une citadine économique à côté d’un SUV de location',
        ar: 'سيارة اقتصادية صغيرة بجانب سيارة دفع رباعي للإيجار',
      },
    },
    title: {
      en: 'Economy or SUV? How to Choose the Right Rental Car',
      fr: 'Économique ou SUV ? Comment choisir la bonne voiture de location',
      ar: 'اقتصادية أم دفع رباعي؟ كيف تختار السيارة المستأجرة المناسبة',
    },
    excerpt: {
      en: 'Not sure whether to rent a compact economy car or a spacious SUV? This quick guide helps you decide based on your trip.',
      fr: 'Vous hésitez entre une citadine économique et un SUV spacieux ? Ce guide rapide vous aide à décider selon votre voyage.',
      ar: 'غير متأكد إن كنت ستستأجر سيارة اقتصادية مدمجة أم سيارة دفع رباعي واسعة؟ يساعدك هذا الدليل السريع على القرار حسب رحلتك.',
    },
    content: {
      en: [
        'One of the first decisions when booking a rental car is which category to choose. Here is how to pick between an economy car and an SUV.',
        'Choose an economy car if: you are mostly driving in the city, travelling light, want the lowest daily price, and value easy parking. The Renault Clio and Peugeot 208 are excellent, fuel-sipping choices.',
        'Choose an SUV if: you are travelling with family or luggage, plan to visit the mountains or countryside, or simply want a higher, more commanding driving position. The Dacia Duster and Hyundai Tucson are our most popular picks.',
        'Still not sure? Tell us your plans on WhatsApp and we will recommend the ideal car for your budget and your itinerary.',
      ],
      fr: [
        'L’une des premières décisions lors de la réservation d’une voiture est le choix de la catégorie. Voici comment choisir entre une voiture économique et un SUV.',
        'Choisissez une voiture économique si : vous roulez surtout en ville, voyagez léger, recherchez le prix journalier le plus bas et appréciez un stationnement facile. La Renault Clio et la Peugeot 208 sont d’excellents choix peu gourmands.',
        'Choisissez un SUV si : vous voyagez en famille ou avec des bagages, prévoyez de visiter les montagnes ou la campagne, ou souhaitez simplement une position de conduite plus haute et dominante. La Dacia Duster et le Hyundai Tucson sont nos choix les plus populaires.',
        'Toujours indécis ? Parlez-nous de vos projets sur WhatsApp et nous vous recommanderons la voiture idéale selon votre budget et votre itinéraire.',
      ],
      ar: [
        'من أوائل القرارات عند حجز سيارة هو اختيار الفئة. إليك كيفية الاختيار بين سيارة اقتصادية وسيارة دفع رباعي.',
        'اختر سيارة اقتصادية إذا: كنت تقود غالبًا في المدينة، وتسافر بأمتعة خفيفة، وتريد أقل سعر يومي، وتقدّر سهولة الركن. رينو كليو وبيجو 208 خياران ممتازان وموفّران للوقود.',
        'اختر سيارة دفع رباعي إذا: كنت تسافر مع العائلة أو بأمتعة كثيرة، أو تخطّط لزيارة الجبال أو الأرياف، أو ببساطة تريد وضعية قيادة أعلى وأكثر هيبة. داسيا داستر وهيونداي توسان هما خيارانا الأكثر رواجًا.',
        'ما زلت متردّدًا؟ أخبِرنا بخططك عبر واتساب وسنوصي بالسيارة المثالية لميزانيتك ومسارك.',
      ],
    },
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

export function getAllPosts(): BlogPost[] {
  return [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
