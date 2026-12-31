'use strict';

const admin = require('firebase-admin');

const DAY_MS = 24 * 60 * 60 * 1000;
const INACTIVE_DAYS = 5;
const PAGE_SIZE = 400;
const LEGACY_OWNER_NAME = 'kazembe said jamal';
const LEGACY_OWNER_PHONE = '0780526437';

function timestampMillis(value) {
  if (!value) return null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value._seconds === 'number') return value._seconds * 1000;
  return null;
}

function isLegacyOwner(data) {
  const name = String(data.name || '').trim().toLowerCase();
  const phone = String(data.phone || '').split('').filter(char => char >= '0' && char <= '9').join('');
  return name === LEGACY_OWNER_NAME && phone === LEGACY_OWNER_PHONE;
}

function send(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

module.exports = async function cleanupInactiveCustomers(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });

  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== 'Bearer ' + secret) {
    return send(res, 401, { error: 'Unauthorized' });
  }

  const serviceAccountValue = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountValue) {
    return send(res, 500, { error: 'Firebase service account is not configured' });
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountValue);
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }
    if (!admin.apps.length) {
      admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    }

    const db = admin.firestore();
    const adminProfiles = db.collection('admins');
    const cutoff = Date.now() - INACTIVE_DAYS * DAY_MS;
    let cursor = null;
    let scanned = 0;
    let deletedProfiles = 0;
    let initializedProfiles = 0;
    let protectedOwners = 0;

    while (true) {
      let query = db.collection('users')
        .orderBy(admin.firestore.FieldPath.documentId())
        .limit(PAGE_SIZE);
      if (cursor) query = query.startAfter(cursor);

      const snapshot = await query.get();
      if (snapshot.empty) break;

      const batch = db.batch();
      let writes = 0;
      scanned += snapshot.size;

      for (const userDoc of snapshot.docs) {
        const data = userDoc.data() || {};
        if (isLegacyOwner(data)) {
          protectedOwners++;
          continue;
        }

        const lastSeen = timestampMillis(data.lastSeenAt);
        if (lastSeen === null) {
          const ownerDoc = await adminProfiles.doc(userDoc.id).get();
          if (ownerDoc.exists) {
            protectedOwners++;
            continue;
          }
          // Existing profiles get a five-day grace period from the first cleanup run.
          batch.update(userDoc.ref, {
            lastSeenAt: admin.firestore.FieldValue.serverTimestamp()
          });
          initializedProfiles++;
          writes++;
          continue;
        }

        if (lastSeen > cutoff) continue;

        const ownerDoc = await adminProfiles.doc(userDoc.id).get();
        if (ownerDoc.exists) {
          protectedOwners++;
          continue;
        }

        // Delete only the customer profile. Auth accounts, orders and sales are untouched.
        batch.delete(userDoc.ref);
        deletedProfiles++;
        writes++;
      }

      if (writes) await batch.commit();
      cursor = snapshot.docs[snapshot.docs.length - 1];
      if (snapshot.size < PAGE_SIZE) break;
    }

    return send(res, 200, {
      success: true,
      inactiveDays: INACTIVE_DAYS,
      scanned,
      deletedProfiles,
      initializedProfiles,
      protectedOwners
    });
  } catch (error) {
    console.error('Inactive customer cleanup failed:', error);
    return send(res, 500, { error: 'Inactive customer cleanup failed' });
  }
};
