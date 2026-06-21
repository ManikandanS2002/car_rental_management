const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

const makeAdmin = async () => {
    // Connect to MongoDB
    await connectDB();

    const email = process.argv[2];

    if (!email) {
        console.error('❌ Please provide the email address of the user.');
        console.log('👉 Usage: node make-admin.js <user-email>');
        process.exit(1);
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            console.error(`❌ No user found with email: ${email}`);
            process.exit(1);
        }

        if (user.role === 'admin') {
            console.log(`✅ User ${email} is already an admin.`);
            process.exit(0);
        }

        user.role = 'admin';
        await user.save();

        console.log(`🎉 Success! User ${email} has been promoted to Admin.`);
        console.log(`You can now log in to the admin dashboard at /admin`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating user:', error);
        process.exit(1);
    }
};

makeAdmin();
