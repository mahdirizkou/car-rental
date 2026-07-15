import type { Review } from '@/types';

/**
 * =============================================================================
 * CUSTOMER REVIEWS (trilingual)
 * =============================================================================
 * IMPORTANT FOR SEO: Only add REAL reviews from real customers. Review /
 * AggregateRating schema is generated from this list. When you have no real
 * reviews yet, empty this array — the schema and the on-page rating hide
 * themselves automatically. Review text is provided in all three languages.
 * =============================================================================
 */

export const reviews: Review[] = [
  {
    id: 'rev-01',
    author: 'Sarah M.',
    rating: 5,
    date: '2026-06-18',
    car: 'Dacia Duster 2024',
    text: {
      en: 'Booked a Dacia Duster through WhatsApp in literally two minutes. The car was clean, brand new, and waiting for me at the airport. Highly recommend!',
      fr: 'J’ai réservé une Dacia Duster via WhatsApp en deux minutes chrono. La voiture était propre, toute neuve et m’attendait à l’aéroport. Je recommande vivement !',
      ar: 'حجزت داسيا داستر عبر واتساب في دقيقتين فقط. كانت السيارة نظيفة وجديدة تمامًا وبانتظاري في المطار. أنصح بها بشدة!',
    },
  },
  {
    id: 'rev-02',
    author: 'Youssef B.',
    rating: 5,
    date: '2026-06-02',
    car: 'Renault Clio 2023',
    text: {
      en: 'Excellent service and honest pricing — no hidden fees at all. The team answered every question on WhatsApp instantly. Will rent again.',
      fr: 'Service excellent et tarifs honnêtes — aucun frais caché. L’équipe a répondu à chaque question sur WhatsApp instantanément. Je relouerai.',
      ar: 'خدمة ممتازة وأسعار صادقة — دون أي رسوم خفية. أجاب الفريق عن كل سؤال على واتساب فورًا. سأستأجر مرة أخرى.',
    },
  },
  {
    id: 'rev-03',
    author: 'Claudia R.',
    rating: 5,
    date: '2026-05-21',
    car: 'Mercedes-Benz C-Class 2024',
    text: {
      en: 'Rented the Mercedes C-Class for a wedding. Immaculate condition and the delivery to our hotel was right on time. Truly professional.',
      fr: 'J’ai loué la Mercedes Classe C pour un mariage. État impeccable et la livraison à notre hôtel était parfaitement à l’heure. Vraiment professionnel.',
      ar: 'استأجرت مرسيدس الفئة C لحفل زفاف. حالتها ممتازة والتوصيل إلى فندقنا كان في الموعد تمامًا. احترافية حقيقية.',
    },
  },
  {
    id: 'rev-04',
    author: 'Mehdi A.',
    rating: 4,
    date: '2026-05-09',
    car: 'Hyundai Tucson 2023',
    text: {
      en: 'Great value for a family trip to the mountains. The Tucson was comfortable and the free cancellation gave us peace of mind. Pickup took a few extra minutes.',
      fr: 'Excellent rapport qualité-prix pour un voyage en famille à la montagne. Le Tucson était confortable et l’annulation gratuite nous a rassurés. La prise en charge a pris quelques minutes de plus.',
      ar: 'قيمة رائعة لرحلة عائلية إلى الجبال. كانت توسان مريحة، ومنحنا الإلغاء المجاني راحة البال. استغرق الاستلام بضع دقائق إضافية.',
    },
  },
  {
    id: 'rev-05',
    author: 'James P.',
    rating: 5,
    date: '2026-04-27',
    car: 'Range Rover Evoque 2024',
    text: {
      en: '24/7 support is real — I had a question late at night and got a reply within minutes on WhatsApp. Smooth from start to finish.',
      fr: 'Le support 24/7 est bien réel — j’ai posé une question tard le soir et j’ai eu une réponse en quelques minutes sur WhatsApp. Fluide du début à la fin.',
      ar: 'الدعم على مدار الساعة حقيقي — طرحت سؤالًا في وقت متأخر من الليل وتلقّيت ردًّا خلال دقائق على واتساب. سلاسة من البداية إلى النهاية.',
    },
  },
  {
    id: 'rev-06',
    author: 'Fatima Z.',
    rating: 5,
    date: '2026-04-14',
    car: 'Dacia Lodgy 7-Seater 2023',
    text: {
      en: 'The 7-seater Lodgy was perfect for our big family. Spacious, clean and very affordable. Booking on WhatsApp could not have been easier.',
      fr: 'La Lodgy 7 places était parfaite pour notre grande famille. Spacieuse, propre et très abordable. Réserver sur WhatsApp n’aurait pas pu être plus simple.',
      ar: 'كانت لودجي بسبعة مقاعد مثالية لعائلتنا الكبيرة. واسعة ونظيفة وبسعر مناسب جدًا. لم يكن الحجز عبر واتساب أسهل من ذلك.',
    },
  },
];

/** Whether we have any reviews (controls schema + rating visibility). */
export const hasReviews = reviews.length > 0;

/** Average rating rounded to 1 decimal (e.g. 4.8). Returns 0 if no reviews. */
export const averageRating = hasReviews
  ? Math.round(
      (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10,
    ) / 10
  : 0;

export const reviewCount = reviews.length;
