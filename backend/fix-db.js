const { Client } = require('pg');

const client = new Client({
  host: 'ep-patient-cell-aim88o80.c-4.us-east-1.aws.neon.tech',
  port: 5432,
  user: 'neondb_owner',
  password: 'npg_aLKw3nMCNs2E',
  database: 'neondb',
  ssl: { rejectUnauthorized: false }
});

async function run() {
  await client.connect();
  console.log('Connected to DB');
  const result = await client.query(`DELETE FROM users WHERE role = 'ADMIN'`);
  console.log(`Deleted ${result.rowCount} rows`);
  await client.end();
}

run().catch(console.error);
