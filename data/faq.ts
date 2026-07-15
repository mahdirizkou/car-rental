import type { FaqItem } from '@/types';

/**
 * =============================================================================
 * FREQUENTLY ASKED QUESTIONS (trilingual)
 * =============================================================================
 * Each question/answer is written in English, French and Arabic. They power
 * the homepage FAQ preview and the /faq page, and generate localized FAQPage
 * structured data. To add a question, copy a { question, answer } block.
 * =============================================================================
 */

export const faqs: FaqItem[] = [
  {
    question: {
      en: 'How do I book a car?',
      fr: 'Comment réserver une voiture ?',
      ar: 'كيف أحجز سيارة؟',
    },
    answer: {
      en: 'Booking takes under a minute. Pick a car, tap "Book on WhatsApp", fill in your dates and pickup location, and send. We confirm your reservation directly in the WhatsApp chat — no online payment required.',
      fr: 'La réservation prend moins d’une minute. Choisissez une voiture, appuyez sur « Réserver sur WhatsApp », indiquez vos dates et votre lieu de prise en charge, puis envoyez. Nous confirmons votre réservation directement dans la discussion WhatsApp — aucun paiement en ligne requis.',
      ar: 'يستغرق الحجز أقل من دقيقة. اختر سيارة، واضغط «احجز عبر واتساب»، واملأ تواريخك ومكان الاستلام، ثم أرسِل. نؤكّد حجزك مباشرة في محادثة واتساب — دون أي دفع عبر الإنترنت.',
    },
  },
  {
    question: {
      en: 'What documents do I need to rent a car?',
      fr: 'Quels documents faut-il pour louer une voiture ?',
      ar: 'ما المستندات التي أحتاجها لاستئجار سيارة؟',
    },
    answer: {
      en: 'You need a valid driving licence held for at least 1 year, a passport or national ID card, and a credit or debit card for the security deposit. International visitors can drive on their home licence or an International Driving Permit.',
      fr: 'Il vous faut un permis de conduire valide détenu depuis au moins 1 an, un passeport ou une carte d’identité nationale, et une carte bancaire pour la caution. Les visiteurs étrangers peuvent conduire avec leur permis national ou un permis de conduire international.',
      ar: 'تحتاج إلى رخصة قيادة سارية صادرة منذ سنة واحدة على الأقل، وجواز سفر أو بطاقة هوية وطنية، وبطاقة ائتمان أو خصم لمبلغ التأمين. يمكن للزوّار الأجانب القيادة برخصتهم الوطنية أو برخصة قيادة دولية.',
    },
  },
  {
    question: {
      en: 'What is the minimum age to rent?',
      fr: 'Quel est l’âge minimum pour louer ?',
      ar: 'ما الحد الأدنى للعمر للاستئجار؟',
    },
    answer: {
      en: 'The minimum age is 21 years old, with a driving licence held for at least one year. Some luxury vehicles may require the driver to be 25 or older.',
      fr: 'L’âge minimum est de 21 ans, avec un permis détenu depuis au moins un an. Certains véhicules de luxe peuvent exiger un conducteur âgé de 25 ans ou plus.',
      ar: 'الحد الأدنى للعمر هو 21 عامًا، مع رخصة قيادة صادرة منذ سنة على الأقل. قد تتطلّب بعض السيارات الفاخرة أن يكون عمر السائق 25 عامًا أو أكثر.',
    },
  },
  {
    question: {
      en: 'Is insurance included in the price?',
      fr: 'L’assurance est-elle incluse dans le prix ?',
      ar: 'هل التأمين مشمول في السعر؟',
    },
    answer: {
      en: 'Yes. All rentals include full insurance with collision damage waiver and theft protection as standard. There are no hidden fees — the price you see is the price you pay.',
      fr: 'Oui. Toutes les locations incluent une assurance complète avec rachat de franchise collision et protection contre le vol en standard. Aucun frais caché — le prix affiché est le prix payé.',
      ar: 'نعم. تشمل جميع التأجيرات تأمينًا شاملًا مع إعفاء من أضرار الاصطدام وحماية من السرقة بشكل قياسي. لا رسوم خفية — السعر الذي تراه هو ما تدفعه.',
    },
  },
  {
    question: {
      en: 'Do you offer airport pickup and delivery?',
      fr: 'Proposez-vous la prise en charge et la livraison à l’aéroport ?',
      ar: 'هل توفّرون الاستلام والتوصيل من المطار؟',
    },
    answer: {
      en: 'Absolutely. We offer free delivery and collection at Mohammed V Airport (CMN), your hotel, or the train station. Just choose your preferred location in the booking form.',
      fr: 'Tout à fait. Nous proposons la livraison et la reprise gratuites à l’aéroport Mohammed V (CMN), à votre hôtel ou à la gare. Choisissez simplement le lieu de votre choix dans le formulaire de réservation.',
      ar: 'بالتأكيد. نوفّر التوصيل والاستلام مجانًا في مطار محمد الخامس (CMN) أو فندقك أو محطة القطار. ما عليك سوى اختيار المكان المفضّل في نموذج الحجز.',
    },
  },
  {
    question: {
      en: 'Can I cancel my booking?',
      fr: 'Puis-je annuler ma réservation ?',
      ar: 'هل يمكنني إلغاء حجزي؟',
    },
    answer: {
      en: 'Yes — we offer free cancellation. As long as you let us know in advance, you can cancel or change your reservation at no cost. Just message us on WhatsApp.',
      fr: 'Oui — nous proposons l’annulation gratuite. Tant que vous nous prévenez à l’avance, vous pouvez annuler ou modifier votre réservation sans frais. Écrivez-nous simplement sur WhatsApp.',
      ar: 'نعم — نوفّر إلغاءً مجانيًا. ما دمت تُعلمنا مسبقًا، يمكنك إلغاء حجزك أو تعديله دون أي تكلفة. فقط راسِلنا عبر واتساب.',
    },
  },
  {
    question: {
      en: 'How does the security deposit work?',
      fr: 'Comment fonctionne la caution ?',
      ar: 'كيف يعمل مبلغ التأمين؟',
    },
    answer: {
      en: 'A refundable security deposit is held on your card at pickup and released in full when you return the car undamaged with a full tank of fuel. The deposit amount depends on the vehicle category.',
      fr: 'Une caution remboursable est bloquée sur votre carte lors de la prise en charge et intégralement libérée lorsque vous rendez la voiture intacte avec le plein de carburant. Le montant dépend de la catégorie du véhicule.',
      ar: 'يُحجز مبلغ تأمين قابل للاسترداد على بطاقتك عند الاستلام، ويُفرَج عنه بالكامل عند إعادة السيارة سليمة وبخزّان وقود ممتلئ. يعتمد المبلغ على فئة السيارة.',
    },
  },
  {
    question: {
      en: 'Is there a mileage limit?',
      fr: 'Y a-t-il une limite de kilométrage ?',
      ar: 'هل هناك حدّ للمسافة المقطوعة؟',
    },
    answer: {
      en: 'No. All of our rentals come with unlimited mileage, so you are free to explore Morocco without worrying about extra per-kilometre charges.',
      fr: 'Non. Toutes nos locations offrent un kilométrage illimité, vous êtes donc libre d’explorer le Maroc sans craindre de frais au kilomètre supplémentaires.',
      ar: 'لا. تأتي جميع تأجيراتنا بمسافة غير محدودة، فأنت حرّ في استكشاف المغرب دون القلق من رسوم إضافية لكل كيلومتر.',
    },
  },
  {
    question: {
      en: 'What is your fuel policy?',
      fr: 'Quelle est votre politique de carburant ?',
      ar: 'ما سياستكم بشأن الوقود؟',
    },
    answer: {
      en: 'We operate a simple full-to-full policy: you receive the car with a full tank and return it full. No refuelling fees, no surprises.',
      fr: 'Nous appliquons une politique simple « plein à plein » : vous recevez la voiture avec le plein et la rendez avec le plein. Aucun frais de carburant, aucune surprise.',
      ar: 'نعتمد سياسة بسيطة «ممتلئ إلى ممتلئ»: تستلم السيارة بخزّان ممتلئ وتعيدها ممتلئة. لا رسوم إعادة تعبئة ولا مفاجآت.',
    },
  },
  {
    question: {
      en: 'Do you provide child seats or extra drivers?',
      fr: 'Fournissez-vous des sièges enfants ou des conducteurs supplémentaires ?',
      ar: 'هل توفّرون مقاعد أطفال أو سائقين إضافيين؟',
    },
    answer: {
      en: 'Yes. Child seats, additional drivers, GPS, and other extras are available on request — just mention what you need in your WhatsApp booking message and we will arrange it.',
      fr: 'Oui. Sièges enfants, conducteurs supplémentaires, GPS et autres options sont disponibles sur demande — indiquez simplement vos besoins dans votre message de réservation WhatsApp et nous nous en occupons.',
      ar: 'نعم. تتوفّر مقاعد الأطفال والسائقون الإضافيون ونظام تحديد المواقع وإضافات أخرى عند الطلب — فقط اذكر ما تحتاجه في رسالة حجزك عبر واتساب وسنرتّب ذلك.',
    },
  },
];
