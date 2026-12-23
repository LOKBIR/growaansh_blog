import { execSync } from 'node:child_process';
import pg from 'pg';

const { Pool } = pg;

const localUrl = process.env.LOCAL_DATABASE_URL;
if (!localUrl) throw new Error('LOCAL_DATABASE_URL is required.');

const neonUrl = execSync(
  'neon connection-string --project-id holy-bonus-38140156',
  { encoding: 'utf8' }
)
  .trim()
  .split('\n')
  .pop()
  .trim();

const local = new Pool({ connectionString: localUrl });
const neon = new Pool({ connectionString: neonUrl });

const tables = [
  'site_content',
  'public_notices',
  'contact_inquiries',
  'newsletter_subscribers',
  'admin_notifications',
  'page_views',
];

for (const table of tables) {
  const { rows } = await local.query(`SELECT * FROM "${table}"`);
  let inserted = 0;
  for (const row of rows) {
    const cols = Object.keys(row);
    const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
    await neon.query(
      `INSERT INTO "${table}" (${cols.map((c) => `"${c}"`).join(', ')})
       VALUES (${placeholders})
       ON CONFLICT DO NOTHING`,
      cols.map((c) => row[c])
    );
    inserted += 1;
  }
  console.log(`${table}: ${inserted} rows copied`);

  try {
    await neon.query(
      `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1))`
    );
  } catch {
    // table has no serial id column
  }
}

await local.end();
await neon.end();
console.log('Migration complete.');
