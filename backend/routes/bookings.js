const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { protect, admin } = require('../middleware/authMiddleware');

// ─── 1. CREATE A BOOKING (Logged in users only) ──────────────────────────────
router.post('/', protect, async (req, res) => {
    try {
        const { carId, startDate, endDate, totalHours, totalPrice } = req.body;

        if (!carId || !startDate || !endDate || !totalHours || !totalPrice) {
            return res.status(400).json({ message: 'All booking fields are required' });
        }

        // Check car exists
        const car = await Car.findById(carId);
        if (!car) return res.status(404).json({ message: 'Car not found' });

        // Server-side recalculation of price and hours for security
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffMs = end.getTime() - start.getTime();
        
        if (diffMs <= 0) return res.status(400).json({ message: 'End time must be after start time' });
        
        const calculatedHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
        const calculatedPrice = calculatedHours * car.ratePerHour;

        if (totalHours !== calculatedHours || totalPrice !== calculatedPrice) {
            return res.status(400).json({ message: 'Price calculation mismatch. Please refresh and try again.' });
        }

        // Check for date collisions (only block if there is a confirmed booking)
        const conflictingBookings = await Booking.find({
            car: carId,
            status: 'confirmed',
            $or: [
                { startDate: { $lt: new Date(endDate) }, endDate: { $gt: new Date(startDate) } }
            ]
        });

        if (conflictingBookings.length > 0) {
            return res.status(400).json({ message: 'Car is already booked for the selected time slot' });
        }

        const booking = new Booking({
            user: req.user.userId,
            car: carId,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            totalHours,
            totalPrice
        });

        await booking.save();
        res.status(201).json({ message: 'Booking request submitted successfully', booking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── 2. GET USER'S BOOKING HISTORY (Logged in users only) ───────────────────
router.get('/my-bookings', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user.userId })
            .populate('car', 'name model plateNumber year images ratePerHour')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── 3. GET ALL BOOKINGS (Admin only) ────────────────────────────────────────
router.get('/', protect, admin, async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user', 'email mobile')
            .populate('car', 'name model plateNumber ratePerHour')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── 4. CONFIRM BOOKING & ADVANCE (Admin only) ───────────────────────────────
router.put('/:id/confirm', protect, admin, async (req, res) => {
    try {
        const { advanceReceived } = req.body;
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.status = 'confirmed';
        booking.paymentStatus = (advanceReceived >= booking.totalPrice) ? 'paid' : (advanceReceived > 0 ? 'partial' : 'pending');
        booking.advanceReceived = advanceReceived || 0;
        await booking.save();

        await Car.findByIdAndUpdate(booking.car, { status: 'booked' });

        // Auto-cancel any overlapping pending requests
        await Booking.updateMany({
            car: booking.car,
            status: 'pending',
            _id: { $ne: booking._id },
            $or: [
                { startDate: { $lt: booking.endDate }, endDate: { $gt: booking.startDate } }
            ]
        }, { status: 'cancelled' });

        res.json({ message: 'Booking confirmed and advance recorded', booking });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── 5. CANCEL BOOKING (User can cancel their own pending booking) ───────────
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        // Only the owner or admin can cancel
        const isOwner = booking.user.toString() === req.user.userId;
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to cancel this booking' });
        }

        if (booking.status === 'completed') {
            return res.status(400).json({ message: 'Cannot cancel a completed booking' });
        }

        booking.status = 'cancelled';
        await booking.save();

        // Free up the car if it was confirmed/booked
        await Car.findByIdAndUpdate(booking.car, { status: 'available' });

        res.json({ message: 'Booking cancelled successfully', booking });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─── 6. MARK BOOKING COMPLETE & FINAL PAYMENT (Admin only) ───────────────────
router.put('/:id/complete', protect, admin, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.status = 'completed';
        booking.paymentStatus = 'paid';
        await booking.save();

        // Free up the car
        await Car.findByIdAndUpdate(booking.car, { status: 'available' });

        res.json({ message: 'Booking completed and balance marked as paid', booking });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;