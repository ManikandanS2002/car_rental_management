const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema({
    name: { type: String, required: true },
    model: { type: String, required: true },
    plateNumber: { type: String, required: true, unique: true },
    ratePerHour: { type: Number, required: true },
    year: { type: Number, required: true },
    images: [{ type: String }], // Array of Cloudinary URLs
    status: { type: String, default: 'available' }
}, { timestamps: true });

module.exports = mongoose.model('Car', CarSchema);