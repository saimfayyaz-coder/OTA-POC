#!/usr/bin/env node
/**
 * Rolls back an Android OTA release by its release number: disables every enabled bundle deployed
 * as that release. Phones on it move back to the newest enabled bundle for their native build on
 * their next launch.
 *
 *   node scripts/ota-rollback.js 1.1.9           production (default)
 *   node scripts/ota-rollback.js 1.1.9 stage     staging (or dev)
 */
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CHANNELS = { dev: 'dev', stage: 'staging', prod: 'production' };

const fail = message => {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
};

const hotUpdater = (args, options = {}) =>
  spawnSync('npx', ['hot-updater', ...args], {
    cwd: ROOT,
    shell: process.platform === 'win32',
    encoding: 'utf8',
    ...options,
  });

const [release, target = 'prod'] = process.argv.slice(2);
const channel = CHANNELS[target];
if (!release || !channel) {
  fail('Usage: npm run ota:rollback -- <release> [dev | stage | prod]   e.g. npm run ota:rollback -- 1.1.9');
}

const listed = hotUpdater(['bundle', 'list', '-c', channel, '-p', 'android', '--json', '--limit', '100']);
const json = listed.stdout.slice(listed.stdout.indexOf('['));
if (listed.status !== 0 || !json) {
  fail(`Couldn't list bundles:\n${listed.stderr || listed.stdout}`);
}
const bundles = JSON.parse(json);

const isRelease = bundle => bundle.message === release || bundle.message === `${release}-dev`;
const targets = bundles.filter(bundle => isRelease(bundle) && bundle.enabled);
if (targets.length === 0) {
  const disabled = bundles.some(isRelease);
  fail(
    disabled
      ? `Release ${release} on ${channel} is already disabled.`
      : `No bundle labelled ${release} on ${channel}. See them with: npx hot-updater bundle list -c ${channel} -p android`,
  );
}

for (const bundle of targets) {
  console.log(`\n→ Disabling ${release} (${bundle.id}) on ${channel}`);
  if (hotUpdater(['bundle', 'disable', bundle.id, '-y'], { stdio: 'inherit' }).status !== 0) {
    fail(`Couldn't disable ${bundle.id}.`);
  }

  // The list is newest first: the next enabled bundle for the same native build takes over
  const fallback = bundles.find(
    other =>
      other.enabled &&
      !isRelease(other) &&
      other.fingerprint_hash === bundle.fingerprint_hash &&
      other.created_at_ms < bundle.created_at_ms,
  );
  console.log(
    `✔ Phones on ${release} move back to ${
      fallback
        ? `release ${fallback.message} (${fallback.id}), or to their APK's own JS if the APK is newer,`
        : 'the JS built into their APK'
    } on their next launch.`,
  );
}
console.log('');
