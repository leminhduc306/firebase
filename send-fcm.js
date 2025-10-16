/**
 * Node.js script to send FCM using Service Account (HTTP v1 via Admin SDK)
 * Usage:
 *   1) Place your service account JSON next to this file as firebase-admin-key.json
 *   2) npm i firebase-admin
 *   3) node send-fcm.js <FCM_TOKEN>
 */

const admin = require('firebase-admin');

try {
  const serviceAccount = require('./firebase-admin-key.json');
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
} catch (e) {
  console.error('Missing firebase-admin-key.json. Put your service account JSON here.');
  process.exit(1);
}

async function main() {
  const token = process.argv[2];
  if (!token) {
    console.log('Usage: node send-fcm.js <FCM_TOKEN>');
    process.exit(1);
  }

  const message = {
    notification: { title: 'Test FCM', body: 'Xin chào từ Firebase Admin!' },
    data: { screen: 'Profile', type: 'test' },
    token,
    android: { priority: 'high', notification: { channelId: 'default', sound: 'default' } },
    apns: { payload: { aps: { sound: 'default', badge: 1 } } },
  };

  try {
    const res = await admin.messaging().send(message);
    console.log('Sent:', res);
  } catch (err) {
    console.error('Send error:', err.message);
  }
}

main();


