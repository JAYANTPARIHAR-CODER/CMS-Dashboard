const { Client } = require("pg");
const DATABASE_URL =
  "postgresql://avnadmin:AVNS_ipiSo_m5wHeOfon80wc@pg-karn-database-5.e.aivencloud.com:21844/defaultdb";

async function run() {
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  const res = await client.query(
    "SELECT migration_name, applied_steps_count, finished_at FROM _prisma_migrations ORDER BY finished_at DESC LIMIT 10",
  );
  console.log(res.rows);
  await client.end();
}
run();
