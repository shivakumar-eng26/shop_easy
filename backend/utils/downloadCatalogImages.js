const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const keys = require('../config/keys');
const { mongoose } = require('../../database/connection');
const Category = require('../../database/models/category');
const Product = require('../../database/models/product');

const CATALOG_SEARCH_TERMS = {
  'Fruits & Vegetables': [
    'fresh fruits vegetables produce',
    'fruit OR fruits OR vegetable OR vegetables OR produce'
  ],
  Grocery: [
    'rice OR wheat OR grains OR beans OR lentils OR flour OR sugar OR oil',
    'grocery OR pantry OR food products'
  ],
  'Masala & Dry Fruits': [
    'spices OR spice OR almonds OR cashews OR nuts OR raisins',
    'turmeric OR cumin OR masala OR dried fruit'
  ],
  'Sweet Cravings': [
    'sweets OR dessert OR desserts OR chocolate OR candy OR cake',
    'Indian sweets OR pastries OR confectionery'
  ],
  'Frozen Food & Ice Creams': [
    'ice cream OR frozen OR fries OR frozen peas OR frozen food',
    'ice cream OR frozen dessert OR frozen vegetables'
  ],
  'Baby Food': [
    'baby food OR baby formula OR baby cereal OR infant food',
    'baby bottle OR baby puree OR toddler food'
  ],
  'Dairy, Bread & Eggs': [
    'milk OR cheese OR butter OR bread OR eggs OR yogurt',
    'dairy OR bakery OR cheese OR eggs'
  ],
  'Cold Drinks & Juices': [
    'juice OR beverage OR soda OR soft drink OR bottled water',
    'fruit juice OR lemonade OR drink'
  ],
  Snacks: [
    'chips OR snack OR popcorn OR namkeen OR crackers',
    'snack food OR pretzels OR nuts OR crisps'
  ],
  'Meats, Fish & Eggs': [
    'fish OR meat OR chicken OR eggs OR seafood',
    'chicken OR beef OR pork OR fish OR prawns'
  ],
  'Breakfast & Sauces': [
    'oats OR cereal OR pancakes OR ketchup OR sauce OR jam',
    'breakfast OR oatmeal OR condiment OR syrup'
  ],
  'Tea, Coffee & More': [
    'tea OR coffee OR chai OR espresso OR coffee beans',
    'tea leaves OR coffee cup OR hot chocolate'
  ],
  Biscuits: [
    'cookie OR cookies OR biscuit OR biscuits OR crackers',
    'wafer OR shortbread OR bakery cookies'
  ],
  'Makeup & Beauty': [
    'makeup OR cosmetics OR lipstick OR mascara OR skincare',
    'beauty products OR face cream OR nail polish'
  ],
  'Bath & Body': [
    'soap OR shampoo OR lotion OR body wash',
    'bath OR skincare OR conditioner OR toiletries'
  ],
  'Cleaning Essentials': [
    'cleaning product OR detergent OR cleaning supplies OR broom',
    'dish soap OR vacuum cleaner OR mop OR laundry'
  ],
  'Home Needs': [
    'kitchenware OR kitchen utensils OR cookware OR household',
    'kitchen OR home decor OR storage container OR tableware'
  ],
  'Electricals & Accessories': [
    'electronics OR charger OR phone accessories OR computer accessories',
    'headphones OR smartphone OR computer mouse OR cables'
  ],
  'Hygiene & Grooming': [
    'toothbrush OR toothpaste OR razor OR hygiene OR grooming',
    'personal care OR shaving OR dental care OR sanitizer'
  ],
  'Health & Baby Care': [
    'medical OR first aid OR vitamins OR diapers OR baby care',
    'thermometer OR bandage OR pharmacy OR baby products'
  ],
  'Homegrown Brands': [
    'organic food OR farm produce OR honey OR artisan food OR local food',
    'farmers market OR homemade food OR organic products'
  ],
  'Paan Corner': [
    'betel OR areca OR paan OR supari OR betel leaf',
    'betel leaf betel nut areca nut',
    'Piper betle',
    'areca nut palm',
    'paan making India',
    'Indian mouth freshener'
  ]
};

const CATALOG_DIRECTORY = path.resolve(
  __dirname,
  '../../frontend/public/images/catalog'
);
const MANIFEST_PATH = path.join(CATALOG_DIRECTORY, 'manifest.json');
const CREDITS_PATH = path.join(CATALOG_DIRECTORY, 'credits.html');
const PAGE_SIZE = 50;
const SEARCH_INTERVAL_MS = 3000;
const DOWNLOAD_INTERVAL_MS = 750;

let lastSearchAt = 0;
let lastDownloadAt = 0;

const sleep = duration =>
  new Promise(resolve => {
    setTimeout(resolve, duration);
  });

const slugify = value =>
  value
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const escapeHtml = value =>
  String(value || '').replace(/[&<>"']/g, character => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return entities[character];
  });

const waitForSearchSlot = async () => {
  const wait = SEARCH_INTERVAL_MS - (Date.now() - lastSearchAt);
  if (wait > 0) await sleep(wait);
  lastSearchAt = Date.now();
};

const waitForDownloadSlot = async () => {
  const wait = DOWNLOAD_INTERVAL_MS - (Date.now() - lastDownloadAt);
  if (wait > 0) await sleep(wait);
  lastDownloadAt = Date.now();
};

const searchCommons = async (term, offset) => {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('generator', 'search');
  url.searchParams.set('gsrsearch', `${term} filetype:bitmap`);
  url.searchParams.set('gsrnamespace', '6');
  url.searchParams.set('gsrlimit', String(PAGE_SIZE));
  url.searchParams.set('prop', 'imageinfo');
  url.searchParams.set('iiprop', 'url|extmetadata');
  url.searchParams.set('iiurlwidth', '640');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  url.searchParams.set('maxlag', '5');
  if (offset) url.searchParams.set('gsroffset', String(offset));

  await waitForSearchSlot();

  for (let attempt = 1; attempt <= 4; attempt++) {
    const response = await fetch(url, {
      headers: {
        'Api-User-Agent': 'ShopEasyDemo/1.0 (catalog-photo-assets)',
        'User-Agent': 'ShopEasyDemo/1.0 (catalog-photo-assets)'
      }
    });

    if (response.ok) {
      const data = await response.json();
      if (!data.error) return data;
      if (
        data.error.code !== 'maxlag' &&
        data.error.code !== 'ratelimited' &&
        data.error.code !== 'cirrussearch-too-busy-error'
      ) {
        throw new Error(`Wikimedia Commons search failed: ${data.error.info}`);
      }
    } else if (response.status !== 429 && response.status < 500) {
      throw new Error(
        `Wikimedia Commons search failed (${response.status}): ${await response.text()}`
      );
    }

    const retryAfter = Number(response.headers.get('retry-after'));
    await sleep(Number.isFinite(retryAfter) && retryAfter > 0
      ? retryAfter * 1000
      : SEARCH_INTERVAL_MS * attempt);
  }

  console.warn(
    `Wikimedia Commons search was too busy for "${term}"; trying the next search term.`
  );
  return null;
};

const normalizeMetadata = value =>
  String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();

const isReusableLicense = license =>
  /^(?:CC\s*BY(?:-SA)?(?:\s|$)|CC0(?:\s|$)|Public domain|PD(?:[-\s]|$))/i.test(
    license
  );

const getImageExtension = thumbnailUrl => {
  const extension = path.extname(new URL(thumbnailUrl).pathname).toLowerCase();
  return ['.jpg', '.jpeg', '.png', '.webp'].includes(extension)
    ? extension
    : '';
};

const getDownloadUrl = photo => {
  const sourceUrl = new URL(photo.sourceUrl);
  const fileTitle = decodeURIComponent(
    sourceUrl.pathname.split('/').pop()
  ).replace(/^File:/i, '');
  const downloadUrl = new URL(
    `/wiki/Special:FilePath/${encodeURIComponent(fileTitle)}`,
    'https://commons.wikimedia.org'
  );
  downloadUrl.searchParams.set('width', '640');
  return downloadUrl;
};

const selectCategoryPhotos = async (categoryName, usedPhotoIds) => {
  const slug = slugify(categoryName);
  const selected = [];
  const terms = CATALOG_SEARCH_TERMS[categoryName];

  for (const term of terms) {
    let offset;
    for (let page = 0; page < 4 && selected.length < 30; page++) {
      const data = await searchCommons(term, offset);
      if (!data) break;
      const pages = (data.query && data.query.pages) || [];
      for (const result of pages) {
        const info = result.imageinfo && result.imageinfo[0];
        const metadata = (info && info.extmetadata) || {};
        const license = normalizeMetadata(
          metadata.LicenseShortName && metadata.LicenseShortName.value
        );
        const thumbnailUrl = info && info.thumburl;
        const extension = thumbnailUrl ? getImageExtension(thumbnailUrl) : '';
        const photoId = result.pageid;
        if (
          !photoId ||
          !thumbnailUrl ||
          !extension ||
          !isReusableLicense(license) ||
          usedPhotoIds.has(photoId)
        ) {
          continue;
        }

        usedPhotoIds.add(photoId);
        const title = normalizeMetadata(
          (metadata.ObjectName && metadata.ObjectName.value) ||
            result.title.replace(/^File:/, '')
        );
        const creator = normalizeMetadata(
          (metadata.Artist && metadata.Artist.value) ||
            (metadata.Credit && metadata.Credit.value) ||
            'Unknown creator'
        );
        const sourceTitle = result.title.replace(/ /g, '_');
        selected.push({
          id: photoId,
          title: title || 'Untitled photograph',
          creator,
          license,
          licenseUrl: normalizeMetadata(
            metadata.LicenseUrl && metadata.LicenseUrl.value
          ),
          sourceUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(
            sourceTitle
          )}`,
          thumbnailUrl,
          imageUrl: '',
          extension
        });

        if (selected.length === 30) break;
      }

      if (!data.continue || !data.continue.gsroffset) break;
      offset = data.continue.gsroffset;
    }
    if (selected.length === 30) break;
  }

  if (selected.length !== 30) {
    throw new Error(
      `${categoryName}: found ${selected.length} unique reusable photos; 30 are required.`
    );
  }

  selected.forEach((photo, index) => {
    photo.imageUrl = `/images/catalog/${slug}/${String(index + 1).padStart(2, '0')}${photo.extension}`;
    photo.category = categoryName;
  });

  console.log(`${categoryName}: selected 30 reusable photographs.`);
  return { slug, photos: selected };
};

const downloadPhoto = async (photo, skipExisting) => {
  const relativePath = photo.imageUrl.replace('/images/', '');
  const filePath = path.join(
    path.resolve(__dirname, '../../frontend/public/images'),
    relativePath
  );
  if (skipExisting && fs.existsSync(filePath) && fs.statSync(filePath).size > 0) {
    return;
  }

  const downloadUrl = getDownloadUrl(photo);
  let response;
  for (let attempt = 1; attempt <= 6; attempt++) {
    await waitForDownloadSlot();
    response = await fetch(downloadUrl, {
      headers: {
        'User-Agent': 'ShopEasyDemo/1.0 (catalog-photo-assets)',
        Accept: 'image/*'
      }
    });
    if (response.ok) break;
    if (response.status !== 429 && response.status < 500) {
      throw new Error(
        `Photo download failed (${response.status}): ${downloadUrl}`
      );
    }
    if (attempt === 6) {
      throw new Error(
        `Photo download kept failing (${response.status}): ${downloadUrl}`
      );
    }

    const retryAfter = Number(response.headers.get('retry-after'));
    await sleep(
      Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : response.status === 429
          ? 60000
          : SEARCH_INTERVAL_MS * attempt
    );
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const expectedContentType = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp'
  }[photo.extension];
  if (!contentType.includes(expectedContentType)) {
    throw new Error(
      `Expected ${expectedContentType}, received "${contentType}" for ${photo.thumbnailUrl}`
    );
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const image = Buffer.from(await response.arrayBuffer());
  if (!image.length) {
    throw new Error(`Photo download returned an empty image: ${downloadUrl}`);
  }
  fs.writeFileSync(filePath, image);
};

const runWithConcurrency = async (items, concurrency, worker) => {
  let nextIndex = 0;
  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const index = nextIndex++;
        await worker(items[index]);
      }
    }
  );
  await Promise.all(workers);
};

const buildCreditsPage = categories => {
  const categorySections = Object.values(categories)
    .map(
      category => `
        <section>
          <h2>${escapeHtml(category.name)}</h2>
          <ul>
            ${category.photos
              .map(
                photo => `
                  <li>
                    <a href="${escapeHtml(photo.sourceUrl)}">${escapeHtml(photo.title)}</a>
                    — ${escapeHtml(photo.creator)}
                    (${escapeHtml(photo.license)})
                    ${
                      photo.licenseUrl
                        ? `<a href="${escapeHtml(photo.licenseUrl)}">license</a>`
                        : ''
                    }
                  </li>`
              )
              .join('')}
          </ul>
        </section>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Product photo credits - Shop Easy</title>
    <style>
      body { color: #263b31; font: 16px/1.5 Arial, sans-serif; margin: 24px auto; max-width: 900px; padding: 0 16px; }
      h1, h2 { color: #317d59; }
      li { margin: 0 0 8px; }
    </style>
  </head>
  <body>
    <h1>Product photo credits</h1>
    <p>Photographs are sourced from Wikimedia Commons. Each item lists its creator and license.</p>
    ${categorySections}
  </body>
</html>`.replace(/[ \t]+$/gm, '');
};

const syncProductImages = async categories => {
  const categoryEntries = Object.values(categories);
  const productsByCategory = await Category.find({
    name: { $in: categoryEntries.map(category => category.name) }
  }).select('name products');
  const categoryByName = new Map(
    productsByCategory.map(category => [category.name, category])
  );

  for (const catalog of categoryEntries) {
    const category = categoryByName.get(catalog.name);
    if (!category || category.products.length !== 30) {
      throw new Error(
        `${catalog.name}: expected 30 seeded products before assigning catalog photos.`
      );
    }

    const operations = catalog.photos.map((photo, index) => ({
      updateOne: {
        filter: { _id: category.products[index] },
        update: { $set: { imageUrl: photo.imageUrl } }
      }
    }));

    await Product.bulkWrite(operations);
  }
};

const loadSavedManifest = () => {
  if (!fs.existsSync(MANIFEST_PATH)) return null;

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  if (
    manifest.source !== 'Wikimedia Commons' ||
    manifest.totalPhotos !== Object.keys(CATALOG_SEARCH_TERMS).length * 30 ||
    !manifest.categories
  ) {
    throw new Error('The saved catalog manifest is invalid; refusing to overwrite it.');
  }

  for (const categoryName of Object.keys(CATALOG_SEARCH_TERMS)) {
    const category = manifest.categories[slugify(categoryName)];
    if (
      !category ||
      category.name !== categoryName ||
      !Array.isArray(category.photos) ||
      category.photos.length !== 30 ||
      category.photos.some(
        photo =>
          !photo.id ||
          !photo.thumbnailUrl ||
          !photo.imageUrl ||
          !isReusableLicense(photo.license) ||
          !['.jpg', '.jpeg', '.png', '.webp'].includes(photo.extension)
      )
    ) {
      throw new Error(
        `The saved catalog manifest is incomplete or invalid for ${categoryName}.`
      );
    }
  }

  return manifest;
};

const main = async () => {
  await mongoose.connect(keys.database.url, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false
  });

  let manifest = loadSavedManifest();
  const resumingDownload = Boolean(manifest);
  const categories = manifest ? manifest.categories : {};

  if (manifest) {
    console.log('Resuming catalog photo downloads from the saved manifest.');
  } else {
    const usedPhotoIds = new Set();
    for (const categoryName of Object.keys(CATALOG_SEARCH_TERMS)) {
      categories[slugify(categoryName)] = {
        name: categoryName,
        ...(await selectCategoryPhotos(categoryName, usedPhotoIds))
      };
    }

    manifest = {
      source: 'Wikimedia Commons',
      generatedAt: new Date().toISOString(),
      totalPhotos: Object.keys(CATALOG_SEARCH_TERMS).length * 30,
      categories
    };
  }

  const allPhotos = Object.values(categories).flatMap(category =>
    category.photos.map(photo => ({ ...photo, slug: category.slug }))
  );
  if (allPhotos.length !== manifest.totalPhotos) {
    throw new Error(
      `The catalog contains ${allPhotos.length} photos; ${manifest.totalPhotos} are required.`
    );
  }

  fs.mkdirSync(CATALOG_DIRECTORY, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  fs.writeFileSync(CREDITS_PATH, buildCreditsPage(categories));
  console.log(`Downloading ${allPhotos.length} photographs...`);
  await runWithConcurrency(allPhotos, 1, photo =>
    downloadPhoto(photo, resumingDownload)
  );

  await syncProductImages(categories);
  console.log('Catalog photos downloaded and assigned to all seeded products.');
};

main()
  .catch(error => {
    console.error(`Catalog image download failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
