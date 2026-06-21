const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const path = require('path');
const { Readable } = require('stream');
require('dotenv').config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Custom Multer Storage Engine for Cloudinary v2 ─────────────────────────
const cloudinaryStorage = {
    _handleFile(req, file, cb) {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'gayu_cars',
                allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
                transformation: [{ width: 1200, height: 800, crop: 'limit' }],
            },
            (error, result) => {
                if (error) return cb(error);
                cb(null, { path: result.secure_url, filename: result.public_id });
            }
        );

        // Pipe the file buffer into Cloudinary's upload stream
        const readable = new Readable();
        readable._read = () => {};
        readable.push(file.stream ? undefined : null);

        if (file.stream) {
            file.stream.pipe(uploadStream);
        } else {
            cb(new Error('File stream not available'));
        }
    },
    _removeFile(req, file, cb) {
        cloudinary.uploader.destroy(file.filename, cb);
    }
};

// Use memoryStorage for files, then upload via buffer
const memStorage = multer.memoryStorage();
const memUpload = multer({ storage: memStorage });

// Middleware that reads buffer and uploads to cloudinary
const uploadToCloudinary = async (buffer, originalname) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'gayu_cars',
                allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
                transformation: [{ width: 1200, height: 800, crop: 'limit' }],
            },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        const readable = new Readable();
        readable.push(buffer);
        readable.push(null);
        readable.pipe(stream);
    });
};

// Wrapper middleware: multer memory → cloudinary upload → attach .path to files
const upload = {
    array: (fieldName, maxCount) => {
        const multerMiddleware = memUpload.array(fieldName, maxCount);
        return async (req, res, next) => {
            multerMiddleware(req, res, async (err) => {
                if (err) return next(err);
                if (!req.files || req.files.length === 0) return next();

                // Only attempt cloudinary upload if credentials are configured
                if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
                    // No real cloudinary — use placeholder URLs
                    req.files = req.files.map(f => ({ ...f, path: '' }));
                    return next();
                }

                try {
                    const uploadedFiles = await Promise.all(
                        req.files.map(async (file) => {
                            const result = await uploadToCloudinary(file.buffer, file.originalname);
                            return { ...file, path: result.secure_url, filename: result.public_id };
                        })
                    );
                    req.files = uploadedFiles;
                    next();
                } catch (uploadErr) {
                    next(uploadErr);
                }
            });
        };
    },
    single: (fieldName) => {
        const multerMiddleware = memUpload.single(fieldName);
        return async (req, res, next) => {
            multerMiddleware(req, res, async (err) => {
                if (err) return next(err);
                if (!req.file) return next();
                if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
                    req.file = { ...req.file, path: '' };
                    return next();
                }
                try {
                    const result = await uploadToCloudinary(req.file.buffer, req.file.originalname);
                    req.file = { ...req.file, path: result.secure_url, filename: result.public_id };
                    next();
                } catch (uploadErr) {
                    next(uploadErr);
                }
            });
        };
    }
};

module.exports = { cloudinary, upload };