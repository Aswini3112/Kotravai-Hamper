require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
// Force Google DNS for MongoDB Atlas SRV lookup
require('dns').setDefaultResultOrder('ipv4first');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');

const categories = [
  { name: 'Eco-Friendly Hampers', slug: 'eco-hampers', description: 'Sustainable hampers crafted from eco-friendly materials.', icon: '🌿', sortOrder: 1 },
  { name: 'Employee Welcome Kits', slug: 'welcome-kits', description: 'Curated welcome kits for new employees.', icon: '👜', sortOrder: 2 },
  { name: 'Executive Gifts', slug: 'executive', description: 'Premium executive gift selections.', icon: '✨', sortOrder: 3 },
  { name: 'Sustainable Stationery', slug: 'stationery', description: 'Eco-friendly stationery and desk accessories.', icon: '📓', sortOrder: 4 },
  { name: 'Personalised Accessories', slug: 'accessories', description: 'Personalised accessories and lifestyle products.', icon: '🎁', sortOrder: 5 },
  { name: 'Festive Collections', slug: 'festive', description: 'Seasonal and festive gift collections.', icon: '🪔', sortOrder: 6 },
];

const getProductData = (categoryMap) => [
  {
    name: 'Bamboo Wellness Kit',
    description: 'A premium wellness kit featuring a bamboo travel mug, wooden comb, neem face wash, and an organic cotton pouch. Perfect for eco-conscious employees.',
    category: categoryMap['eco-hampers'],
    basePrice: 850,
    minimumQuantity: 25,
    stockQuantity: 240,
    image: 'https://images.unsplash.com/photo-1556228578-626de57dbe79?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1556228578-626de57dbe79?w=600&q=80'],
    tags: ['bamboo', 'wellness', 'eco', 'popular'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: false, fairTrade: false },
    orderCount: 92,
  },
  {
    name: 'Artisan Seed Paper Notebook',
    description: 'Handcrafted notebook with seed-embedded paper cover. When planted, the cover grows wildflowers. 100 recycled pages, lay-flat binding.',
    category: categoryMap['stationery'],
    basePrice: 320,
    minimumQuantity: 50,
    stockQuantity: 580,
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80'],
    tags: ['stationery', 'sustainable', 'unique'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: false, fairTrade: false },
    orderCount: 87,
  },
  {
    name: 'Copper Infused Sipper Bottle',
    description: 'Premium 750ml copper-lined stainless steel water bottle. Ayurvedic copper benefits in a sleek modern design. Includes gift box.',
    category: categoryMap['accessories'],
    basePrice: 695,
    minimumQuantity: 30,
    stockQuantity: 180,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'],
    tags: ['bottle', 'copper', 'premium', 'bestseller'],
    sustainability: { ecofriendly: false, recyclable: true, carbonNeutral: false, fairTrade: false },
    orderCount: 95,
  },
  {
    name: 'Premium Welcome Hamper Box',
    description: 'Curated welcome kit for new employees: organic tea assortment, bamboo pen, seed paper notepad, desktop succulent plant, and jute tote bag.',
    category: categoryMap['welcome-kits'],
    basePrice: 1150,
    minimumQuantity: 20,
    stockQuantity: 95,
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80'],
    tags: ['welcome', 'hamper', 'popular', 'featured'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: false, fairTrade: true },
    orderCount: 98,
  },
  {
    name: 'Executive Leather Journal Set',
    description: 'Handcrafted vegetable-tanned leather journal with recycled paper pages, matching pen, and desk organiser set in a premium gift box.',
    category: categoryMap['executive'],
    basePrice: 1850,
    minimumQuantity: 10,
    stockQuantity: 60,
    image: 'https://images.unsplash.com/photo-1544816565-aa8c1166648f?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1544816565-aa8c1166648f?w=600&q=80'],
    tags: ['executive', 'premium', 'leather', 'journal'],
    sustainability: { ecofriendly: false, recyclable: true, carbonNeutral: false, fairTrade: false },
    orderCount: 82,
  },
  {
    name: 'Diwali Eco Hamper Collection',
    description: 'Festive hamper with handmade clay diyas, organic dry fruits, beeswax candles, and artisan-made gift boxes. Perfect for Diwali gifting.',
    category: categoryMap['festive'],
    basePrice: 980,
    minimumQuantity: 50,
    stockQuantity: 400,
    image: 'https://images.unsplash.com/photo-1604076913837-52ab5629fba9?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1604076913837-52ab5629fba9?w=600&q=80'],
    tags: ['festive', 'diwali', 'seasonal', 'popular'],
    sustainability: { ecofriendly: true, recyclable: false, carbonNeutral: false, fairTrade: true },
    orderCount: 90,
  },
  {
    name: 'Organic Cotton Tote & Stationery Set',
    description: 'Natural undyed cotton tote with 3 recycled paper notebooks, eco-pens, and a linen pencil case. Minimal, elegant, sustainable.',
    category: categoryMap['stationery'],
    basePrice: 550,
    minimumQuantity: 50,
    stockQuantity: 320,
    image: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&q=80'],
    tags: ['tote', 'stationery', 'organic', 'minimal'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: false, fairTrade: true },
    orderCount: 75,
  },
  {
    name: 'Handmade Ceramic Mug Set',
    description: 'Set of two artisan-thrown ceramic mugs in natural terracotta glaze. Each piece is unique. Presented in a reusable wooden crate.',
    category: categoryMap['accessories'],
    basePrice: 780,
    minimumQuantity: 20,
    stockQuantity: 140,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80'],
    tags: ['ceramic', 'mug', 'artisan', 'handmade'],
    sustainability: { ecofriendly: true, recyclable: false, carbonNeutral: false, fairTrade: true },
    orderCount: 85,
  },
  {
    name: 'Jute Executive Bag',
    description: 'Professional laptop bag crafted from premium jute with cotton lining. Features 15" laptop sleeve, multiple pockets, and magnetic closure.',
    category: categoryMap['executive'],
    basePrice: 1400,
    minimumQuantity: 15,
    stockQuantity: 75,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80'],
    tags: ['bag', 'jute', 'executive', 'professional'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: false, fairTrade: false },
    orderCount: 78,
  },
  {
    name: 'Seed Bomb Gifting Set',
    description: 'Artisan seed bombs in 5 varieties – wildflowers, herbs, and native trees. Comes in handcrafted terracotta planter. A truly living gift.',
    category: categoryMap['eco-hampers'],
    basePrice: 450,
    minimumQuantity: 50,
    stockQuantity: 500,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80'],
    tags: ['seeds', 'plants', 'unique', 'eco'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: true, fairTrade: false },
    orderCount: 89,
  },
  {
    name: 'Premium Organic Tea Collection',
    description: 'Curated collection of 6 single-origin organic teas: Darjeeling First Flush, Assam Gold, Green Jasmine, White Peony, Herbal Tulsi, Chamomile.',
    category: categoryMap['festive'],
    basePrice: 620,
    minimumQuantity: 30,
    stockQuantity: 200,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80'],
    tags: ['tea', 'organic', 'premium', 'gift'],
    sustainability: { ecofriendly: true, recyclable: true, carbonNeutral: false, fairTrade: true },
    orderCount: 93,
  },
  {
    name: 'Handloom Desk Accessories Set',
    description: 'Desktop organisation set with handloom fabric-wrapped pen holder, coaster set, and document tray. Supports Indian artisan cooperatives.',
    category: categoryMap['stationery'],
    basePrice: 890,
    minimumQuantity: 20,
    stockQuantity: 110,
    image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80'],
    tags: ['desk', 'handloom', 'artisan', 'office'],
    sustainability: { ecofriendly: true, recyclable: false, carbonNeutral: false, fairTrade: true },
    orderCount: 71,
  },
];

async function seed() {
  try {
    console.log('🌱 Connecting to database...');
    await connectDB();

    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({})
    ]);

    // Seed admin user
    console.log('👤 Creating admin user...');
    const adminUser = new User({
      name: 'Kotravai Hamper Admin',
      email: 'admin@kotravaihamper.com',
      password: 'admin123',
      role: 'admin',
      company: 'Kotravai Hamper',
      phone: '9999999999'
    });
    await adminUser.save();

    // Seed test customer
    console.log('👤 Creating test customer...');
    const customerUser = new User({
      name: 'Test Customer',
      email: 'customer@kotravaihamper.com',
      password: 'customer123',
      role: 'customer',
      company: 'Test Corp Pvt Ltd',
      phone: '9988776655'
    });
    await customerUser.save();

    // Seed categories
    console.log('📁 Creating categories...');
    const createdCategories = await Category.insertMany(categories);

    // Build slug → id map
    const categoryMap = {};
    createdCategories.forEach(cat => {
      categoryMap[cat.slug] = cat._id;
    });

    // Seed products
    console.log('📦 Creating products...');
    await Product.insertMany(getProductData(categoryMap));

    console.log('\n✅ Seed complete!\n');
    console.log('────────────────────────────────');
    console.log('  Admin:    admin@kotravaihamper.com / admin123');
    console.log('  Customer: customer@kotravaihamper.com / customer123');
    console.log('────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
