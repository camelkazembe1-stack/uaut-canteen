const firebaseConfig = {
  apiKey: 'AIzaSyAGYva9Y7VhynSlcclsZYAsAYL4kDExM2U',
  authDomain: 'jamal-multisystem-managment.firebaseapp.com',
  projectId: 'jamal-multisystem-managment',
  storageBucket: 'jamal-multisystem-managment.firebasestorage.app',
  messagingSenderId: '59322369550',
  appId: '1:59322369550:web:aefc7c08b98056fa9d9e5f',
  measurementId: 'G-7RFY4ZX0T0'
};

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json(firebaseConfig);
};
