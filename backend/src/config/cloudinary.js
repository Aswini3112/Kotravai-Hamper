const cloudinary = require('cloudinary').v2;
const multer = require('multer');

// Only configure Cloudinary when credentials are present
const hasCloudinary =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

let upload;
let uploadLogo;

if (hasCloudinary) {
  const { CloudinaryStorage } = require('multer-storage-cloudinary');

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const productStorage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'kotravai-hamper/products',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 800, height: 600, crop: 'limit', quality: 'auto' }],
    },
  });

  const logoStorage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'kotravai-hamper/logos',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'svg'],
      transformation: [{ width: 400, height: 400, crop: 'limit', quality: 'auto' }],
    },
  });

  const fileFilter = (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'), false);
  };

  upload = multer({
    storage: productStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter,
  });

  uploadLogo = multer({
    storage: logoStorage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter,
  });

  console.log('☁️  Cloudinary configured');
} else {
  // Fallback: store files in memory (URL-based uploads still work)
  console.warn('⚠️  Cloudinary not configured — image uploads disabled (use image URLs instead)');

  const memoryStorage = multer.memoryStorage();

  upload = multer({
    storage: memoryStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  uploadLogo = multer({
    storage: memoryStorage,
    limits: { fileSize: 2 * 1024 * 1024 },
  });
}

module.exports = { cloudinary, upload, uploadLogo };
