
require('dotenv').config();

async function main() {
  const response = await fetch(
    'http://localhost:' + (process.env.PORT || 3000) + '/api/auth/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'mariem@isetch.tn',
        motDePasse: 'Etudiant123!'
      })
    }
  );

  console.log('STATUS:', response.status);
  console.log('RESULTAT:', await response.json());
}

main().catch(console.error);
