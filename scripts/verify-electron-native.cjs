// Verifies better-sqlite3 loads under Electron (not system Node).
try {
  require('better-sqlite3');
  console.log('better-sqlite3: OK for Electron');
  process.exit(0);
} catch (err) {
  console.error('better-sqlite3 failed to load under Electron:');
  console.error(err.message);
  console.error('\nRun: npm run rebuild:electron');
  process.exit(1);
}
