const multer = require('multer');
const { GridFsStorage } = require('multer-gridfs-storage');
const mongoose = require('mongoose');

let upload;
let gfsBucket;

const fs = require('fs');

const initStorage = (dbPromise) => {
    // Ensure uploads directory exists for temporary storage
    if (!fs.existsSync('uploads')) {
        fs.mkdirSync('uploads');
    }

    // Use disk storage for robustness
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, 'uploads/')
        },
        filename: function (req, file, cb) {
            cb(null, Date.now() + '-' + file.originalname)
        }
    });

    upload = multer({ storage: storage });
};

const connectGridFS = (connection) => {
    gfsBucket = new mongoose.mongo.GridFSBucket(connection.db, {
        bucketName: 'uploads'
    });
    console.log("GridFS Bucket Initialized");
};

const getBucket = () => {
    if (!gfsBucket) {
        throw new Error("GridFS Bucket not initialized");
    }
    return gfsBucket;
}

const getUpload = () => {
    if (!upload) {
        throw new Error("Upload middleware not initialized");
    }
    return upload;
}

module.exports = { initStorage, connectGridFS, getBucket, getUpload };
