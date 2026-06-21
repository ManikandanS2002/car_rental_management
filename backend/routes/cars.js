const express = require('express');
const Car = require('../models/Car');
const { protect, admin } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');
const router = express.Router();

// ─── GET ALL CARS (Public) ───────────────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const cars = await Car.find().sort({ createdAt: -1 });
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── GET SINGLE CAR (Public) ─────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).json({ message: 'Car not found' });
        res.json(car);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── ADD A CAR (Admin only, with Cloudinary image upload) ───────────────────
router.post('/', protect, admin, upload.array('images', 4), async (req, res) => {
    try {
        const { name, model, plateNumber, ratePerHour, year } = req.body;

        // Validation
        if (!name || !model || !plateNumber || !ratePerHour || !year) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check for duplicate plate number
        const existing = await Car.findOne({ plateNumber: plateNumber.toUpperCase() });
        if (existing) return res.status(400).json({ message: 'A car with this plate number already exists' });

        // Collect image URLs from Cloudinary (via multer-storage-cloudinary)
        const images = req.files ? req.files.map(file => file.path) : [];

        const car = new Car({
            name,
            model,
            plateNumber: plateNumber.toUpperCase(),
            ratePerHour: Number(ratePerHour),
            year: Number(year),
            images,
            status: 'available'
        });

        await car.save();
        res.status(201).json({ message: 'Car added successfully', car });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── UPDATE A CAR (Admin only) ───────────────────────────────────────────────
router.put('/:id', protect, admin, upload.array('images', 4), async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).json({ message: 'Car not found' });

        const { name, model, plateNumber, ratePerHour, year, status } = req.body;

        // Update fields
        if (name) car.name = name;
        if (model) car.model = model;
        if (plateNumber) car.plateNumber = plateNumber.toUpperCase();
        if (ratePerHour) car.ratePerHour = Number(ratePerHour);
        if (year) car.year = Number(year);
        if (status) car.status = status;

        // Append new images if uploaded
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => file.path);
            car.images = [...car.images, ...newImages];
        }

        await car.save();
        res.json({ message: 'Car updated successfully', car });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── DELETE A CAR (Admin only) ───────────────────────────────────────────────
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).json({ message: 'Car not found' });

        await car.deleteOne();
        res.json({ message: 'Car deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;