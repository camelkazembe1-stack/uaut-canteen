# UAUT Canteen

Responsive canteen ordering and management website built for Vercel + Firebase.

## Deploy
1. Import this repository into Vercel.
2. The Firebase web configuration is already set in `api/config.js`; no Firebase configuration environment variables are required in Vercel.
3. In Firebase Authentication, enable **Anonymous** sign-in.
4. Publish the contents of `firestore.rules` in Firebase Console → Firestore Database → Rules.
5. Ensure the deployed Vercel hostname is listed under Firebase Authentication → Settings → Authorized domains.
6. Deploy. The root URL opens the customer interface directly.

## Firebase project
This app uses the existing Firebase project `jamal-multisystem-managment`.
The Firebase web configuration is public client configuration, not a private service-account credential. Never add Firebase Admin SDK private keys or service-account JSON to this repository.

## First setup
- Registration asks only for full name and phone number. No OTP, password, or PIN is requested. Firebase anonymous authentication maintains the session in the same browser. This is a lightweight no-password registration, not verified phone-number authentication; users cannot securely recover the same account on a different browser/device.
- Add menu documents in Firestore collection `menu` with fields:
  `name` (string), `category` (string), `price` (number, TZS), `description` (string), `image` (string URL), `available` (boolean).
- Admin access is deliberately **not** granted merely because a visitor types an admin's name and phone number. That would let anyone impersonate the owner. Register the owner's account on the actual owner browser, then copy that account's Firebase Authentication UID from Firebase Console → Authentication → Users. In Firestore create document `admins/{UID}` with `active: true`. The registration form remains name + phone only. This one-time owner provisioning is required to secure administrative privileges.
- Owner profile details: **Kazembe Said Jamal**, phone **0780526437**. These details are profile information, not proof of identity.

## Included
- Responsive customer home, searchable/categorized menu, cart and order submission.
- Customer profile, order history and confirmation, feedback.
- Admin dashboard, order status management, menu availability and customer directory.
- Firestore security rules restrict customer records and orders to their owners and admin-only management actions.

## Notes
- Customer ordering and data features require Anonymous Authentication and published Firestore rules in the configured Firebase project.
- Menu items are added by the owner through the Admin → Manage menu page after admin provisioning.
- This project does not send SMS or external notifications; order confirmation/status is visible in the website.
