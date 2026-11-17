const multer = require("multer");

// Store files temporarily in memory before uploading to Cloudinary.
const storage = multer.memoryStorage();

// Only allow image formats for CMS media.
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  return cb(
    new Error("Only JPEG, PNG, WEBP and GIF images are allowed")
  );
};

const uploadMedia = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
  },
});

module.exports = uploadMedia;
