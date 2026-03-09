/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              ANZIL ANIME STORE — SEED DATA                      ║
 * ║         Run: node seed.js  (from the backend folder)            ║
 * ║         Or:  node seed.js --fresh  (wipe + reseed)              ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ── Models ──────────────────────────────────────────────────────────
const User     = require('./models/User');
const Category = require('./models/Category');
const Product  = require('./models/Product');
const Order    = require('./models/Order');
const Review   = require('./models/Review');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/anzilstore';
const FRESH     = process.argv.includes('--fresh');

const log   = (m) => console.log(`\x1b[36m${m}\x1b[0m`);
const ok    = (m) => console.log(`\x1b[32m✅ ${m}\x1b[0m`);
const warn  = (m) => console.log(`\x1b[33m⚠️  ${m}\x1b[0m`);
const title = (m) => console.log(`\n\x1b[35m${'═'.repeat(55)}\n  ${m}\n${'═'.repeat(55)}\x1b[0m`);

// ════════════════════════════════════════════════════════════════════
//  CATEGORIES
// ════════════════════════════════════════════════════════════════════
const CATEGORIES = [
  { name: 'Clothing',    slug: 'clothing',    icon: '👘', description: 'Hoodies, tees, jackets & cosplay wear inspired by your favorite anime.' },
  { name: 'Swords',      slug: 'swords',      icon: '⚔️',  description: 'Hand-crafted replica blades, katanas & weapon props from iconic anime series.' },
  { name: 'Figures',     slug: 'figures',     icon: '🗿', description: 'Collectible PVC & resin figures, statues and scale models.' },
  { name: 'Gadgets',     slug: 'gadgets',     icon: '🔮', description: 'LED lamps, themed tech accessories, smart gadgets & anime electronics.' },
  { name: 'Toys',        slug: 'toys',        icon: '🎮', description: 'Plushies, action figures, model kits, cards & playsets for all ages.' },
  { name: 'Accessories', slug: 'accessories', icon: '💎', description: 'Keychains, pins, wallets, bags & wearable anime accessories.' },
  { name: 'Art & Décor', slug: 'art-decor',   icon: '🖼️',  description: 'Posters, canvas prints, neon signs & room décor for anime fans.' },
  { name: 'Manga',       slug: 'manga',       icon: '📚', description: 'Original manga volumes, art books, light novels & collector editions.' },
];

// ════════════════════════════════════════════════════════════════════
//  USERS  (1 admin + 20 regular users)
// ════════════════════════════════════════════════════════════════════
const RAW_USERS = [
  { name: 'Admin User',      username: 'admin',       email: 'admin@anzil.com',        password: 'admin',    role: 'admin' },
  { name: 'Riku Yamamoto',   username: 'riku_yama',   email: 'riku@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Sakura Tanaka',   username: 'sakura_t',    email: 'sakura@mail.com',        password: 'pass1234', role: 'user' },
  { name: 'Kenji Watanabe',  username: 'kenji_w',     email: 'kenji@mail.com',         password: 'pass1234', role: 'user' },
  { name: 'Aiko Suzuki',     username: 'aiko_su',     email: 'aiko@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Hiroshi Nakamura',username: 'hiroshi_n',   email: 'hiroshi@mail.com',       password: 'pass1234', role: 'user' },
  { name: 'Yuki Shimizu',    username: 'yuki_sh',     email: 'yuki@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Takeshi Ito',     username: 'takeshi_i',   email: 'takeshi@mail.com',       password: 'pass1234', role: 'user' },
  { name: 'Mei Kobayashi',   username: 'mei_ko',      email: 'mei@mail.com',           password: 'pass1234', role: 'user' },
  { name: 'Daiki Hayashi',   username: 'daiki_h',     email: 'daiki@mail.com',         password: 'pass1234', role: 'user' },
  { name: 'Hana Kimura',     username: 'hana_ki',     email: 'hana@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Sora Matsuda',    username: 'sora_ma',     email: 'sora@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Rin Fujiwara',    username: 'rin_fu',      email: 'rin@mail.com',           password: 'pass1234', role: 'user' },
  { name: 'Kaito Ogawa',     username: 'kaito_og',    email: 'kaito@mail.com',         password: 'pass1234', role: 'user' },
  { name: 'Nao Inoue',       username: 'nao_in',      email: 'nao@mail.com',           password: 'pass1234', role: 'user' },
  { name: 'Taro Kato',       username: 'taro_ka',     email: 'taro@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Yuna Yamada',     username: 'yuna_ya',     email: 'yuna@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Kota Saito',      username: 'kota_sa',     email: 'kota@mail.com',          password: 'pass1234', role: 'user' },
  { name: 'Emi Nakata',      username: 'emi_na',      email: 'emi@mail.com',           password: 'pass1234', role: 'user' },
  { name: 'Ren Hasegawa',    username: 'ren_ha',      email: 'ren@mail.com',           password: 'pass1234', role: 'user' },
  { name: 'Ayumi Okamoto',   username: 'ayumi_ok',    email: 'ayumi@mail.com',         password: 'pass1234', role: 'user' },
];

// ════════════════════════════════════════════════════════════════════
//  PRODUCTS  (60 products across 8 categories)
// ════════════════════════════════════════════════════════════════════
// categorySlug is resolved to ObjectId before insert
const RAW_PRODUCTS = [

  // ── CLOTHING (14) ─────────────────────────────────────────────────
  {
    categorySlug: 'clothing', animeSeries: 'Demon Slayer',
    name: 'Tanjiro Water-Breathing Hoodie',
    description: 'Premium heavyweight cotton hoodie featuring the iconic Tanjiro water-breathing pattern embroidered on the back. Ribbed cuffs and hem, kangaroo pocket. Unisex sizing.',
    price: 2999, originalPrice: 3999, stock: 60,
    rating: 4.8, numReviews: 312, sold: 540,
    image: 'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?w=500',
    featured: true, trending: true, badge: 'BESTSELLER',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Demon Slayer',
    name: 'Nezuko Pink Kimono Dress',
    description: 'Flowing pastel-pink kimono-style dress inspired by Nezuko Kamado. High-quality polyester blend with cherry blossom print lining. Comes with obi sash.',
    price: 3499, originalPrice: 4500, stock: 35,
    rating: 4.7, numReviews: 189, sold: 310,
    image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=500',
    featured: true, trending: false, badge: 'NEW',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Naruto',
    name: 'Naruto Uzumaki Sage Mode Jacket',
    description: 'Zip-up bomber jacket with sage mode toad patterns on the sleeves and hidden leaf symbol on the back. Fleece interior for warmth.',
    price: 3299, originalPrice: 4200, stock: 48,
    rating: 4.6, numReviews: 254, sold: 420,
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500',
    featured: false, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'clothing', animeSeries: 'One Piece',
    name: "Luffy's Straw Hat Crew Tee",
    description: "100% cotton graphic tee featuring the full Straw Hat crew in Oda's signature style. Pre-shrunk, double-stitched, available in S–3XL.",
    price: 899, originalPrice: 1200, stock: 120,
    rating: 4.5, numReviews: 445, sold: 890,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    featured: false, trending: true, badge: 'POPULAR',
  },
  {
    categorySlug: 'clothing', animeSeries: 'My Hero Academia',
    name: 'Deku Hero Costume Hoodie',
    description: 'Detailed full-print hoodie replicating Deku\'s iconic green hero costume. Includes detachable face mask clip and embroidered "DEKU" lettering.',
    price: 2699, originalPrice: 3400, stock: 55,
    rating: 4.7, numReviews: 198, sold: 360,
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500',
    featured: true, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Attack on Titan',
    name: 'Survey Corps Cloak & Harness Set',
    description: 'Full-length Survey Corps cloak with Wings of Freedom crest + ODM gear harness replica. Perfect for conventions. Adjustable straps.',
    price: 5499, originalPrice: 7000, stock: 20,
    rating: 4.9, numReviews: 132, sold: 200,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    featured: true, trending: false, badge: 'LIMITED',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Dragon Ball Z',
    name: 'Vegeta Saiyan Armor Compression Shirt',
    description: 'Breathable compression shirt with 3D-printed Saiyan battle armor design. Moisture-wicking fabric ideal for gym workouts. "It\'s Over 9000" print on inner collar.',
    price: 1799, originalPrice: 2300, stock: 70,
    rating: 4.4, numReviews: 278, sold: 510,
    image: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=500',
    featured: false, trending: true, badge: '',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Bleach',
    name: 'Shinigami Black Shihakushō Robe',
    description: 'Authentic-style shinigami robe (shihakushō) made from lightweight cotton. Includes white obi sash and hidden pocket. Great for cosplay and casual wear.',
    price: 2199, originalPrice: 2800, stock: 40,
    rating: 4.5, numReviews: 155, sold: 270,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Jujutsu Kaisen',
    name: 'Gojo Satoru Blindfold Streetwear Set',
    description: 'Oversized hoodie + jogger set inspired by Gojo Satoru. Printed Six Eyes hexagonal pattern. Comes with a foldable blindfold-style headband.',
    price: 3799, originalPrice: 4800, stock: 30,
    rating: 4.8, numReviews: 221, sold: 380,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500',
    featured: true, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Fullmetal Alchemist',
    name: 'Edward Elric Red Longcoat',
    description: "Iconic floor-length red coat with alchemical Flamel symbol on the back. Heavy-duty polyester. Edward's exact red and black color scheme.",
    price: 4299, originalPrice: 5500, stock: 25,
    rating: 4.9, numReviews: 97, sold: 160,
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500',
    featured: false, trending: false, badge: 'RARE',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Tokyo Revengers',
    name: 'Toman Gang Embroidered Bomber Jacket',
    description: 'Black satin bomber jacket with full Tokyo Manji Gang embroidery on the back. Ribbed waist and cuffs. Gang member name patch customization available.',
    price: 3999, originalPrice: 5000, stock: 22,
    rating: 4.6, numReviews: 88, sold: 145,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500',
    featured: false, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Hunter x Hunter',
    name: 'Killua Zoldyck Skateboard Tee',
    description: 'White tee with electric blue lightning bolt print and Killua graphic. Soft ring-spun cotton. A wardrobe essential for HxH fans.',
    price: 799, originalPrice: 999, stock: 100,
    rating: 4.3, numReviews: 334, sold: 670,
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Sword Art Online',
    name: 'Kirito Black Swordsman Cape',
    description: 'Floor-length black cape modeled after Kirito\'s ALO fairy form outfit. Satin exterior, velvet interior. Includes silver clasp fastener.',
    price: 2899, originalPrice: 3600, stock: 18,
    rating: 4.5, numReviews: 73, sold: 120,
    image: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'clothing', animeSeries: 'Re:Zero',
    name: "Rem & Ram Twin Maid Dress Set",
    description: 'High-quality maid uniform set inspired by Rem and Ram from Re:Zero. Comes with apron, headpiece and ribbon accessories. Available in blue or red.',
    price: 3199, originalPrice: 4100, stock: 28,
    rating: 4.7, numReviews: 112, sold: 185,
    image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=500',
    featured: false, trending: true, badge: 'NEW',
  },

  // ── SWORDS (8) ────────────────────────────────────────────────────
  {
    categorySlug: 'swords', animeSeries: 'Demon Slayer',
    name: 'Tanjiro Black Nichirin Blade',
    description: 'Hand-forged 1045 carbon steel blade, 100cm overall length. Black oxide finish replicating Tanjiro\'s rare black Nichirin sword. Comes with wooden display stand and certificate.',
    price: 8999, originalPrice: 11000, stock: 12,
    rating: 4.9, numReviews: 87, sold: 140,
    image: 'https://images.unsplash.com/photo-1590736969596-1b1ed7db8e93?w=500',
    featured: true, trending: true, badge: 'BESTSELLER',
  },
  {
    categorySlug: 'swords', animeSeries: 'Demon Slayer',
    name: 'Rengoku Flame Hashira Nichirin Set',
    description: 'Stunning orange-gradient blade inspired by Flame Hashira Rengoku. Stainless steel, 95cm. Includes wooden sheath, stand and deluxe gift box.',
    price: 9499, originalPrice: 12000, stock: 8,
    rating: 4.8, numReviews: 64, sold: 95,
    image: 'https://images.unsplash.com/photo-1531887892754-04c20a86c5be?w=500',
    featured: true, trending: true, badge: 'LIMITED',
  },
  {
    categorySlug: 'swords', animeSeries: 'Naruto',
    name: 'Naruto Kunai & Shuriken Deluxe Set',
    description: 'Metal kunai set ×6 + shuriken ×4. Zinc alloy construction with authentic weight and balance. Includes ninja pouch carry bag.',
    price: 1599, originalPrice: 2200, stock: 45,
    rating: 4.6, numReviews: 198, sold: 390,
    image: 'https://images.unsplash.com/photo-1555597673-b21d5c935865?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'swords', animeSeries: 'Sword Art Online',
    name: "Kirito's Elucidator Dual Blade Set",
    description: 'Full-size Elucidator + Dark Repulser dual-blade replica set. Stainless steel blades, ABS handles. Total length 104cm each. Wall-mount included.',
    price: 14999, originalPrice: 18000, stock: 6,
    rating: 4.9, numReviews: 44, sold: 62,
    image: 'https://images.unsplash.com/photo-1567427018141-0584cfcbf1b8?w=500',
    featured: true, trending: false, badge: 'RARE',
  },
  {
    categorySlug: 'swords', animeSeries: 'Bleach',
    name: "Ichigo's Tensa Zangetsu Bankai Sword",
    description: 'Massive Tensa Zangetsu replica at 130cm. High-carbon stainless steel, wrapped leather handle, chain ring attached. Premium carrying bag included.',
    price: 11500, originalPrice: 14000, stock: 9,
    rating: 4.8, numReviews: 55, sold: 80,
    image: 'https://images.unsplash.com/photo-1614294148960-9aa740632a87?w=500',
    featured: false, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'swords', animeSeries: 'Fullmetal Alchemist',
    name: 'Roy Mustang Ignition Gloves + Sword Combo',
    description: 'Replica set: Flame Alchemist white ignition gloves (fabric, non-functional) + decorative military saber. Display box with FMA insignia.',
    price: 4800, originalPrice: 6000, stock: 15,
    rating: 4.5, numReviews: 38, sold: 55,
    image: 'https://images.unsplash.com/photo-1566041510639-8d95a2490bfb?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'swords', animeSeries: 'Jujutsu Kaisen',
    name: 'Toji Fushiguro Playful Cloud Flail',
    description: 'Replica of Toji\'s three-sectioned chain flail. High-density ABS segments, stainless steel chain links. 95cm extended. Safety cap included.',
    price: 5999, originalPrice: 7500, stock: 10,
    rating: 4.7, numReviews: 29, sold: 42,
    image: 'https://images.unsplash.com/photo-1612965607446-25e1ef880e43?w=500',
    featured: false, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'swords', animeSeries: 'Dragon Ball Z',
    name: 'Trunks Future Sword with Scabbard',
    description: 'Full-size replica of Future Trunks\' legendary sword. 440 stainless steel, cord-wrapped handle. Red scabbard with gold accents. 105cm total.',
    price: 7500, originalPrice: 9200, stock: 11,
    rating: 4.6, numReviews: 47, sold: 70,
    image: 'https://images.unsplash.com/photo-1560680641-e7c9c96f3ebb?w=500',
    featured: false, trending: false, badge: '',
  },

  // ── FIGURES (12) ──────────────────────────────────────────────────
  {
    categorySlug: 'figures', animeSeries: 'Attack on Titan',
    name: 'Levi Ackerman 1/6 Scale Figure — Battle Pose',
    description: 'Exquisitely detailed 1/6 scale Levi Ackerman in ODM gear battle stance. Hand-painted PVC. 32cm tall with illuminated base. Limited edition of 2000.',
    price: 12500, originalPrice: 15000, stock: 7,
    rating: 4.9, numReviews: 203, sold: 320,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: true, trending: true, badge: 'LIMITED',
  },
  {
    categorySlug: 'figures', animeSeries: 'Dragon Ball Z',
    name: 'Super Saiyan Goku Kamehameha Figure',
    description: 'Dynamic 1/8 scale SSJ Goku mid-Kamehameha. LED-lit energy beam effect, rotating display base. High-detail PVC paint work with resin inserts.',
    price: 8900, originalPrice: 11000, stock: 14,
    rating: 4.8, numReviews: 178, sold: 280,
    image: 'https://images.unsplash.com/photo-1560680641-e7c9c96f3ebb?w=500',
    featured: true, trending: true, badge: 'BESTSELLER',
  },
  {
    categorySlug: 'figures', animeSeries: 'Evangelion',
    name: 'EVA Unit-01 Master Grade Model Kit',
    description: '1/6 scale Eva Unit-01 with interchangeable parts: progressive knife, pallet rifle, umbilical cable. 45cm assembled. LED eyes. Museum-quality finish.',
    price: 16800, originalPrice: 20000, stock: 4,
    rating: 4.9, numReviews: 56, sold: 80,
    image: 'https://images.unsplash.com/photo-1575364289537-a6f1f7e44a85?w=500',
    featured: true, trending: false, badge: 'RARE',
  },
  {
    categorySlug: 'figures', animeSeries: 'Naruto',
    name: 'Naruto vs Sasuke Final Valley Diorama',
    description: 'Epic 2-figure diorama of Naruto and Sasuke at Final Valley. 1/10 scale, 28cm wide. Detailed water/rock base, dynamic battle poses. Collectors box.',
    price: 11200, originalPrice: 14000, stock: 9,
    rating: 4.9, numReviews: 94, sold: 135,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: true, trending: false, badge: 'LIMITED',
  },
  {
    categorySlug: 'figures', animeSeries: 'One Piece',
    name: 'Luffy Gear 5 Joy Boy Figure',
    description: 'First-ever Gear 5 Luffy figure capturing the liberation warrior look. White hair, giant cartoon fist effect. 1/8 scale, 24cm. PVC + ABS.',
    price: 7800, originalPrice: 9500, stock: 18,
    rating: 4.8, numReviews: 145, sold: 220,
    image: 'https://images.unsplash.com/photo-1531259736756-6caccf485f24?w=500',
    featured: true, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'figures', animeSeries: 'My Hero Academia',
    name: 'All Might — United States of Smash Figure',
    description: 'Massive 1/6 scale All Might at his peak power. 38cm, built-in LED for glowing eye effect. Includes alternate muscular and emaciated forms.',
    price: 9900, originalPrice: 12500, stock: 11,
    rating: 4.7, numReviews: 88, sold: 130,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'figures', animeSeries: 'Demon Slayer',
    name: 'Tanjiro & Nezuko Sibling Bond Statue',
    description: 'Heartwarming 2-piece figure set showing Tanjiro carrying Nezuko in her bamboo box. Delicate hand-painted detail. 1/10 scale, 20cm. Gift box included.',
    price: 6500, originalPrice: 8000, stock: 22,
    rating: 4.8, numReviews: 167, sold: 260,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: true, badge: '',
  },
  {
    categorySlug: 'figures', animeSeries: 'Jujutsu Kaisen',
    name: 'Sukuna King of Curses Throne Figure',
    description: 'Menacing Sukuna seated on his bone throne. 1/8 scale, 22cm. Four arms, tattoo markings, glowing red eyes (LED). Extremely detailed resin cast.',
    price: 8200, originalPrice: 10000, stock: 10,
    rating: 4.8, numReviews: 72, sold: 105,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: false, badge: 'HOT',
  },
  {
    categorySlug: 'figures', animeSeries: 'Sword Art Online',
    name: 'Asuna The Flash Battle Figure',
    description: 'Asuna in mid-rapier-thrust pose wearing Knights of the Blood outfit. 1/8 scale, 26cm. Wind-effect hair and cape. Rapier pierces dynamic clear-acrylic effect.',
    price: 7100, originalPrice: 8800, stock: 13,
    rating: 4.6, numReviews: 55, sold: 82,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'figures', animeSeries: 'Hunter x Hunter',
    name: 'Gon & Killua Best Friends Statue',
    description: 'Adorable dual figure of young Gon and Killua in casual poses. 1/10 scale, 18cm wide. Pastel-painted PVC, star-pattern base.',
    price: 5400, originalPrice: 6800, stock: 28,
    rating: 4.7, numReviews: 99, sold: 155,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'figures', animeSeries: 'Re:Zero',
    name: 'Emilia Crystal Rose 1/7 Figure',
    description: 'Elegant Emilia in her white spirit dress surrounded by ice rose effects. 1/7 scale, 30cm. Hand-painted pastel shading with frosted clear ice parts.',
    price: 9300, originalPrice: 11500, stock: 8,
    rating: 4.8, numReviews: 61, sold: 90,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: false, badge: 'NEW',
  },
  {
    categorySlug: 'figures', animeSeries: 'Fullmetal Alchemist',
    name: 'Edward & Alphonse Elric Brotherhood Set',
    description: 'Brother duo in iconic poses: Ed with automail arm raised, Al in full armor. 1/8 scale, matching bases that connect. Highly detailed paint and sculpt.',
    price: 10400, originalPrice: 13000, stock: 6,
    rating: 4.9, numReviews: 48, sold: 70,
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500',
    featured: false, trending: false, badge: 'LIMITED',
  },

  // ── GADGETS (7) ───────────────────────────────────────────────────
  {
    categorySlug: 'gadgets', animeSeries: 'Naruto',
    name: 'Konoha Leaf Village Neon Sign',
    description: 'Hand-bent neon LED sign in the Leaf Village symbol. 30×30cm, USB powered, 8 colour modes with remote. Perfect for gaming setups and bedrooms.',
    price: 3500, originalPrice: 4500, stock: 32,
    rating: 4.7, numReviews: 145, sold: 240,
    image: 'https://images.unsplash.com/photo-1518051870910-a46e30d9db16?w=500',
    featured: true, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'gadgets', animeSeries: 'Dragon Ball Z',
    name: 'Dragon Radar Working Prop Replica',
    description: 'Functional Dragon Radar prop with Bluetooth speaker inside. Plays DBZ BGM, lights up orange when "detecting" nearby Bluetooth devices. USB-C charging.',
    price: 2799, originalPrice: 3500, stock: 25,
    rating: 4.5, numReviews: 88, sold: 140,
    image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500',
    featured: false, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'gadgets', animeSeries: 'Naruto',
    name: 'Sharingan Eye RGB LED Lamp',
    description: 'Laser-engraved Sharingan crystal lamp on wooden base. 16 RGB colours, touch control, USB powered. 3 tomoe and Mangekyō versions available.',
    price: 1999, originalPrice: 2600, stock: 50,
    rating: 4.6, numReviews: 212, sold: 380,
    image: 'https://images.unsplash.com/photo-1518051870910-a46e30d9db16?w=500',
    featured: false, trending: true, badge: 'POPULAR',
  },
  {
    categorySlug: 'gadgets', animeSeries: 'One Piece',
    name: "Thousand Sunny Ship Bluetooth Speaker",
    description: 'Detailed Thousand Sunny ship replica with 360° Bluetooth speaker hidden in the hull. 10W output, 12hr battery, LED Jolly Roger flag lamp.',
    price: 4200, originalPrice: 5500, stock: 18,
    rating: 4.8, numReviews: 67, sold: 100,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    featured: true, trending: false, badge: 'LIMITED',
  },
  {
    categorySlug: 'gadgets', animeSeries: 'Mixed',
    name: 'Anime XL RGB Gaming Desk Mat',
    description: 'Extra-large 90×40cm anime collage desk pad featuring 20+ iconic characters. Anti-slip rubber base, stitched edges, waterproof surface.',
    price: 999, originalPrice: 1400, stock: 85,
    rating: 4.4, numReviews: 398, sold: 720,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500',
    featured: false, trending: true, badge: 'POPULAR',
  },
  {
    categorySlug: 'gadgets', animeSeries: 'Demon Slayer',
    name: 'Wisteria Aroma Diffuser — Hashira Edition',
    description: 'Ultrasonic aroma diffuser shaped like a demon-slayer wisteria flower. 7 LED colours, 4 timer settings, 300ml tank. Includes 3 wisteria-scented oil sachets.',
    price: 2200, originalPrice: 2900, stock: 40,
    rating: 4.5, numReviews: 75, sold: 118,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=500',
    featured: false, trending: false, badge: 'NEW',
  },
  {
    categorySlug: 'gadgets', animeSeries: 'My Hero Academia',
    name: 'All For One Quirk Smartwatch Band',
    description: 'Silicone smartwatch band compatible with Apple Watch / Samsung Galaxy. Six interchangeable MHA hero designs. Stainless steel buckle.',
    price: 699, originalPrice: 999, stock: 65,
    rating: 4.2, numReviews: 143, sold: 255,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    featured: false, trending: false, badge: '',
  },

  // ── TOYS (8) ──────────────────────────────────────────────────────
  {
    categorySlug: 'toys', animeSeries: 'Pokemon',
    name: 'Pikachu Giant Plush XL — 50cm',
    description: 'Super-soft 50cm Pikachu plush with embroidered face and satin cheeks. Machine washable. Comes in gift box. The most huggable thing in the universe.',
    price: 1499, originalPrice: 2000, stock: 70,
    rating: 4.9, numReviews: 512, sold: 1040,
    image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=500',
    featured: true, trending: true, badge: 'BESTSELLER',
  },
  {
    categorySlug: 'toys', animeSeries: 'Pokemon',
    name: 'Snorlax Bean Bag Chair Plush',
    description: "Life-size Snorlax floor pillow/bean bag. 90cm long, filled with memory foam beads. Zip cover removable for washing. The world's comfiest seat.",
    price: 7999, originalPrice: 10000, stock: 12,
    rating: 4.8, numReviews: 189, sold: 290,
    image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=500',
    featured: true, trending: true, badge: 'LIMITED',
  },
  {
    categorySlug: 'toys', animeSeries: 'My Hero Academia',
    name: 'MHA Hero Action Figure Set — Class 1-A',
    description: '10-piece articulated action figure set featuring Deku, Bakugo, Todoroki, Uraraka and 6 more. 10cm each, with accessories and display stand.',
    price: 4500, originalPrice: 5800, stock: 35,
    rating: 4.7, numReviews: 134, sold: 210,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=500',
    featured: false, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'toys', animeSeries: 'Naruto',
    name: 'Naruto Nendoroid — Sage Mode',
    description: 'Official-style Nendoroid figure of Naruto in Sage Mode. Interchangeable face plates ×3, Rasengan effect part, mini frog companion. 10cm.',
    price: 3200, originalPrice: 4000, stock: 28,
    rating: 4.8, numReviews: 98, sold: 155,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'toys', animeSeries: 'Dragon Ball Z',
    name: 'Dragon Ball Set — All 7 Star Balls',
    description: 'Full set of all 7 Dragon Balls. Transparent resin spheres, 7cm diameter each. Gold star markings, display stand included. They glow under UV light!',
    price: 2499, originalPrice: 3200, stock: 55,
    rating: 4.9, numReviews: 323, sold: 610,
    image: 'https://images.unsplash.com/photo-1560680641-e7c9c96f3ebb?w=500',
    featured: true, trending: true, badge: 'POPULAR',
  },
  {
    categorySlug: 'toys', animeSeries: 'Demon Slayer',
    name: 'Hashira Trading Figure Box — 9 Figures',
    description: 'Blind box set containing all 9 Hashira chibi figures. 6cm each, interchangeable bases. Collect them all! Includes ultra-rare Yoriichi secret figure.',
    price: 3800, originalPrice: 4800, stock: 22,
    rating: 4.8, numReviews: 77, sold: 120,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=500',
    featured: false, trending: true, badge: 'HOT',
  },
  {
    categorySlug: 'toys', animeSeries: 'One Piece',
    name: 'Wanted Poster Card Game — Grand Line Edition',
    description: '150-card Wanted Poster card game featuring OP characters. Strategy card game for 2–6 players. Includes rulebook in English and Japanese.',
    price: 1299, originalPrice: 1800, stock: 48,
    rating: 4.5, numReviews: 88, sold: 140,
    image: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'toys', animeSeries: 'Attack on Titan',
    name: 'Colossal Titan Soft Plush — 40cm',
    description: 'Surprisingly cute Colossal Titan plush. 40cm, steam-effect tufts, exposed muscle design softened into a cuddly form. A bizarre yet loveable collectible.',
    price: 1899, originalPrice: 2400, stock: 33,
    rating: 4.6, numReviews: 104, sold: 168,
    image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=500',
    featured: false, trending: false, badge: 'NEW',
  },

  // ── ACCESSORIES (6) ───────────────────────────────────────────────
  {
    categorySlug: 'accessories', animeSeries: 'Mixed',
    name: 'Anime Enamel Pin Mega Pack — 30 Pins',
    description: '30-piece hard enamel pin set covering Naruto, One Piece, DBZ, MHA, Bleach and more. Gold plating, rubber backings. Gift tin included.',
    price: 1499, originalPrice: 2000, stock: 60,
    rating: 4.6, numReviews: 234, sold: 440,
    image: 'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=500',
    featured: false, trending: true, badge: 'POPULAR',
  },
  {
    categorySlug: 'accessories', animeSeries: 'Jujutsu Kaisen',
    name: 'Gojo Infinity Stainless Steel Ring',
    description: 'Polished stainless steel ring engraved with "Infinity" in Japanese kanji. Available in sizes 5–14. Hypoallergenic, tarnish-free. Ships with velvet pouch.',
    price: 799, originalPrice: 1100, stock: 90,
    rating: 4.5, numReviews: 188, sold: 350,
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'accessories', animeSeries: 'Demon Slayer',
    name: 'Nichirin Sword Keychain Set — All Hashira',
    description: '9-piece mini Nichirin sword keychain set — one for each Hashira colour. Metal with enamel colour fill, 8cm each. Display card included.',
    price: 999, originalPrice: 1400, stock: 75,
    rating: 4.7, numReviews: 302, sold: 580,
    image: 'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=500',
    featured: true, trending: true, badge: 'BESTSELLER',
  },
  {
    categorySlug: 'accessories', animeSeries: 'One Piece',
    name: "Nami's Clima-Tact Umbrella",
    description: "Collapsible 95cm umbrella styled as Nami's Clima-Tact staff. Wind-resistant fibreglass frame, 8-panel Straw Hat crew print canopy.",
    price: 1299, originalPrice: 1700, stock: 42,
    rating: 4.4, numReviews: 95, sold: 158,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    featured: false, trending: false, badge: '',
  },
  {
    categorySlug: 'accessories', animeSeries: 'Hunter x Hunter',
    name: 'Nen Aura Canvas Backpack',
    description: 'Waterproof 30L backpack with glow-in-the-dark Nen aura print. Padded laptop compartment (up to 15"), USB charging port, HxH badge set included.',
    price: 2299, originalPrice: 3000, stock: 37,
    rating: 4.6, numReviews: 112, sold: 185,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
    featured: false, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'accessories', animeSeries: 'Attack on Titan',
    name: 'Wings of Freedom Leather Wallet',
    description: 'Genuine leather bifold wallet with embossed Wings of Freedom crest. 6 card slots, coin pocket, ID window. Dark brown.',
    price: 1599, originalPrice: 2100, stock: 55,
    rating: 4.5, numReviews: 143, sold: 240,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500',
    featured: false, trending: false, badge: '',
  },

  // ── ART & DÉCOR (3) ───────────────────────────────────────────────
  {
    categorySlug: 'art-decor', animeSeries: 'Mixed',
    name: 'Anime Legends Canvas Wall Art Set — 6 Panels',
    description: '6-panel canvas print set featuring iconic moments from 6 different anime. Each panel 40×60cm. Stretched on pine frame, ready to hang. UV-resistant inks.',
    price: 4999, originalPrice: 6500, stock: 28,
    rating: 4.7, numReviews: 88, sold: 135,
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=500',
    featured: true, trending: false, badge: 'POPULAR',
  },
  {
    categorySlug: 'art-decor', animeSeries: 'Naruto',
    name: 'Konoha Village Moonlight Neon Poster',
    description: 'A2-size illuminated neon-effect poster of Konoha village at night with Hokage Monument. LED backlight frame included. Dimmable controller.',
    price: 2999, originalPrice: 3800, stock: 20,
    rating: 4.6, numReviews: 55, sold: 85,
    image: 'https://images.unsplash.com/photo-1518051870910-a46e30d9db16?w=500',
    featured: false, trending: true, badge: 'NEW',
  },
  {
    categorySlug: 'art-decor', animeSeries: 'One Piece',
    name: 'Grand Line Map Vintage Poster — A1 Size',
    description: 'Aged-paper style A1 (84×59cm) Grand Line world map from One Piece. Includes all islands, currents and sea routes. Great for framing.',
    price: 1299, originalPrice: 1700, stock: 45,
    rating: 4.5, numReviews: 74, sold: 118,
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=500',
    featured: false, trending: false, badge: '',
  },

  // ── MANGA (2) ─────────────────────────────────────────────────────
  {
    categorySlug: 'manga', animeSeries: 'Demon Slayer',
    name: 'Demon Slayer Manga Box Set — Vol 1–23 Complete',
    description: 'Complete Kimetsu no Yaiba manga series, all 23 volumes in premium slip case. English translation. Includes exclusive Tanjiro art card.',
    price: 8999, originalPrice: 11500, stock: 15,
    rating: 4.9, numReviews: 213, sold: 330,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
    featured: true, trending: true, badge: 'BESTSELLER',
  },
  {
    categorySlug: 'manga', animeSeries: 'One Piece',
    name: 'One Piece Vivre Card Databook Vol 1',
    description: 'Official Vivre Card databook with in-universe crew cards, lore, stats and navigator profiles. Hardcover, 220 pages, full colour throughout.',
    price: 1999, originalPrice: 2500, stock: 30,
    rating: 4.7, numReviews: 89, sold: 145,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
    featured: false, trending: false, badge: 'NEW',
  },
];

// ════════════════════════════════════════════════════════════════════
//  REVIEW TEMPLATES
// ════════════════════════════════════════════════════════════════════
const REVIEW_POOL = [
  { rating: 5, title: 'Absolutely love it!',         comment: 'This exceeded every expectation. The quality is outstanding and it arrived super fast. Already showing it off to all my friends!' },
  { rating: 5, title: 'Perfect gift!',               comment: 'Bought this as a birthday gift and the recipient was over the moon. Packaging was beautiful and the product is top-tier.' },
  { rating: 5, title: 'Worth every rupee',           comment: 'I was skeptical about the price at first, but the moment I unboxed it I knew it was worth it. Flawless quality.' },
  { rating: 4, title: 'Really impressed overall',    comment: 'Great product, exactly as described. Shipping was a bit slow but the item itself is excellent. Would buy again.' },
  { rating: 5, title: 'Stunning piece!',             comment: 'The attention to detail is incredible. You can tell real care went into making this. 10/10 recommend to any anime fan.' },
  { rating: 4, title: 'Solid buy',                   comment: 'Good quality, looks great on my shelf. Minor paint imperfection in one spot but nothing major. Very happy overall.' },
  { rating: 5, title: 'Better than expected!',       comment: 'Honestly this blew me away. The photos do not do it justice — in person it looks so much better. Fast delivery too.' },
  { rating: 3, title: 'Decent but not perfect',      comment: 'Average quality for the price. The design is accurate but the finish could be better. Still functional and looks okay.' },
  { rating: 5, title: 'My favourite purchase!',      comment: 'I have bought from many anime stores but Anzil never disappoints. This is now the pride of my collection.' },
  { rating: 4, title: 'Great quality',               comment: 'The craftsmanship is really good. Fits perfectly and looks exactly like it does in the anime. Happy customer!' },
  { rating: 5, title: 'Obsessed with this!',         comment: 'Ordered this on a whim and now I cannot imagine life without it. Already planning my next order from Anzil!' },
  { rating: 4, title: 'Good product',                comment: 'Does what it says on the tin. Well made, comfortable, and ships in nice packaging. Will be back for more.' },
  { rating: 5, title: 'Museum quality',              comment: 'I collect figures professionally and this rivals anything from official manufacturers. Genuinely impressive.' },
  { rating: 2, title: 'Not quite what I expected',   comment: 'The colours are slightly different from the photos. Product is okay but I expected better for the price. Meh.' },
  { rating: 5, title: 'Instant classic',             comment: 'The moment I saw this I knew it belonged in my collection. It captures the character perfectly. No regrets!' },
  { rating: 4, title: 'Very nice!',                  comment: 'Looks fantastic and great quality. My only complaint is it took a week longer than expected to arrive, but worth the wait.' },
  { rating: 5, title: 'Gifted to my sibling',        comment: 'My sibling screamed when they saw this. Complete perfection. Anzil packaging is always so professional too.' },
  { rating: 5, title: 'As a true fan, I approve',    comment: 'I have seen every episode multiple times and this is as accurate as it gets. The detail is spot on. Top marks.' },
  { rating: 4, title: 'Happy with purchase',         comment: 'Good quality item. Exactly matches the listing. Could use a little more padding in the packaging but overall 4 stars.' },
  { rating: 3, title: 'Average experience',          comment: 'The product is fine but nothing spectacular. I have seen better quality elsewhere for a similar price. Delivery was good.' },
];

// ════════════════════════════════════════════════════════════════════
//  SEED FUNCTION
// ════════════════════════════════════════════════════════════════════
async function seed() {
  await mongoose.connect(MONGO_URI);
  title('ANZIL STORE — SEED SCRIPT');
  log(`MongoDB connected: ${MONGO_URI}`);

  if (FRESH) {
    warn('--fresh flag detected. Wiping existing data...');
    await Promise.all([
      User.deleteMany({}), Category.deleteMany({}),
      Product.deleteMany({}), Order.deleteMany({}), Review.deleteMany({})
    ]);
    ok('Database cleared');
  }

  // ── 1. Users ───────────────────────────────────────────────────────
  title('Seeding Users');
  const insertedUsers = [];
  for (const u of RAW_USERS) {
    const exists = await User.findOne({ username: u.username });
    if (exists) { warn(`User ${u.username} already exists, skipping`); insertedUsers.push(exists); continue; }
    const hash = await bcrypt.hash(u.password, 10);
    const created = await User.create({ ...u, password: hash });
    insertedUsers.push(created);
    log(`  + ${created.name} (${created.role})`);
  }
  ok(`${insertedUsers.length} users ready`);

  // ── 2. Categories ─────────────────────────────────────────────────
  title('Seeding Categories');
  const catMap = {};
  for (const c of CATEGORIES) {
    let cat = await Category.findOne({ slug: c.slug });
    if (!cat) { cat = await Category.create(c); log(`  + ${cat.icon} ${cat.name}`); }
    catMap[c.slug] = cat._id;
  }
  ok(`${Object.keys(catMap).length} categories ready`);

  // ── 3. Products ───────────────────────────────────────────────────
  title('Seeding Products');
  const insertedProducts = [];
  for (const p of RAW_PRODUCTS) {
    const exists = await Product.findOne({ name: p.name });
    if (exists) { warn(`"${p.name}" already exists, skipping`); insertedProducts.push(exists); continue; }
    const { categorySlug, ...rest } = p;
    const created = await Product.create({ ...rest, category: catMap[categorySlug] });
    insertedProducts.push(created);
    log(`  + ${created.name}`);
  }
  ok(`${insertedProducts.length} products ready`);

  // ── 4. Reviews (3–5 per product) ─────────────────────────────────
  title('Seeding Reviews');
  const regularUsers = insertedUsers.filter(u => u.role === 'user');
  let reviewCount = 0;

  for (const product of insertedProducts) {
    const existingReviews = await Review.countDocuments({ product: product._id });
    if (existingReviews > 0) { warn(`Reviews for "${product.name}" exist, skipping`); continue; }

    const count = 3 + Math.floor(Math.random() * 3); // 3–5 reviews
    const shuffledUsers = [...regularUsers].sort(() => Math.random() - 0.5);
    const reviewRatings = [];

    for (let i = 0; i < Math.min(count, shuffledUsers.length); i++) {
      const template = REVIEW_POOL[Math.floor(Math.random() * REVIEW_POOL.length)];
      await Review.create({
        user: shuffledUsers[i]._id,
        product: product._id,
        rating: template.rating,
        title: template.title,
        comment: template.comment,
        createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 180)
      });
      reviewRatings.push(template.rating);
      reviewCount++;
    }

    // Update product average rating
    const avg = (reviewRatings.reduce((a,b) => a+b, 0) / reviewRatings.length).toFixed(1);
    await Product.findByIdAndUpdate(product._id, { rating: parseFloat(avg), numReviews: reviewRatings.length });
  }
  ok(`${reviewCount} reviews seeded`);

  // ── 5. Orders (40 realistic orders) ──────────────────────────────
  title('Seeding Orders');
  const existingOrderCount = await Order.countDocuments();
  if (existingOrderCount > 0) {
    warn(`${existingOrderCount} orders already exist, skipping order seed`);
  } else {
    const statuses = ['processing','processing','shipped','shipped','delivered','delivered','delivered','cancelled'];
    const payMethods = ['COD','COD','UPI','Card'];
    const cities = ['Mumbai','Delhi','Bengaluru','Chennai','Hyderabad','Pune','Kolkata','Kochi','Jaipur','Ahmedabad'];
    const states = ['Maharashtra','Delhi','Karnataka','Tamil Nadu','Telangana','Maharashtra','West Bengal','Kerala','Rajasthan','Gujarat'];

    for (let i = 0; i < 40; i++) {
      const user = regularUsers[Math.floor(Math.random() * regularUsers.length)];
      const numItems = 1 + Math.floor(Math.random() * 3);
      const shuffledProds = [...insertedProducts].sort(() => Math.random() - 0.5).slice(0, numItems);

      const items = shuffledProds.map(p => ({
        product: p._id,
        name: p.name,
        image: p.image,
        price: p.price,
        quantity: 1 + Math.floor(Math.random() * 2)
      }));

      const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
      const shipping = subtotal > 999 ? 0 : 99;
      const tax = Math.round(subtotal * 0.18);
      const total = subtotal + shipping + tax;

      const cityIdx = Math.floor(Math.random() * cities.length);
      const daysAgo = Math.floor(Math.random() * 120);

      await Order.create({
        user: user._id,
        items,
        shippingAddress: {
          name: user.name,
          email: user.email,
          phone: `+91 ${Math.floor(7000000000 + Math.random() * 2999999999)}`,
          street: `${Math.floor(1 + Math.random() * 200)}, Anime Lane`,
          city: cities[cityIdx],
          state: states[cityIdx],
          zipCode: `${Math.floor(100000 + Math.random() * 899999)}`,
          country: 'India'
        },
        paymentMethod: payMethods[Math.floor(Math.random() * payMethods.length)],
        paymentStatus: Math.random() > 0.15 ? 'paid' : 'pending',
        orderStatus: statuses[Math.floor(Math.random() * statuses.length)],
        subtotal, shipping, tax, total,
        createdAt: new Date(Date.now() - daysAgo * 86400000)
      });
    }
    ok('40 orders seeded');
  }

  // ── Summary ───────────────────────────────────────────────────────
  title('🎉 SEED COMPLETE — SUMMARY');
  const [uC, catC, pC, oC, rC] = await Promise.all([
    User.countDocuments(), Category.countDocuments(),
    Product.countDocuments(), Order.countDocuments(), Review.countDocuments()
  ]);

  console.log(`
  ╔══════════════════════════════════════════════════╗
  ║           DATABASE NOW CONTAINS                  ║
  ╠══════════════════════════════════════════════════╣
  ║  👥  Users      :  ${String(uC).padEnd(28)}║
  ║  🏷️   Categories :  ${String(catC).padEnd(28)}║
  ║  📦  Products   :  ${String(pC).padEnd(28)}║
  ║  🛒  Orders     :  ${String(oC).padEnd(28)}║
  ║  ⭐  Reviews    :  ${String(rC).padEnd(28)}║
  ╠══════════════════════════════════════════════════╣
  ║  🔐  Admin Login                                 ║
  ║      username : admin                            ║
  ║      password : admin                            ║
  ╚══════════════════════════════════════════════════╝
  `);

  await mongoose.disconnect();
  log('MongoDB disconnected. Happy selling! ⚡');
  process.exit(0);
}

seed().catch(err => {
  console.error('\x1b[31m❌ Seed failed:\x1b[0m', err.message);
  process.exit(1);
});
