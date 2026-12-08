/**
 * Pause & Vibe - Controlled Database Initialization Runner
 * Default mode is DRY-RUN / safety refuse unless `--confirm` is supplied.
 * Pass `--confirm` to run schema migrations, and optionally `--seed` to insert starter data.
 */

async function main() {
  const confirmed = process.argv.includes('--confirm');
  const includeSeed = process.argv.includes('--seed');

  if (!confirmed) {
    console.log('[INIT_DB] Refusing implicit database initialization.');
    console.log('Usage: node scripts/init-db.cjs --confirm [--seed]');
    process.exit(1);
  }

  console.log('[INIT_DB] Initializing Pause & Vibe database schema...');
  const { runSchemaMigrations, seedInitialData } = await import('../server/db.js');
  await runSchemaMigrations({ allowExplicitInit: true });
  console.log('[INIT_DB] Schema migration complete.');

  if (includeSeed) {
    await seedInitialData({ allowExplicitSeed: true });
    console.log('[INIT_DB] Initial seed check complete.');
  } else {
    console.log('[INIT_DB] Seed skipped (pass --seed to populate initial rows on empty tables).');
  }
}

main().catch((err) => {
  console.error('[INIT_DB_ERROR]', err?.message || err);
  process.exit(1);
});
