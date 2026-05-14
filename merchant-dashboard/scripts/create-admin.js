const admin = require('firebase-admin');

// 1. Scarica il file JSON della Service Account da Firebase Console:
// Project Settings -> Service Accounts -> Generate New Private Key
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const email = 'admin@uniway.it'; // Cambia con la tua email
const password = 'PasswordSicura123!'; // Cambia con la tua password

async function createSuperAdmin() {
  try {
    // Crea l'utente
    const user = await admin.auth().createUser({
      email,
      password,
      displayName: 'Super Admin',
    });

    // Assegna i Custom Claims (Permessi Super Admin)
    await admin.auth().setCustomUserClaims(user.uid, {
      role: 'super_admin',
      super_admin: true
    });

    console.log('✅ Super Admin creato con successo:', user.uid);
    console.log('Email:', email);
    console.log('Ora puoi loggarti nella dashboard!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Errore nella creazione:', error);
    process.exit(1);
  }
}

createSuperAdmin();
