export type Spec = { label: string; value: string };

export type Product = {
  id: string;
  itemNumber: string;
  title: string;
  breadcrumbs: string[];
  condition: string;
  conditionNote: string;
  price: number;
  wasPrice?: number;
  quantityAvailable: number;
  sold: number;
  watchers: number;
  urgency?: string;
  shipping: {
    cost: string;
    service: string;
    from: string;
    to: string;
    deliveryEarliest: string;
    deliveryLatest: string;
    returns: string;
  };
  seller: {
    name: string;
    feedbackPct: string;
    feedbackCount: string;
    itemsSold: string;
    joined: string;
    topRated: boolean;
  };
  highlights: string[];
  specifics: Spec[];
  description: string[];
  rating: { average: number; count: number; breakdown: number[] };
  images: string[];
};

/** Unsplash CDN URL for a photo id. */
const u = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

export const products: Product[] = [
  {
    id: "iphone-11-pro-max",
    itemNumber: "256601270287",
    title:
      "Apple iPhone 11 Pro Max 256GB Midnight Green Unlocked A2161 Very Good Condition",
    breadcrumbs: [
      "eBay",
      "Cell Phones & Accessories",
      "Cell Phones & Smartphones",
    ],
    condition: "Pre-owned",
    conditionNote:
      "An item that has been used previously. Fully functional, tested, and inspected by our technicians. May show light signs of cosmetic wear.",
    price: 289.99,
    wasPrice: 349.99,
    quantityAvailable: 4,
    sold: 137,
    watchers: 42,
    urgency: "More than 10 people are watching this item.",
    shipping: {
      cost: "Free",
      service: "Standard Shipping (USPS First Class®)",
      from: "Portland, Oregon, United States",
      to: "United States",
      deliveryEarliest: "Wed, Aug 26",
      deliveryLatest: "Mon, Aug 31",
      returns: "30 days returns. Seller pays for return shipping.",
    },
    seller: {
      name: "pdx_mobile_outlet",
      feedbackPct: "99.4%",
      feedbackCount: "18,204",
      itemsSold: "21K",
      joined: "May 2011",
      topRated: true,
    },
    highlights: [
      "Factory unlocked — works with AT&T, T-Mobile, Verizon and most global carriers",
      "Battery health 88% or higher, verified before dispatch",
      "Includes charging cable — original box not included",
      "90-day seller warranty",
    ],
    specifics: [
      { label: "Condition", value: "Pre-owned" },
      { label: "Brand", value: "Apple" },
      { label: "Model", value: "Apple iPhone 11 Pro Max" },
      { label: "Storage Capacity", value: "256 GB" },
      { label: "Color", value: "Midnight Green" },
      { label: "Network", value: "Unlocked" },
      { label: "Operating System", value: "iOS" },
      { label: "Screen Size", value: "6.5 in" },
      { label: "Connectivity", value: "4G, Bluetooth, Wi-Fi, NFC" },
      { label: "Model Number", value: "A2161" },
      { label: "Lock Status", value: "Factory Unlocked" },
      { label: "Country/Region of Manufacture", value: "China" },
    ],
    description: [
      "This Apple iPhone 11 Pro Max has been professionally refurbished, cleaned and fully tested by our in-house technicians. Every device passes a 42-point functional inspection covering cameras, speakers, microphones, Face ID, cellular and Wi-Fi radios, and battery health.",
      "Cosmetically this handset is graded Very Good: the display is free of cracks and deep scratches, and the housing may show light marks that are only visible under direct light. All devices ship in protective packaging with a charging cable included.",
      "Activation lock has been removed and the device has been factory reset. Ready to activate on the carrier of your choice.",
    ],
    rating: { average: 4.7, count: 412, breakdown: [318, 62, 18, 6, 8] },
    images: [
      u("photo-1616348436168-de43ad0db179"),
      u("photo-1574944985070-8f3ebc6b79d2"),
      u("photo-1580910051074-3eb694886505"),
      u("photo-1567581935884-3349723552ca"),
      u("photo-1511707171634-5f897ff02aa9"),
      u("photo-1512499617640-c74ae3a79d37"),
    ],
  },
  {
    id: "road-bike",
    itemNumber: "285914330761",
    title:
      "Vintage Steel Road Bike 56cm Shimano 105 Groupset Fully Serviced Silver",
    breadcrumbs: ["eBay", "Sporting Goods", "Cycling", "Bicycles"],
    condition: "Used",
    conditionNote:
      "An item that has been used previously. Frame and drivetrain fully serviced; see photos for cosmetic detail.",
    price: 645.0,
    wasPrice: 799.0,
    quantityAvailable: 1,
    sold: 0,
    watchers: 63,
    urgency: "Only 1 left — 63 people are watching this item.",
    shipping: {
      cost: "US $89.00",
      service: "Freight — bike box, insured",
      from: "Boulder, Colorado, United States",
      to: "United States",
      deliveryEarliest: "Fri, Aug 28",
      deliveryLatest: "Thu, Sep 3",
      returns: "14 days returns. Buyer pays for return shipping.",
    },
    seller: {
      name: "boulder_bike_barn",
      feedbackPct: "100%",
      feedbackCount: "3,918",
      itemsSold: "4.1K",
      joined: "Mar 2014",
      topRated: true,
    },
    highlights: [
      "Reynolds 531 steel frame, 56cm centre-to-top",
      "Shimano 105 2x11 groupset, new chain and cassette fitted",
      "Wheels trued, new bar tape and cables throughout",
      "Ships disassembled in a professional bike box",
    ],
    specifics: [
      { label: "Condition", value: "Used" },
      { label: "Type", value: "Road Bike" },
      { label: "Frame Size", value: "56 cm" },
      { label: "Frame Material", value: "Steel (Reynolds 531)" },
      { label: "Wheel Size", value: "700C" },
      { label: "Number of Gears", value: "22" },
      { label: "Brake Type", value: "Rim Brake" },
      { label: "Suspension Type", value: "Rigid" },
      { label: "Colour", value: "Silver / Polished" },
      { label: "Suitable Rider Height", value: "175 – 183 cm" },
      { label: "Groupset", value: "Shimano 105" },
      { label: "Country/Region of Manufacture", value: "Italy" },
    ],
    description: [
      "A beautifully preserved steel road bike that has just come out of our workshop after a full service. The frame is straight, the paint has aged gracefully, and the ride quality is exactly what people love about classic steel.",
      "Work completed: new chain, new cassette, new brake and gear cables, new bar tape, bottom bracket serviced, hubs repacked, wheels trued and tensioned. Tyres are Continental Gatorskin 25c with plenty of life left.",
      "The bike ships disassembled (bars, pedals, front wheel and seatpost removed) in a professional bike box. Reassembly takes about 20 minutes with basic tools.",
    ],
    rating: { average: 4.9, count: 88, breakdown: [80, 6, 1, 0, 1] },
    images: [
      u("photo-1485965120184-e220f721d03e"),
      u("photo-1571068316344-75bc76f77890"),
      u("photo-1541625602330-2277a4c46182"),
      u("photo-1511994298241-608e28f14fde"),
      u("photo-1532298229144-0ec0c57515c7"),
    ],
  },
  {
    id: "air-force-1",
    itemNumber: "374981220556",
    title:
      "Nike Air Force 1 '07 Low Men's Sneakers — Multiple Colorways, Sizes 7-13, New with Box",
    breadcrumbs: [
      "eBay",
      "Clothing, Shoes & Accessories",
      "Men's Shoes",
      "Athletic Shoes",
    ],
    condition: "New with box",
    conditionNote:
      "A brand-new, unused, and unworn item in the original packaging.",
    price: 124.95,
    wasPrice: 149.99,
    quantityAvailable: 7,
    sold: 512,
    watchers: 118,
    urgency: "512 sold — trending. 118 watching.",
    shipping: {
      cost: "Free",
      service: "Expedited Shipping (FedEx 2Day®)",
      from: "Carlsbad, California, United States",
      to: "Worldwide",
      deliveryEarliest: "Tue, Aug 25",
      deliveryLatest: "Thu, Aug 27",
      returns: "60 days returns. Seller pays for return shipping.",
    },
    seller: {
      name: "westcoast_kicks",
      feedbackPct: "99.8%",
      feedbackCount: "94,551",
      itemsSold: "112K",
      joined: "Aug 2009",
      topRated: true,
    },
    highlights: [
      "Choose your colorway and size at checkout — every pair pictured is in stock",
      "100% authentic — guaranteed or your money back",
      "Deadstock, never worn, original box and inserts included",
      "Ships same business day on orders before 2pm PT",
      "Free 60-day returns",
    ],
    specifics: [
      { label: "Condition", value: "New with box" },
      { label: "Brand", value: "Nike" },
      { label: "Model", value: "Air Force 1 '07 Low" },
      { label: "US Shoe Size", value: "7 · 7.5 · 8 · 8.5 · 9 · 9.5 · 10 · 10.5 · 11 · 12 · 13" },
      { label: "UK Shoe Size", value: "6 – 12" },
      { label: "EU Shoe Size", value: "40 – 47.5" },
      { label: "Colorway", value: "Wheat · Triple White · Pastel · Crimson · Bred" },
      { label: "Upper Material", value: "Leather" },
      { label: "Department", value: "Men" },
      { label: "Closure", value: "Lace Up" },
      { label: "Style Code", value: "CJ9179-200 / CW2288-111 / DD8959-100" },
      { label: "Release Year", value: "2024" },
    ],
    description: [
      "Brand new, deadstock Nike Air Force 1 '07 Low. This listing covers every colorway shown in the gallery — pick yours, along with your size, from the drop-downs at checkout. Each pair ships with the original box, all inserts and the extra lace set.",
      "Every pair we list is inspected in-house against retail reference pairs. If you are not completely satisfied with authenticity we will refund you in full, no questions asked.",
      "Please note box condition may vary slightly; the shoes themselves are always in perfect unworn condition.",
    ],
    rating: { average: 4.8, count: 1206, breakdown: [1042, 118, 24, 9, 13] },
    images: [
      u("photo-1549298916-b41d501d3772"),
      u("photo-1608231387042-66d1773070a5"),
      u("photo-1595950653106-6c9ebd614d3a"),
      u("photo-1600185365483-26d7a4cc7519"),
      u("photo-1552346154-21d32810aba3"),
      u("photo-1542291026-7eec264c27ff"),
    ],
  },
  {
    id: "dive-watch",
    itemNumber: "195773401882",
    title:
      "Automatic Dive Watch 300M Sapphire Crystal Stainless Steel 41mm Black Dial",
    breadcrumbs: ["eBay", "Jewelry & Watches", "Watches, Parts & Accessories", "Wristwatches"],
    condition: "Pre-owned",
    conditionNote:
      "An item that has been worn previously. Movement serviced in 2025, water resistance re-tested.",
    price: 1_249.0,
    wasPrice: 1_495.0,
    quantityAvailable: 1,
    sold: 0,
    watchers: 214,
    urgency: "Only 1 left — 214 people are watching this item.",
    shipping: {
      cost: "Free",
      service: "Expedited Shipping — signature & insurance required",
      from: "Zurich, Switzerland",
      to: "Worldwide",
      deliveryEarliest: "Thu, Aug 27",
      deliveryLatest: "Wed, Sep 9",
      returns: "30 days returns. Buyer pays for return shipping.",
    },
    seller: {
      name: "helvetia_timepieces",
      feedbackPct: "99.9%",
      feedbackCount: "7,640",
      itemsSold: "8.3K",
      joined: "Nov 2012",
      topRated: true,
    },
    highlights: [
      "Serviced by a certified watchmaker in March 2025",
      "Timekeeping measured at +3 s/day across five positions",
      "Original box, papers and spare NATO strap included",
      "Covered by eBay Authenticity Guarantee",
    ],
    specifics: [
      { label: "Condition", value: "Pre-owned" },
      { label: "Department", value: "Men" },
      { label: "Movement", value: "Automatic (Self-Winding)" },
      { label: "Case Material", value: "Stainless Steel" },
      { label: "Case Size", value: "41 mm" },
      { label: "Case Thickness", value: "13.2 mm" },
      { label: "Dial Colour", value: "Black" },
      { label: "Crystal", value: "Sapphire" },
      { label: "Water Resistance", value: "300 m (30 ATM)" },
      { label: "Band Material", value: "Stainless Steel + NATO" },
      { label: "Power Reserve", value: "38 hours" },
      { label: "With Original Box/Papers", value: "Yes" },
    ],
    description: [
      "A superb example of a modern automatic diver, purchased new in 2021 and worn sparingly. The case retains sharp edges with only very light hairlines on the clasp, and the ceramic bezel insert is unmarked.",
      "Fully serviced in March 2025 by a WOSTEP-certified watchmaker: movement stripped, cleaned, lubricated and regulated, new gaskets fitted and water resistance pressure-tested to 300 m.",
      "Sold with the original presentation box, warranty card, instruction booklet, bracelet sizing links and an additional grey NATO strap.",
    ],
    rating: { average: 4.9, count: 156, breakdown: [143, 9, 2, 1, 1] },
    images: [
      u("photo-1587836374828-4dbafa94cf0e"),
      u("photo-1508057198894-247b23fe5ade"),
      u("photo-1533139502658-0198f920d8e8"),
      u("photo-1547996160-81dfa63595aa"),
    ],
  },
  {
    id: "macbook-pro",
    itemNumber: "166204889301",
    title:
      'Apple MacBook Pro 13" M2 8-Core 16GB RAM 512GB SSD Silver Excellent Condition',
    breadcrumbs: ["eBay", "Computers/Tablets & Networking", "Laptops & Netbooks", "Apple Laptops"],
    condition: "Pre-owned",
    conditionNote:
      "An item that has been used previously. Battery cycle count under 120. Includes original charger.",
    price: 949.0,
    wasPrice: 1_099.0,
    quantityAvailable: 3,
    sold: 61,
    watchers: 87,
    urgency: "87 people are watching this item.",
    shipping: {
      cost: "Free",
      service: "Expedited Shipping (UPS 2nd Day Air®)",
      from: "Austin, Texas, United States",
      to: "United States, Canada",
      deliveryEarliest: "Tue, Aug 25",
      deliveryLatest: "Fri, Aug 28",
      returns: "30 days returns. Seller pays for return shipping.",
    },
    seller: {
      name: "atx_tech_recommerce",
      feedbackPct: "99.6%",
      feedbackCount: "26,730",
      itemsSold: "31K",
      joined: "Jun 2013",
      topRated: true,
    },
    highlights: [
      "Apple M2 chip, 8-core CPU / 10-core GPU",
      "Battery cycle count verified under 120, health 94%",
      "Wiped, resealed and shipped with the original 67W charger",
      "12-month seller warranty included",
    ],
    specifics: [
      { label: "Condition", value: "Pre-owned" },
      { label: "Brand", value: "Apple" },
      { label: "Model", value: 'MacBook Pro 13" (2022)' },
      { label: "Processor", value: "Apple M2" },
      { label: "RAM Size", value: "16 GB" },
      { label: "SSD Capacity", value: "512 GB" },
      { label: "Screen Size", value: "13.3 in" },
      { label: "Colour", value: "Silver" },
      { label: "Operating System", value: "macOS Sequoia" },
      { label: "GPU", value: "Integrated 10-core" },
      { label: "Release Year", value: "2022" },
      { label: "Model Number", value: "A2338" },
    ],
    description: [
      "Excellent-condition MacBook Pro 13-inch with the Apple M2 chip, upgraded to 16GB of unified memory and a 512GB SSD — a configuration that is noticeably more capable than the base model for photo, video and development work.",
      "The chassis is clean with no dents or deep scratches; the display has no marks, dead pixels or delamination. Keyboard, trackpad, Touch ID, speakers, camera, all ports and Wi-Fi have been tested and function correctly.",
      "Shipped with the genuine Apple 67W USB-C power adapter and cable. The machine has been erased, Activation Lock removed, and a fresh copy of macOS installed.",
    ],
    rating: { average: 4.8, count: 233, breakdown: [201, 21, 6, 2, 3] },
    images: [
      u("photo-1541807084-5c52b6b3adef"),
      u("photo-1611186871348-b1ce696e52c9"),
      u("photo-1496181133206-80ce9b88a853"),
      u("photo-1517336714731-489689fd1ca8"),
      u("photo-1531297484001-80022131f5a1"),
    ],
  },
  {
    id: "dslr-camera",
    itemNumber: "145820117744",
    title:
      "Canon EOS DSLR Camera Body + 18-135mm IS USM Lens Kit — Shutter Count 12K",
    breadcrumbs: ["eBay", "Cameras & Photo", "Digital Cameras"],
    condition: "Pre-owned",
    conditionNote:
      "An item that has been used previously. Sensor professionally cleaned; shutter count 12,418.",
    price: 729.99,
    quantityAvailable: 2,
    sold: 24,
    watchers: 51,
    urgency: "51 people are watching this item.",
    shipping: {
      cost: "US $14.95",
      service: "Standard Shipping (UPS Ground®)",
      from: "Rochester, New York, United States",
      to: "United States",
      deliveryEarliest: "Thu, Aug 27",
      deliveryLatest: "Tue, Sep 1",
      returns: "30 days returns. Buyer pays for return shipping.",
    },
    seller: {
      name: "roc_camera_exchange",
      feedbackPct: "99.7%",
      feedbackCount: "11,286",
      itemsSold: "13K",
      joined: "Feb 2010",
      topRated: true,
    },
    highlights: [
      "Shutter count 12,418 — well under 10% of rated life",
      "Includes 18-135mm IS USM lens, two batteries and charger",
      "Sensor and mirror box professionally cleaned",
      "Body cap, strap and 64GB SD card included",
    ],
    specifics: [
      { label: "Condition", value: "Pre-owned" },
      { label: "Brand", value: "Canon" },
      { label: "Type", value: "Digital SLR" },
      { label: "Optical Zoom", value: "7.5x" },
      { label: "Maximum Resolution", value: "32.5 MP" },
      { label: "Screen Size", value: "3 in Vari-Angle Touchscreen" },
      { label: "Sensor Type", value: "APS-C CMOS" },
      { label: "Lens Mount", value: "Canon EF/EF-S" },
      { label: "Video Capture", value: "4K UHD 30p" },
      { label: "Connectivity", value: "Wi-Fi, Bluetooth, USB-C" },
      { label: "Battery Type", value: "LP-E6N" },
      { label: "Bundled Items", value: "Lens, 2x Battery, Charger, Strap, 64GB SD" },
    ],
    description: [
      "A well-cared-for DSLR kit from a working photographer's second body. Shutter count reads 12,418 actuations, which is a small fraction of the mechanism's rated life.",
      "Cosmetically the body shows light handling marks on the base plate and grip, consistent with careful use. The rubber grips are intact and not tacky. The lens glass is clear with no fungus, haze or separation, and the zoom and focus rings are smooth.",
      "Bundle includes the 18-135mm IS USM lens with both caps and hood, two genuine batteries, the original charger, neck strap, body cap and a 64GB UHS-I SD card.",
    ],
    rating: { average: 4.7, count: 97, breakdown: [76, 14, 4, 1, 2] },
    images: [
      u("photo-1502920917128-1aa500764cbd"),
      u("photo-1495707902641-75cac588d2e9"),
      u("photo-1516035069371-29a1b244cc32"),
      u("photo-1512790182412-b19e6d62bc39"),
    ],
  },
  {
    id: "headphones",
    itemNumber: "204719338025",
    title:
      "Wireless Noise Cancelling Over-Ear Headphones 30hr Battery Bluetooth 5.2 Black",
    breadcrumbs: ["eBay", "Consumer Electronics", "Portable Audio & Headphones", "Headphones"],
    condition: "New (other)",
    conditionNote:
      "A new, unused item with absolutely no signs of wear. Original packaging opened for inspection.",
    price: 189.5,
    wasPrice: 279.99,
    quantityAvailable: 12,
    sold: 806,
    watchers: 96,
    urgency: "806 sold. Limited quantity remaining.",
    shipping: {
      cost: "Free",
      service: "Standard Shipping (USPS Ground Advantage®)",
      from: "Edison, New Jersey, United States",
      to: "United States, Canada, Mexico",
      deliveryEarliest: "Mon, Aug 24",
      deliveryLatest: "Thu, Aug 27",
      returns: "30 days returns. Seller pays for return shipping.",
    },
    seller: {
      name: "soundhaus_direct",
      feedbackPct: "98.9%",
      feedbackCount: "58,911",
      itemsSold: "76K",
      joined: "Jan 2015",
      topRated: false,
    },
    highlights: [
      "Adaptive active noise cancellation with transparency mode",
      "Up to 30 hours playback, 5-minute quick charge for 3 hours",
      "Multipoint pairing across two devices",
      "Hard travel case, USB-C and 3.5mm cables included",
    ],
    specifics: [
      { label: "Condition", value: "New (other)" },
      { label: "Type", value: "Over-Ear / Circumaural" },
      { label: "Connectivity", value: "Wireless — Bluetooth 5.2" },
      { label: "Active Noise Cancellation", value: "Yes" },
      { label: "Battery Life", value: "Up to 30 hours" },
      { label: "Driver Size", value: "40 mm" },
      { label: "Colour", value: "Black" },
      { label: "Codec Support", value: "SBC, AAC, LDAC" },
      { label: "Foldable", value: "Yes" },
      { label: "Microphone", value: "Built-in, 4-mic beamforming" },
      { label: "Charging Port", value: "USB-C" },
      { label: "Included", value: "Case, USB-C Cable, 3.5mm Cable, Airline Adapter" },
    ],
    description: [
      "Open-box pair sold as New (other): the retail carton was opened so the unit could be inspected and photographed, but the headphones themselves have never been used and all protective film is still in place.",
      "Adaptive noise cancellation adjusts to your surroundings in real time, and transparency mode lets ambient sound through without removing the headphones. Battery life is rated at 30 hours with ANC enabled.",
      "Everything from the retail box is included: hard-shell travel case, USB-C charging cable, 3.5mm audio cable, airline adapter and documentation.",
    ],
    rating: { average: 4.6, count: 1841, breakdown: [1372, 289, 96, 41, 43] },
    images: [
      u("photo-1546435770-a3e426bf472b"),
      u("photo-1505740420928-5e560c06d30e"),
      u("photo-1487215078519-e21cc028cb29"),
      u("photo-1583394838336-acd977736f90"),
    ],
  },
  {
    id: "electric-guitar",
    itemNumber: "126442901775",
    title:
      "Electric Guitar Single Cut Mahogany Body Flame Maple Top with Hard Case",
    breadcrumbs: ["eBay", "Musical Instruments & Gear", "Guitars & Basses", "Electric Guitars"],
    condition: "Used",
    conditionNote:
      "An item that has been used previously. Professionally set up with a fresh string change.",
    price: 1_875.0,
    wasPrice: 2_150.0,
    quantityAvailable: 1,
    sold: 0,
    watchers: 149,
    urgency: "Only 1 left — 149 people are watching this item.",
    shipping: {
      cost: "US $65.00",
      service: "Freight — hard case, double boxed and insured",
      from: "Nashville, Tennessee, United States",
      to: "United States",
      deliveryEarliest: "Fri, Aug 28",
      deliveryLatest: "Wed, Sep 3",
      returns: "14 days returns. Buyer pays for return shipping.",
    },
    seller: {
      name: "music_row_guitars",
      feedbackPct: "100%",
      feedbackCount: "5,472",
      itemsSold: "6.2K",
      joined: "Sep 2008",
      topRated: true,
    },
    highlights: [
      "Solid mahogany body with a AAA flame maple cap",
      "Professionally set up: 4/64\" action, intonated, new 10-46 strings",
      "Frets show minimal wear, no buzz across the neck",
      "Original hard-shell case, candy and truss rod wrench included",
    ],
    specifics: [
      { label: "Condition", value: "Used" },
      { label: "Body Type", value: "Solid Body" },
      { label: "Body Material", value: "Mahogany with Flame Maple Top" },
      { label: "Neck Material", value: "Mahogany" },
      { label: "Fretboard Material", value: "Rosewood" },
      { label: "String Configuration", value: "6 String" },
      { label: "Number of Frets", value: "22" },
      { label: "Scale Length", value: '24.75"' },
      { label: "Pickup Configuration", value: "HH — Humbucker / Humbucker" },
      { label: "Bridge System", value: "Tune-o-matic" },
      { label: "Colour", value: "Trans Green Burst" },
      { label: "Handedness", value: "Right-Handed" },
    ],
    description: [
      "A gorgeous single-cut electric with a genuinely three-dimensional flame maple top over a solid mahogany body. Weighs in at 8 lb 12 oz, which is on the comfortable side for this style of instrument.",
      "The guitar has just come off our bench: neck relief set, action lowered to 4/64\" at the 12th fret, nut slots checked, pickup heights balanced, intonation set and fitted with fresh 10-46 strings. It plays cleanly across the whole fretboard with no buzz or dead spots.",
      "Cosmetically there are a few light pick swirls on the scratch area and one small ding on the lower bout edge, photographed in the gallery. Frets are near full height. Includes the original hard-shell case, all case candy and the truss rod wrench.",
    ],
    rating: { average: 4.9, count: 64, breakdown: [59, 3, 1, 0, 1] },
    images: [
      u("photo-1516924962500-2b4b3b99ea02"),
      u("photo-1550985616-10810253b84d"),
      u("photo-1564186763535-ebb21ef5277f"),
    ],
  },
  {
    id: "camera-drone",
    itemNumber: "315662004813",
    title:
      "4K Camera Drone 3-Axis Gimbal 30min Flight Time GPS Return-to-Home Fly More Kit",
    breadcrumbs: ["eBay", "Toys & Hobbies", "Radio Control & Control Line", "Drones"],
    condition: "Open box",
    conditionNote:
      "A new, unused item that has been removed from its packaging for photography. All accessories present.",
    price: 899.0,
    wasPrice: 1_049.0,
    quantityAvailable: 5,
    sold: 78,
    watchers: 134,
    urgency: "134 people are watching this item.",
    shipping: {
      cost: "Free",
      service: "Expedited Shipping (FedEx Home Delivery®)",
      from: "Miami, Florida, United States",
      to: "United States, Latin America, Europe",
      deliveryEarliest: "Wed, Aug 26",
      deliveryLatest: "Mon, Aug 31",
      returns: "30 days returns. Seller pays for return shipping.",
    },
    seller: {
      name: "skyline_aerial_supply",
      feedbackPct: "99.2%",
      feedbackCount: "9,033",
      itemsSold: "10K",
      joined: "Apr 2016",
      topRated: true,
    },
    highlights: [
      "4K/60fps video on a mechanically stabilised 3-axis gimbal",
      "Up to 30 minutes of flight per battery — three batteries included",
      "GPS positioning with automatic return-to-home",
      "Fly More Kit: charging hub, spare props, shoulder bag",
    ],
    specifics: [
      { label: "Condition", value: "Open box" },
      { label: "Type", value: "Quadcopter" },
      { label: "Camera Resolution", value: "4K UHD" },
      { label: "Gimbal", value: "3-Axis Mechanical" },
      { label: "Maximum Flight Time", value: "30 minutes" },
      { label: "Maximum Range", value: "10 km" },
      { label: "GPS", value: "Yes — GPS + GLONASS" },
      { label: "Obstacle Sensing", value: "Forward, Backward, Downward" },
      { label: "Takeoff Weight", value: "895 g" },
      { label: "Battery Capacity", value: "3,850 mAh" },
      { label: "Colour", value: "White / Grey" },
      { label: "Bundled Items", value: "3x Battery, Charging Hub, 6x Props, Bag" },
    ],
    description: [
      "Open-box Fly More bundle. The aircraft has three logged test flights totalling under 12 minutes, performed by us to verify gimbal calibration, GPS lock and return-to-home behaviour before listing. Everything else is unused.",
      "Shoots 4K at up to 60fps to a mechanically stabilised three-axis gimbal, with obstacle sensing on three axes and a rated transmission range of 10 km in unobstructed conditions.",
      "The Fly More Kit contents are all present and sealed: three intelligent flight batteries, the multi-battery charging hub, three spare pairs of propellers, the remote controller with all cable adapters, and the shoulder bag.",
    ],
    rating: { average: 4.7, count: 318, breakdown: [252, 40, 14, 5, 7] },
    images: [
      u("photo-1473968512647-3e447244af8f"),
      u("photo-1521405924368-64c5b84bec60"),
      u("photo-1507582020474-9a35b7d455d9"),
      u("photo-1508444845599-5c89863b1c44"),
      u("photo-1579829366248-204fe8413f31"),
    ],
  },
  {
    id: "game-console",
    itemNumber: "266117549320",
    title:
      "Games Console Bundle 1TB + 2 Wireless Controllers + 3 Games Tested & Working",
    breadcrumbs: ["eBay", "Video Games & Consoles", "Video Game Consoles"],
    condition: "Pre-owned",
    conditionNote:
      "An item that has been used previously. Fully tested, cleaned internally and externally.",
    price: 319.0,
    wasPrice: 379.0,
    quantityAvailable: 6,
    sold: 203,
    watchers: 72,
    urgency: "203 sold. 72 watching right now.",
    shipping: {
      cost: "US $19.99",
      service: "Standard Shipping (UPS Ground®)",
      from: "Columbus, Ohio, United States",
      to: "United States",
      deliveryEarliest: "Wed, Aug 26",
      deliveryLatest: "Tue, Sep 1",
      returns: "30 days returns. Buyer pays for return shipping.",
    },
    seller: {
      name: "buckeye_game_trade",
      feedbackPct: "99.1%",
      feedbackCount: "34,097",
      itemsSold: "40K",
      joined: "Jul 2012",
      topRated: false,
    },
    highlights: [
      "1TB drive, fully wiped and updated to the latest system software",
      "Two wireless controllers, both with fresh analogue sticks",
      "Three physical games included — titles vary, all disc-only",
      "Internally dusted and re-pasted, runs quiet",
    ],
    specifics: [
      { label: "Condition", value: "Pre-owned" },
      { label: "Storage Capacity", value: "1 TB" },
      { label: "Colour", value: "Black / White" },
      { label: "Connectivity", value: "HDMI, USB, Ethernet, Wi-Fi, Bluetooth" },
      { label: "Maximum Resolution", value: "4K UHD" },
      { label: "Controllers Included", value: "2" },
      { label: "Games Included", value: "3 (titles vary)" },
      { label: "Region Code", value: "Region Free" },
      { label: "Power Cable", value: "Included" },
      { label: "HDMI Cable", value: "Included" },
      { label: "Original Box", value: "No" },
      { label: "Warranty", value: "90 days seller warranty" },
    ],
    description: [
      "A complete plug-and-play bundle, ideal as a second console or a first one. Each unit is opened, dusted, has the thermal paste renewed and the fan cleaned before being reassembled and stress-tested for two hours.",
      "The console has been factory reset with all accounts removed and updated to the latest system software, so it is ready to sign in and play out of the box.",
      "Includes two wireless controllers (both refurbished with new analogue stick modules and rubber grips), power cable, HDMI cable and three disc-only games. Game titles vary by bundle — message us if you would like to know what is in stock.",
    ],
    rating: { average: 4.5, count: 587, breakdown: [401, 106, 41, 18, 21] },
    images: [
      u("photo-1486401899868-0e435ed85128"),
      u("photo-1592840496694-26d035b52b48"),
      u("photo-1606144042614-b2417e99c4e3"),
      u("photo-1607853202273-797f1c22a38e"),
    ],
  },
];

export const similarItems = [
  { title: "Polaroid Instant Camera OneStep 2 — Tested, White", price: "US $89.00", image: u("photo-1526170375885-4d8ecf77b99f") },
  { title: "Classic Round Sunglasses Gold Frame Green Lens UV400", price: "US $54.95", image: u("photo-1511499767150-a48a237f0083") },
  { title: "Slim Laptop Backpack 22L Water Resistant Navy", price: "US $42.50", image: u("photo-1553062407-98eeb64c6a62") },
  { title: "Espresso Machine Cups Set of 4 Porcelain — New", price: "US $28.99", image: u("photo-1495474472287-4d71bcdd2085") },
  { title: "Vinyl Record Lot — 12 LPs Classic Rock, VG+ Sleeves", price: "US $115.00", image: u("photo-1461360370896-922624d12aa1") },
  { title: "Wayfarer Style Sunglasses Polarized Matte Black", price: "US $38.00", image: u("photo-1572635196237-14b3f281503f") },
];

/** Look up a listing by its eBay-style item number (the URL segment). */
export const getProductByItemNumber = (itemNumber: string) =>
  products.find((p) => p.itemNumber === itemNumber);

/** Neighbouring listings, wrapping around at both ends. */
export function getNeighbours(itemNumber: string) {
  const index = products.findIndex((p) => p.itemNumber === itemNumber);
  if (index === -1) return null;
  return {
    index,
    previous: products[(index - 1 + products.length) % products.length],
    next: products[(index + 1) % products.length],
  };
}
