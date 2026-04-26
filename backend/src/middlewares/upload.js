const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const { BadRequestError } = require('../common/errors/AppError');

// Ensure upload directory exists
const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Multer disk storage with organized subdirectories.
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subDir = req.uploadSubDir || 'general';
    const destDir = path.join(uploadDir, subDir);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    cb(null, destDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${uuidv4()}${ext}`;
    cb(null, uniqueName);
  },
});

/**
 * File filter to validate allowed MIME types.
 */
function fileFilter(allowedTypes) {
  return (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new BadRequestError(`File type ${file.mimetype} is not allowed. Allowed: ${allowedTypes.join(', ')}`), false);
    }
  };
}

/**
 * Image upload middleware (single file).
 */
const uploadImage = (fieldName = 'file') => {
  return (req, res, next) => {
    req.uploadSubDir = 'images';
    const upload = multer({
      storage,
      fileFilter: fileFilter(config.upload.allowedImageTypes),
      limits: { fileSize: config.upload.maxFileSizeMB * 1024 * 1024 },
    }).single(fieldName);

    upload(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  };
};

/**
 * Document upload middleware (single file).
 */
const uploadDocument = (fieldName = 'file') => {
  return (req, res, next) => {
    req.uploadSubDir = 'documents';
    const upload = multer({
      storage,
      fileFilter: fileFilter(config.upload.allowedDocumentTypes),
      limits: { fileSize: config.upload.maxFileSizeMB * 1024 * 1024 },
    }).single(fieldName);

    upload(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  };
};

/**
 * Video upload middleware (single file).
 */
const uploadVideo = (fieldName = 'file') => {
  return (req, res, next) => {
    req.uploadSubDir = 'videos';
    const upload = multer({
      storage,
      fileFilter: fileFilter(config.upload.allowedVideoTypes),
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB for videos
    }).single(fieldName);

    upload(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  };
};

/**
 * Multiple files upload middleware.
 */
const uploadMultiple = (fieldName = 'files', maxCount = 5, subDir = 'general') => {
  return (req, res, next) => {
    req.uploadSubDir = subDir;
    const allAllowed = [
      ...config.upload.allowedImageTypes,
      ...config.upload.allowedDocumentTypes,
      ...config.upload.allowedVideoTypes,
    ];
    const upload = multer({
      storage,
      fileFilter: fileFilter(allAllowed),
      limits: { fileSize: config.upload.maxFileSizeMB * 1024 * 1024 },
    }).array(fieldName, maxCount);

    upload(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  };
};

/**
 * Get public URL for an uploaded file.
 */
function getFileUrl(filePath) {
  if (!filePath) return null;
  // Normalize path separators for URL
  const relativePath = path.relative(uploadDir, filePath).replace(/\\/g, '/');
  return `/uploads/${relativePath}`;
}

/**
 * Delete a file from disk.
 */
function deleteFile(filePath) {
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(uploadDir, filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    return true;
  }
  return false;
}

module.exports = {
  uploadImage,
  uploadDocument,
  uploadVideo,
  uploadMultiple,
  getFileUrl,
  deleteFile,
};

