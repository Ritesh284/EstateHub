const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
    const uniqueId = crypto.randomBytes(12).toString('hex');
    cb(null, `property-${Date.now()}-${uniqueId}${safeExt}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isMimeValid = ALLOWED_MIME_TYPES.has(file.mimetype);
  const isExtValid = ALLOWED_EXTENSIONS.has(ext);

  if (!isMimeValid || !isExtValid) {
    const err = new Error('Only JPG, JPEG, PNG, and WEBP image files are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
};

const hasValidImageSignature = (buffer) => {
  if (!buffer || buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true;
  }
  // WEBP: "RIFF"...."WEBP"
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') return true;
  return false;
};

const validateImageMagicBytes = async (req, _res, next) => {
  const files = req.files || [];
  if (files.length === 0) return next();

  const invalidFiles = [];
  for (const file of files) {
    try {
      const fd = await fs.promises.open(file.path, 'r');
      const header = Buffer.alloc(12);
      await fd.read(header, 0, 12, 0);
      await fd.close();
      if (!hasValidImageSignature(header)) {
        invalidFiles.push(file);
      }
    } catch {
      invalidFiles.push(file);
    }
  }

  if (invalidFiles.length > 0) {
    await Promise.all(
      files.map((file) => fs.promises.unlink(file.path).catch(() => {}))
    );
    const err = new Error('Uploaded file content is not a valid JPG, PNG, or WEBP image.');
    err.statusCode = 400;
    return next(err);
  }

  next();
};

const uploadPropertyImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 8,
  },
});

module.exports = { uploadPropertyImages, validateImageMagicBytes, uploadsDir };
