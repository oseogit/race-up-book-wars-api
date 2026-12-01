
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { AppError } = require('../errors/app-error');

const uploadDir = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const filename = `cover-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    cb(null, filename);
  },
});

// Only PNG and JPEG are allowed.
const allowedTypes = ['image/jpeg', 'image/png'];

const uploadCover = multer({
  storage,
  limits: {
    fileSize: 1 * 1024 * 1024, // Maximum 1 MB
  },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new AppError(
          400,
          'INVALID_FILE_TYPE',
          'Only JPEG and PNG images are allowed.'
        )
      );
    }

    cb(null, true);
  },
}).single('cover');

module.exports = uploadCover;
