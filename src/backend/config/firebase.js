const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

// Initialize Firebase Admin with credentials from environment variables
// In production, you might want to use a service-account.json file
// For this example, we'll assume env vars are populated
const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined,
};

if (!admin.apps.length) {
    if (serviceAccount.projectId && serviceAccount.clientEmail && serviceAccount.privateKey) {
        try {
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                // databaseURL: "https://your-project.firebaseio.com" // Optional
            });
            console.log("Firebase Admin Initialized Successfully");
        } catch (error) {
            console.error("Firebase Admin Initialization Error:", error);
        }
    } else {
        console.warn("WARNING: Firebase Admin credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are missing in .env. Authentication features will fail.");
    }
}

module.exports = admin;
