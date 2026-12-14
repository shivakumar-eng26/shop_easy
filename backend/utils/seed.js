const chalk = require('chalk');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { faker } = require('@faker-js/faker');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { mongoose, setupDB } = require('../../database/connection');
const { ROLES } = require('../../database/constants');
const User = require('../../database/models/user');
const Brand = require('../../database/models/brand');
const Product = require('../../database/models/product');
const Category = require('../../database/models/category');
const keys = require('../config/keys');

const args = process.argv.slice(2);
const email = args[0];
const password = args[1];

const NUM_BRANDS = 10;
const CATALOG_MANIFEST_PATH = path.resolve(
  __dirname,
  '../../frontend/public/images/catalog/manifest.json'
);
const catalogManifest = fs.existsSync(CATALOG_MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(CATALOG_MANIFEST_PATH, 'utf8'))
  : null;

const DEMO_CATEGORIES = [
  'Fruits & Vegetables',
  'Grocery',
  'Masala & Dry Fruits',
  'Sweet Cravings',
  'Frozen Food & Ice Creams',
  'Baby Food',
  'Dairy, Bread & Eggs',
  'Cold Drinks & Juices',
  'Snacks',
  'Meats, Fish & Eggs',
  'Breakfast & Sauces',
  'Tea, Coffee & More',
  'Biscuits',
  'Makeup & Beauty',
  'Bath & Body',
  'Cleaning Essentials',
  'Home Needs',
  'Electricals & Accessories',
  'Hygiene & Grooming',
  'Health & Baby Care',
  'Homegrown Brands',
  'Paan Corner'
];

const CATEGORY_ITEMS = {
  'Fruits & Vegetables': [
    ['Apples', '🍎', 180], ['Bananas', '🍌', 60], ['Oranges', '🍊', 90],
    ['Mangoes', '🥭', 140], ['Grapes', '🍇', 110], ['Watermelon', '🍉', 35],
    ['Pineapple', '🍍', 70], ['Papaya', '🍈', 45], ['Strawberries', '🍓', 160],
    ['Avocado', '🥑', 120], ['Guava', '🍐', 65], ['Pomegranate', '🔴', 130],
    ['Pears', '🍐', 110], ['Kiwi', '🥝', 150], ['Lemons', '🍋', 55],
    ['Potatoes', '🥔', 35], ['Tomatoes', '🍅', 40], ['Onions', '🧅', 45],
    ['Carrots', '🥕', 55], ['Cucumbers', '🥒', 40], ['Spinach', '🥬', 30],
    ['Cauliflower', '🥦', 50], ['Broccoli', '🥦', 90], ['Bell Peppers', '🫑', 75],
    ['Eggplant', '🍆', 60], ['Okra', '🌿', 45], ['Green Peas', '🟢', 65],
    ['Sweet Potatoes', '🍠', 55], ['Cabbage', '🥬', 35], ['Lettuce', '🥬', 70]
  ],
  Grocery: [
    ['Basmati Rice', '🍚', 95], ['Wheat Atta', '🌾', 55], ['Toor Dal', '🫘', 120],
    ['Moong Dal', '🫘', 105], ['Chickpeas', '🫘', 80], ['Poha', '🍚', 45],
    ['Jaggery', '🟤', 65], ['Sugar', '🧂', 48], ['Rock Salt', '🧂', 30],
    ['Cooking Oil', '🫗', 145]
  ],
  'Masala & Dry Fruits': [
    ['Almonds', '🥜', 260], ['Cashews', '🥜', 320], ['Pistachios', '🥜', 350],
    ['Raisins', '🍇', 120], ['Walnuts', '🥜', 280], ['Turmeric Powder', '🟡', 45],
    ['Red Chilli Powder', '🌶️', 55], ['Cumin Seeds', '🌿', 50], ['Coriander Powder', '🌿', 42],
    ['Garam Masala', '🫙', 65]
  ],
  'Sweet Cravings': [
    ['Chocolate Bar', '🍫', 45], ['Gulab Jamun', '🍩', 90], ['Jalebi', '🍥', 60],
    ['Ladoo', '🟠', 80], ['Kaju Katli', '🍬', 180], ['Brownie', '🍫', 75],
    ['Gummy Candy', '🍬', 35], ['Cupcake', '🧁', 55], ['Milk Chocolate', '🍫', 65],
    ['Rasgulla', '⚪', 75]
  ],
  'Frozen Food & Ice Creams': [
    ['Vanilla Ice Cream', '🍦', 120], ['Chocolate Ice Cream', '🍨', 140],
    ['Mango Ice Cream', '🍧', 130], ['Frozen Peas', '🟢', 75],
    ['Frozen Corn', '🌽', 80], ['French Fries', '🍟', 110],
    ['Veg Momos', '🥟', 150], ['Paneer Nuggets', '🧀', 170],
    ['Frozen Paratha', '🫓', 95], ['Mixed Vegetables', '🥦', 85]
  ],
  'Baby Food': [
    ['Baby Cereal', '🍼', 220], ['Rice Cereal', '🥣', 180], ['Oat Cereal', '🥣', 195],
    ['Apple Puree', '🍎', 90], ['Banana Puree', '🍌', 85], ['Baby Biscuits', '🍪', 75],
    ['Toddler Porridge', '🥣', 160], ['Fruit Snacks', '🍓', 110],
    ['Baby Puffs', '🟡', 95], ['Formula Milk', '🍼', 480]
  ],
  'Dairy, Bread & Eggs': [
    ['Fresh Milk', '🥛', 34], ['Curd', '🥣', 40], ['Paneer', '🧀', 95],
    ['Cheddar Cheese', '🧀', 130], ['Butter', '🧈', 58], ['Brown Bread', '🍞', 45],
    ['Whole Wheat Bread', '🍞', 50], ['Farm Eggs', '🥚', 72], ['Greek Yogurt', '🥣', 65],
    ['Fresh Cream', '🥛', 80]
  ],
  'Cold Drinks & Juices': [
    ['Orange Juice', '🍊', 90], ['Apple Juice', '🧃', 95], ['Mango Juice', '🥭', 80],
    ['Lemon Soda', '🍋', 45], ['Cola', '🥤', 40], ['Ginger Ale', '🥤', 55],
    ['Coconut Water', '🥥', 50], ['Iced Tea', '🧋', 65], ['Sparkling Water', '🫧', 35],
    ['Mixed Fruit Juice', '🧃', 85]
  ],
  Snacks: [
    ['Potato Chips', '🍟', 30], ['Masala Chips', '🌶️', 35], ['Popcorn', '🍿', 45],
    ['Nachos', '🌮', 55], ['Peanut Chikki', '🥜', 40], ['Trail Mix', '🥜', 95],
    ['Bhujia', '🥨', 50], ['Banana Chips', '🍌', 60], ['Roasted Makhana', '⚪', 85],
    ['Namkeen Mixture', '🥨', 45]
  ],
  'Meats, Fish & Eggs': [
    ['Chicken Breast', '🍗', 220], ['Chicken Curry Cut', '🍗', 190],
    ['Mutton Curry Cut', '🍖', 420], ['Rohu Fish', '🐟', 180],
    ['Seer Fish', '🐟', 360], ['Prawns', '🍤', 280], ['Salmon Fillet', '🐟', 480],
    ['Free Range Eggs', '🥚', 90], ['Chicken Sausages', '🌭', 160],
    ['Fish Fingers', '🐟', 210]
  ],
  'Breakfast & Sauces': [
    ['Corn Flakes', '🥣', 120], ['Oats', '🥣', 95], ['Muesli', '🥣', 180],
    ['Pancake Mix', '🥞', 110], ['Peanut Butter', '🥜', 160], ['Tomato Ketchup', '🍅', 75],
    ['Mayonnaise', '🥫', 95], ['Green Chutney', '🌿', 45], ['Maple Syrup', '🍯', 220],
    ['Cocoa Spread', '🍫', 150]
  ],
  'Tea, Coffee & More': [
    ['Assam Tea', '🍵', 140], ['Green Tea', '🍵', 180], ['Masala Chai', '☕', 160],
    ['Instant Coffee', '☕', 220], ['Filter Coffee', '☕', 190], ['Ground Coffee', '☕', 260],
    ['Hot Chocolate', '🍫', 180], ['Herbal Tea', '🌿', 170], ['Coffee Pods', '☕', 320],
    ['Iced Coffee Mix', '🧋', 150]
  ],
  Biscuits: [
    ['Digestive Biscuits', '🍪', 40], ['Butter Cookies', '🍪', 65],
    ['Chocolate Biscuits', '🍫', 55], ['Cream Biscuits', '🍪', 35],
    ['Oat Cookies', '🍪', 70], ['Coconut Biscuits', '🥥', 45],
    ['Jeera Biscuits', '🍪', 40], ['Salt Crackers', '🥨', 50],
    ['Marie Biscuits', '🍪', 30], ['Almond Cookies', '🥜', 85]
  ],
  'Makeup & Beauty': [
    ['Lip Balm', '💄', 99], ['Kajal', '🖊️', 120], ['Face Wash', '🧴', 180],
    ['Moisturizer', '🧴', 240], ['Sunscreen', '☀️', 320], ['Compact Powder', '💄', 280],
    ['Mascara', '🖤', 350], ['Nail Polish', '💅', 110], ['Face Serum', '🧴', 450],
    ['Makeup Remover', '🧴', 220]
  ],
  'Bath & Body': [
    ['Body Wash', '🧴', 180], ['Hand Soap', '🧼', 55], ['Body Lotion', '🧴', 210],
    ['Shampoo', '🧴', 160], ['Conditioner', '🧴', 175], ['Bath Soap', '🧼', 45],
    ['Face Scrub', '🧴', 140], ['Body Scrub', '🧴', 190], ['Hair Oil', '🫗', 120],
    ['Deodorant', '🧴', 170]
  ],
  'Cleaning Essentials': [
    ['Dish Soap', '🧽', 75], ['Laundry Detergent', '🫧', 180],
    ['Floor Cleaner', '🧹', 140], ['Toilet Cleaner', '🧴', 110],
    ['Glass Cleaner', '🪟', 125], ['Scrub Sponge', '🧽', 25],
    ['Garbage Bags', '🗑️', 60], ['Fabric Softener', '👕', 150],
    ['Disinfectant', '🧴', 135], ['Paper Towels', '🧻', 90]
  ],
  'Home Needs': [
    ['Storage Container', '🫙', 120], ['Kitchen Towel', '🧻', 75],
    ['Food Wrap', '📦', 55], ['Water Bottle', '🫗', 180],
    ['Lunch Box', '🍱', 220], ['Mug', '☕', 130],
    ['Plate Set', '🍽️', 260], ['LED Bulb', '💡', 95],
    ['Broom', '🧹', 140], ['Laundry Basket', '🧺', 320]
  ],
  'Electricals & Accessories': [
    ['USB Cable', '🔌', 180], ['Phone Charger', '🔋', 350],
    ['Power Bank', '🔋', 850], ['Earphones', '🎧', 490],
    ['LED Bulb', '💡', 95], ['Extension Cord', '🔌', 320],
    ['Wireless Mouse', '🖱️', 650], ['Phone Stand', '📱', 150],
    ['Bluetooth Speaker', '🔊', 790], ['Battery Pack', '🔋', 120]
  ],
  'Hygiene & Grooming': [
    ['Toothpaste', '🪥', 65], ['Toothbrush', '🪥', 35], ['Shaving Cream', '🪒', 110],
    ['Razor', '🪒', 95], ['Face Cleanser', '🧴', 150], ['Hand Sanitizer', '🧴', 75],
    ['Dental Floss', '🦷', 90], ['Tissues', '🧻', 45], ['Cotton Swabs', '🩹', 35],
    ['Beard Oil', '🧴', 190]
  ],
  'Health & Baby Care': [
    ['Vitamin C', '💊', 180], ['Bandages', '🩹', 55], ['Digital Thermometer', '🌡️', 320],
    ['Baby Wipes', '🧻', 95], ['Diapers', '🍼', 420], ['Baby Lotion', '🧴', 180],
    ['Electrolyte Drink', '🥤', 35], ['Cotton Balls', '⚪', 45],
    ['Baby Shampoo', '🧴', 150], ['First Aid Kit', '🩹', 280]
  ],
  'Homegrown Brands': [
    ['Local Honey', '🍯', 220], ['Millet Flour', '🌾', 95], ['Cold Pressed Oil', '🫗', 260],
    ['Organic Turmeric', '🟡', 85], ['Farm Pickles', '🥒', 110],
    ['Handmade Soap', '🧼', 95], ['Artisan Coffee', '☕', 280],
    ['Coconut Jaggery', '🥥', 120], ['Traditional Papad', '🥠', 75],
    ['Organic Ghee', '🧈', 350]
  ],
  'Paan Corner': [
    ['Fresh Betel Leaves', '🌿', 25], ['Sweet Supari', '🥜', 55],
    ['Gulkand', '🌹', 90], ['Fennel Seeds', '🌱', 45],
    ['Cardamom', '🌿', 110], ['Mouth Freshener', '🍬', 65],
    ['Mint Candies', '🍬', 35], ['Rose Petal Jam', '🌹', 120],
    ['Clove', '🌿', 80], ['Paan Mix', '🌿', 75]
  ]
};

const getCategoryProducts = categoryName => {
  const items = CATEGORY_ITEMS[categoryName] || [];
  const sizes =
    categoryName === 'Fruits & Vegetables'
      ? ['']
      : ['Small pack', 'Regular pack', 'Family pack'];

  return items.reduce((products, item) => {
    sizes.forEach((size, sizeIndex) => {
      products.push({
        name: size ? `${item[0]} (${size})` : item[0],
        emoji: item[1],
        price: item[2] * (sizeIndex + 1)
      });
    });
    return products;
  }, []);
};

const getDemoProductImage = name => {
  const productName = name.toLowerCase();

  if (productName.includes('pizza')) return '/images/products/pizza.jpg';
  if (productName.includes('cheese')) return '/images/products/cheese.jpg';
  if (/fish|chicken|sausage|tuna|bacon|salad|chips/.test(productName)) {
    return '/images/products/food.jpg';
  }
  if (/hat|pants|shirt|gloves/.test(productName)) {
    return '/images/products/fashion.jpg';
  }
  if (productName.includes('shoes') || productName.includes('ball')) {
    return '/images/products/shoes.jpg';
  }
  if (/car|bike/.test(productName)) return '/images/products/car.jpg';
  if (/mouse|keyboard|computer/.test(productName)) {
    return '/images/products/electronics.jpg';
  }
  if (/chair|table/.test(productName)) return '/images/products/chair.jpg';
  if (/soap|towels/.test(productName)) return '/images/products/soap.jpg';

  return '/images/products/electronics.jpg';
};

const getCatalogImageUrl = (categoryName, index) => {
  const categorySlug = categoryName
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const manifestCategory =
    catalogManifest &&
    catalogManifest.categories &&
    catalogManifest.categories[categorySlug];
  const manifestPhoto =
    manifestCategory && manifestCategory.photos && manifestCategory.photos[index];
  const imageExists = imageUrl =>
    fs.existsSync(
      path.resolve(
        __dirname,
        '../../frontend/public',
        imageUrl.replace(/^\/+/, '')
      )
    );

  if (
    manifestPhoto &&
    manifestPhoto.imageUrl &&
    imageExists(manifestPhoto.imageUrl)
  ) {
    return manifestPhoto.imageUrl;
  }

  const defaultCatalogImage = `/images/catalog/${categorySlug}/${String(index + 1).padStart(2, '0')}.webp`;
  if (imageExists(defaultCatalogImage)) return defaultCatalogImage;

  const productIndex =
    categoryName === 'Fruits & Vegetables' ? index : Math.floor(index / 3);
  const product = (CATEGORY_ITEMS[categoryName] || [])[productIndex];
  return getDemoProductImage((product && product[0]) || categoryName);
};

const seedDB = async () => {
  try {
    let categories = [];

    console.log(`${chalk.blue('✓')} ${chalk.blue('Seed database started')}`);

    if (!email || !password) throw new Error('Missing arguments');
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      console.log(`${chalk.yellow('!')} ${chalk.yellow('Seeding admin user...')}`);
      const user = new User({
        email,
        password,
        firstName: 'admin',
        lastName: 'admin',
        role: ROLES.Admin
      });

      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(user.password, salt);
      user.password = hash;
      await user.save();
      console.log(`${chalk.green('✓')} ${chalk.green('Admin user seeded.')}`);
    } else {
      console.log(`${chalk.yellow('!')} ${chalk.yellow('Admin user already exists, skipping seeding for admin user.')}`);
    }

    for (const categoryName of DEMO_CATEGORIES) {
      let category = await Category.findOne({ name: categoryName });
      if (!category) {
        category = await new Category({
          name: categoryName,
          description: `Shop ${categoryName} essentials`,
          isActive: true
        }).save();
        console.log(`${chalk.green('✓')} ${chalk.green(`Category seeded: ${categoryName}`)}`);
      }
      categories.push(category);
    }

    await Category.updateMany(
      { name: { $nin: DEMO_CATEGORIES } },
      { $set: { isActive: false } }
    );

    const brandsCount = await Brand.countDocuments();
    if (brandsCount >= NUM_BRANDS) {
      console.log(`${chalk.yellow('!')} ${chalk.yellow('Sufficient number of brands already exist, skipping seeding for brands.')}`);
    } else {
      for (let i = 0; i < NUM_BRANDS; i++) {
        const brand = new Brand({
          name: faker.company.name(),
          description: faker.lorem.sentence(),
          isActive: true
        });
        await brand.save();
      }
      console.log(`${chalk.green('✓')} ${chalk.green('Brands seeded.')}`);
    }

    const productsWithoutImages = await Product.find({
      $or: [{ imageUrl: { $exists: false } }, { imageUrl: '' }, { imageUrl: null }]
    });
    for (const product of productsWithoutImages) {
      await Product.updateOne(
        { _id: product._id },
        { $set: { imageUrl: getDemoProductImage(product.name) } }
      );
    }

    const brands = await Brand.find().select('_id');
    let addedProducts = 0;
    for (const category of categories) {
      const desiredProducts = getCategoryProducts(category.name);
      const existingProducts = await Product.find({
        _id: { $in: category.products }
      }).sort({ created: 1 });
      const productIds = [];

      for (let i = 0; i < desiredProducts.length; i++) {
        const item = desiredProducts[i];
        const product =
          existingProducts[i] ||
          new Product({
            sku: faker.string.alphanumeric(10).toUpperCase(),
            quantity: faker.number.int({ min: 10, max: 100 }),
            taxable: faker.datatype.boolean(),
            isActive: true,
            brand: brands[faker.number.int({ min: 0, max: brands.length - 1 })]._id
          });

        product.name = item.name;
        product.emoji = item.emoji;
        product.imageUrl = getCatalogImageUrl(category.name, i);
        product.description = `${item.name} from our ${category.name.toLowerCase()} collection.`;
        product.price = item.price;
        product.category = category._id;
        await product.save();
        productIds.push(product._id);
        if (i >= existingProducts.length) addedProducts++;
      }

      await Category.updateOne(
        { _id: category._id },
        { $set: { products: productIds } }
      );
    }
    if (addedProducts > 0) {
      console.log(`${chalk.green('✓')} ${chalk.green(`Updated grocery products: ${addedProducts} new items added; each category now has 30.`)}`);
    } else {
      console.log(`${chalk.yellow('!')} ${chalk.yellow('Each category already has 30 products; names and prices refreshed.')}`);
    }
  } catch (error) {
    console.log(`${chalk.red('x')} ${chalk.red('Error while seeding database')}`);
    console.log(error);
    return null;
  } finally {
    await mongoose.connection.close();
    console.log(`${chalk.blue('✓')} ${chalk.blue('Database connection closed!')}`);
  }
};

(async () => {
  try {
    await setupDB(keys.database.url);
    await seedDB();
  } catch (error) {
    console.error(`Error initializing database: ${error.message}`);
  }
})();