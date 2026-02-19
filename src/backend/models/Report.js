const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    noteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Note',
        required: true
    },
    noteTitle: {
        type: String,
        required: true
    },
    reportedBy: {
        type: String, // User Email
        required: true
    },
    reportReason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: 'Pending' // Pending, Reviewed, Resolved
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Report', ReportSchema);
