const mongoose = require('mongoose');

const connectDB = async (retries = 3, baseDelay = 2000) => {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/auction_system';
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await mongoose.connect(mongoURI);
            console.log("✅ DB Connected");
            return;
        } catch (err) {
            console.error(`❌ DB Connection attempt ${attempt}/${retries} failed:`, err.message);
            if (attempt >= retries) {
                console.error("❌ All DB connection attempts exhausted. Exiting.");
                process.exit(1);
            }
            const delay = baseDelay * Math.pow(2, attempt - 1);
            console.log(`⏳ Retrying in ${delay / 1000}s...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
};

module.exports = connectDB;
