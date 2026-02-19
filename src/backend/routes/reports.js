const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const adminAuth = require('../middleware/adminAuth');
// Note: User auth for reporting is handled by Frontend context mostly, 
// but we can add a middleware verifyToken if we want to be strict.
// For now, we trust the valid email passed from frontend for simplicity.

// @route   POST /api/reports
// @desc    Create a new report (User Action)
// @access  Public (Authenticated by frontend context)
router.post('/', async (req, res) => {
    try {
        const { noteId, noteTitle, reportedBy, reportReason } = req.body;

        if (!noteId || !reportedBy || !reportReason) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const newReport = new Report({
            noteId,
            noteTitle,
            reportedBy,
            reportReason
        });

        await newReport.save();
        res.status(201).json({ message: 'Report submitted successfully' });
    } catch (err) {
        console.error("Report Create Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});



module.exports = router;
