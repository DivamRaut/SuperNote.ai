const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    course: {
        type: String,
        required: true
    },
    semester: {
        type: String, // Keep as string to handle "Semester 1" etc if needed, or number
        required: true
    },
    unitNumber: {
        type: String,
        required: true
    },
    content: {
        type: String, // Stores the text content of the note
    },
    description: {
        type: String,
    },
    description: {
        type: String,
    },
    fileId: {
        type: mongoose.Schema.Types.ObjectId,
    },
    fileName: {
        type: String,
    },
    uploadedBy: {
        type: String, // Firebase UID or Email
        required: true
    },
    uploaderName: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Public', 'Private', 'Draft'],
        default: 'Public'
    },
    uploadDate: { // Field requested by User (can be same as createdAt or user-specified)
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Note', NoteSchema);
