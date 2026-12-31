const firebaseConfig = {
  apiKey: 'AIzaSyCbtr-vJdu011Bx4lDZahGNN5KhSz3i0Mc',
  authDomain: 'kazembe-jamal.firebaseapp.com',
  projectId: 'kazembe-jamal',
  storageBucket: 'kazembe-jamal.firebasestorage.app',
  messagingSenderId: '920962920363',
  appId: '1:920962920363:web:01f0516614a2c2bcf72cee',
  measurementId: 'G-JS7KT5GMXB'
};

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json(firebaseConfig);
};
