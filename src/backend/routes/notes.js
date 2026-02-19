const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { getUpload, getBucket } = require('../config/gridfs');
const Note = require('../models/Note');
const verifyToken = require('../middleware/auth');

// @route   POST /api/notes/upload
// @desc    Upload file and create note metadata
// @access  Private
// Use lazy middleware execution to allow GridFS to initialize
router.post('/upload', verifyToken, (req, res, next) => {
    console.log("Starting upload middleware...");
    const upload = getUpload();
    upload.single('file')(req, res, (err) => {
        if (err) {
            console.error("Multer Error:", err);
            return res.status(500).json({ message: 'File upload error', error: err.message });
        }
        console.log("Upload middleware finished. File:", req.file ? req.file.filename : 'No file');
        next();
    });
}, async (req, res) => {
    try {
        const { title, subject, description, course, semester, unitNumber, content, uploadDate, uploaderName, status } = req.body;
        let fileId = null;
        let filename = null;

        console.log("Checking for duplicates with:", {
            uploaderUid: req.user.uid,
            course,
            semester,
            subject,
            unitNumber
        });

        // Check for existing note by this user for this specific unit
        const existingNote = await Note.findOne({
            uploaderUid: req.user.uid,
            course,
            semester,
            subject,
            unitNumber
        });

        console.log("Duplicate check result:", existingNote ? "Found" : "Not Found");

        if (existingNote) {
            // Clean up the uploaded file immediately if it exists
            if (req.file) {
                const fs = require('fs');
                fs.unlink(req.file.path, (err) => {
                    if (err) console.error("Failed to delete temp file:", err);
                });
            }
            return res.status(400).json({
                message: 'You have already uploaded a note for this unit. Please delete the existing one to upload a new version.'
            });
        }

        if (req.file) {
            const bucket = getBucket();
            const fs = require('fs');

            filename = req.file.filename;
            const uploadStream = bucket.openUploadStream(filename); // Use generated filename
            fileId = uploadStream.id;

            await new Promise((resolve, reject) => {
                const readStream = fs.createReadStream(req.file.path);
                readStream.pipe(uploadStream)
                    .on('error', (err) => reject(err))
                    .on('finish', () => resolve());
            });

            // Clean up temp file
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("Failed to delete temp file:", err);
            });
        }

        // Create Note metadata
        const newNote = new Note({
            title,
            subject,
            description: description || content, // Use content as description if desc is missing
            content,
            course,
            semester,
            unitNumber,
            fileId: fileId,
            fileName: filename,
            uploadedBy: req.user.uid,
            uploaderName: uploaderName || req.user.email.split('@')[0], // Use properly passed name
            uploadDate: uploadDate || new Date(), // Use passed date or current
            status: status || 'Public' // Default to Public
        });

        const savedNote = await newNote.save();
        res.json({ success: true, message: 'File uploaded successfully', note: savedNote });
    } catch (err) {
        console.error("Server Error during upload:", err);
        // Attempt cleanup if file exists
        if (req.file) {
            const fs = require('fs');
            fs.unlink(req.file.path, (e) => { });
        }
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// @route   GET /api/notes/search
// @desc    Search notes by query
// @access  Public
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);

        const notes = await Note.find({
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { subject: { $regex: q, $options: 'i' } },
                { course: { $regex: q, $options: 'i' } }
            ]
        }).sort({ createdAt: -1 });

        res.json(notes);
    } catch (err) {
        console.error("Search Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/notes/subjects
// @desc    Get all distinct subjects
// @access  Public
router.get('/subjects', async (req, res) => {
    try {
        const subjects = await Note.distinct('subject');
        res.json(subjects.filter(s => s));
    } catch (err) {
        console.error("Error fetching subjects:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/notes
// @desc    Get all notes (supports ?subject=, ?course=, ?uploadedBy= filtering)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { subject, course, uploadedBy } = req.query;
        let query = {};
        // Case-insensitive filtering
        if (subject) query.subject = { $regex: new RegExp(`^${subject}$`, 'i') };
        if (course) query.course = { $regex: new RegExp(`^${course}$`, 'i') };
        if (uploadedBy) query.uploadedBy = uploadedBy;

        console.log("Fetching notes with query:", query);
        const notes = await Note.find(query).sort({ createdAt: -1 });
        console.log(`Found ${notes.length} notes`);
        res.json(notes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/notes/:id
// @desc    Get single note by ID (Metadata)
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }
        res.json(note);
    } catch (err) {
        console.error(err);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Note not found' });
        }
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/notes/:id/download
// @desc    Stream the file associated with the note
// @access  Public
router.get('/:id/download', async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }
        if (!note.fileId) {
            return res.status(404).json({ message: 'No file attached to this note' });
        }

        const bucket = getBucket();
        const downloadStream = bucket.openDownloadStream(note.fileId);

        downloadStream.on('error', () => {
            res.status(404).json({ message: 'File not found in GridFS' });
        });

        // Set headers for PDF
        res.set('Content-Type', 'application/pdf');
        res.set('Content-Disposition', `inline; filename="${note.fileName}"`);

        downloadStream.pipe(res);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   DELETE /api/notes/:id
// @desc    Delete a note and its file
// @access  Private
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        // Check if the user deleting is the owner
        if (note.uploadedBy !== req.user.uid) {
            return res.status(403).json({ message: 'Not authorized to delete this note' });
        }

        const bucket = getBucket();

        if (note.fileId) {
            try {
                // Delete from GridFS
                await bucket.delete(note.fileId);
            } catch (fileErr) {
                console.warn("File deletion failed (might check if it exists):", fileErr.message);
                // Continue to delete metadata even if file delete fails (or file missing)
            }
        }

        // Delete metadata
        await Note.findByIdAndDelete(req.params.id);

        res.json({ message: 'Note deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// @route   PUT /api/notes/:id
// @desc    Update a note's metadata
// @access  Private
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        // Check ownership
        if (note.uploadedBy !== req.user.uid) {
            return res.status(403).json({ message: 'Not authorized to update this note' });
        }

        const { title, status, subject, course, semester, unitNumber } = req.body;

        // Update fields if provided
        if (title) note.title = title;
        if (status) note.status = status;
        if (subject) note.subject = subject;
        if (course) note.course = course;
        if (semester) note.semester = semester;
        if (unitNumber) note.unitNumber = unitNumber;

        const updatedNote = await note.save();
        res.json({ success: true, message: 'Note updated successfully', note: updatedNote });
    } catch (err) {
        console.error("Update Error:", err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
