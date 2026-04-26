const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
const absolutePath = path.resolve(__dirname, serviceAccountPath);

if (fs.existsSync(absolutePath)) {
  const serviceAccount = require(absolutePath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
  console.log('✅ Firebase Admin initialized with Service Account.');
} else {
  console.warn('⚠️ serviceAccountKey.json not found. Custom tokens and admin functions will not work.');
  admin.initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || 'librafolio'
  });
}

module.exports = admin;
