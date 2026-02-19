const mongoose = require('mongoose');
const Note = require('./models/Note');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const count = await Note.countDocuments();
        console.log(`Total Notes: ${count}`);

        const distinctSubjects = await Note.distinct('subject');
        console.log('Distinct Subjects:', distinctSubjects);

    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
};

connectDB();
