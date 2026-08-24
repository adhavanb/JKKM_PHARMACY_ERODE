import fs from 'fs';

const facilities = [
  {
    id: 'library',
    name: 'Central Library',
    iconName: 'FaBook',
    images: [
      '/assets/images/Infrastructure/Library/1.jpg',
      '/assets/images/Infrastructure/Library/2.jpg',
      '/assets/images/Infrastructure/Library/3.jpg',
      '/assets/images/Infrastructure/Library/4.jpg'
    ],
    desc: 'The heart of our academic resources, housing thousands of medical volumes, research journals, and computerized study portals.',
    highlights: [
      'Over 10,000 reference books and medical journals.',
      'Digital library section with high-speed internet access and e-journal subscriptions.',
      'Quiet individual study cubicles and group discussion chambers.',
      'Reprographic (photocopy) facilities available inside.'
    ]
  },
  {
    id: 'hostels',
    name: 'Secure Hostels',
    iconName: 'FaHotel',
    images: [
      '/assets/images/Infrastructure/Hostels/1.jpeg',
      '/assets/images/Infrastructure/Hostels/2.jpg',
      '/assets/images/Infrastructure/Hostels/3.jpeg',
      '/assets/images/Infrastructure/Hostels/7.jpg'
    ],
    desc: 'Comfortable, clean, and secure separate residential buildings for boys and girls, offering a home-like atmosphere.',
    highlights: [
      '24/7 security surveillance and warden assistance.',
      'Nutritious vegetarian and non-vegetarian food cooked in hygienic mess chambers.',
      'Spacious rooms equipped with study tables, storage cabinets, and balconies.',
      'Recreation halls with televisions and indoor game kits.'
    ]
  },
  {
    id: 'labs',
    name: 'Advanced Laboratories',
    iconName: 'FaFlask',
    images: [
      '/assets/images/Infrastructure/Gallery/img01.jpg',
      '/assets/images/Infrastructure/Gallery/img03.jpg',
      '/assets/images/Infrastructure/Gallery/img04.jpg',
      '/assets/images/Infrastructure/Gallery/img09.jpg'
    ],
    desc: 'Fully equipped practical laboratories matching international standards, configured for Pharmaceutics, Chemistry, Pharmacology, and Pharmacognosy.',
    highlights: [
      'Modern analysis machinery including HPLC, spectrophotometers, and tablet dissolution setups.',
      'Proper ventilation, fume hoods, safety eyewashes, and disposal kits.',
      'Adequate raw reagents and glass equipment for individual student experiments.',
      'Supervised clinical testing simulations.'
    ]
  },
  {
    id: 'transportation',
    name: 'Campus Transportation',
    iconName: 'FaBus',
    images: [
      '/assets/images/Infrastructure/Tansports/1.jpg',
      '/assets/images/Infrastructure/Tansports/2.jpg',
      '/assets/images/Infrastructure/Tansports/3.jpg',
      '/assets/images/Infrastructure/Tansports/4.jpg'
    ],
    desc: 'Wide-reaching transportation services covering important intersections and neighborhoods across Erode district.',
    highlights: [
      'A fleet of well-maintained and GPS-tracked college buses.',
      'Experienced and licensed driver teams adhering strictly to safety regulations.',
      'Convenient pick-up and drop-off timings matching the college roster.',
      'Available for clinical hospital visits and industrial field trips.'
    ]
  },
  {
    id: 'canteen',
    name: 'Hygienic Canteen',
    iconName: 'FaUtensils',
    images: [
      '/assets/images/Infrastructure/Canteen/1.jpg',
      '/assets/images/Infrastructure/Canteen/2.jpg',
      '/assets/images/Infrastructure/Canteen/3.jpg',
      '/assets/images/Infrastructure/Canteen/4.jpg'
    ],
    desc: 'A spacious dining facility serving fresh snacks, refreshments, and balanced hot meals at subsidized rates.',
    highlights: [
      'Strict quality checks on raw ingredients and kitchen hygiene.',
      'Various food offerings ranging from traditional meals to light snacks.',
      'Clean drinking water filtered through commercial RO systems.',
      'Adequate seating layouts for peak dining hours.'
    ]
  },
  {
    id: 'sports',
    name: 'Sports & Games',
    iconName: 'FaRunning',
    images: [
      '/assets/images/Infrastructure/Sports/1.jpg',
      '/assets/images/Infrastructure/Sports/2.jpg',
      '/assets/images/Infrastructure/Sports/3.jpg',
      '/assets/images/Infrastructure/Sports/4.jpg'
    ],
    desc: 'Promoting physical fitness and team spirit with open playgrounds and indoor sports setups.',
    highlights: [
      'Spacious outdoor fields for cricket, football, and volleyball.',
      'Dedicated courts for basketball and badminton.',
      'Indoor game facility for table tennis, carrom, and chess.',
      'Annual sports meets encouraging active student involvement.'
    ]
  }
];

const payload = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(facilities)
};

fetch('http://127.0.0.1/pharmacy_web/api/infrastructure_settings.php', payload)
    .then(res => res.json())
    .then(data => console.log(data))
    .catch(err => console.error(err));
