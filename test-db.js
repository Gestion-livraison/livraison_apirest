const pool = require('./db');

(async () => {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    console.log('Connexion réussie :', rows);
  } catch (err) {
    console.error('Échec de connexion :', err.message);
  } finally {
    await pool.end();
  }
})();