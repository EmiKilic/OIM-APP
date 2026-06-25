import { initializeApp, getApps } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyBNkulbru256mFnbviiSu5YiojV1HQvbrs',
  authDomain: 'oim-app.firebaseapp.com',
  databaseURL: 'https://oim-app-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'oim-app',
  storageBucket: 'oim-app.firebasestorage.app',
  messagingSenderId: '567427141609',
  appId: '1:567427141609:web:9c1dbd0e92f29fddab0578',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getDatabase(app);
