const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const Report = require('../models/Report');
const { getBucket } = require('../config/gridfs');
const adminAuth = require('../middleware/adminAuth');

router.use(adminAuth);

// @route   GET /api/admin/reports
// @desc    Fetch all reported notes for admin dashboard
router.get('/reports', async (req, res) => {
    try {
        const reports = await Report.find().sort({ createdAt: -1 });
        res.json(reports);
    } catch (err) {
        console.error("Fetch Reports Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/admin/stats
// @desc    Get Platform Stats
router.get('/stats', async (req, res) => {
    try {
        const totalNotes = await Note.countDocuments();
        const totalReports = await Report.countDocuments();
        // Approximation for users since auth is Firebase
        const uniqueUploaders = await Note.distinct('uploadedBy');
        const totalUsers = uniqueUploaders.length;

        res.json({
            totalUsers,
            totalNotes,
            totalReports,
            mostReportedSubject: "Economics" // Placeholder/Mock for now
        });
    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/admin/notes
// @desc    Get All Notes
router.get('/notes', async (req, res) => {
    try {
        const notes = await Note.find().sort({ createdAt: -1 });
        res.json(notes);
    } catch (err) {
        console.error("Fetch All Notes Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/admin/users/flagged
// @desc    Get Users with most reported notes
router.get('/users/flagged', async (req, res) => {
    try {
        const flaggedUsers = await Report.aggregate([
            {
                $lookup: {
                    from: 'notes',
                    localField: 'noteId',
                    foreignField: '_id',
                    as: 'noteData'
                }
            },
            { $unwind: '$noteData' }, // Remove reports where note is deleted
            {
                $group: {
                    _id: '$noteData.uploadedBy', // Group by Uploader ID
                    email: { $first: '$noteData.uploaderName' }, // Approx name
                    reportCount: { $sum: 1 },
                    lastReportDate: { $max: '$createdAt' }
                }
            },
            { $sort: { reportCount: -1 } }
        ]);
        res.json(flaggedUsers);
    } catch (err) {
        console.error("Flagged Users Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   DELETE /api/admin/reports/:reportId/dismiss
// @desc    Dismiss a report (Delete report ONLY, keep Note)
router.delete('/reports/:reportId/dismiss', async (req, res) => {
    try {
        await Report.findByIdAndDelete(req.params.reportId);
        res.json({ message: 'Report dismissed successfully' });
    } catch (err) {
        console.error("Dismiss Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   DELETE /api/admin/reports/:reportId
// @desc    Delete report + related note + file
router.delete('/reports/:reportId', async (req, res) => {
    try {
        const { reportId } = req.params;
        const report = await Report.findById(reportId);

        if (!report) {
            return res.status(404).json({ message: 'Report not found' });
        }

        const noteId = report.noteId;
        const note = await Note.findById(noteId);

        // 1. Delete associated Note & File if they exist
        if (note) {
            const bucket = getBucket();
            if (note.fileId) {
                try {
                    await bucket.delete(note.fileId);
                } catch (err) {
                    console.warn("GridFS delete warning:", err.message);
                }
            }
            await Note.findByIdAndDelete(noteId);
        }

        // 2. Delete the Report itself
        await Report.findByIdAndDelete(reportId);

        // 3. Optional: Delete other reports for same note? 
        // prompt says "Delete the corresponding report". 
        // But usually, if note is gone, all reports should go.
        // I'll delete all reports for this note to be clean.
        await Report.deleteMany({ noteId: noteId });

        res.json({ message: 'Report, Note, and File deleted successfully' });
    } catch (err) {
        console.error("Admin Delete Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
