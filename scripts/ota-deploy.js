#!/usr/bin/env node
/**
 * Deploys an Android OTA bundle labelled with the JS release number: the "version" in package.json.
 *
 *   node scripts/ota-deploy.js stage   bumps the release (1.1.8 -> 1.1.9), deploys it to staging,
 *                                      and tags the commit ota-1.1.9
 *   node scripts/ota-deploy.js prod    deploys the same release to production, without a bump
 *   node scripts/ota-deploy.js dev     deploys to dev as 1.1.9-dev, without a bump
 *
 * Releases follow the native versionName in android/app/build.gradle: versionName 1.1 gives 1.1.1,
 * 1.1.2… When versionName changes (1.1 -> 2.0), the next stage release restarts at 2.0.1.
 * A failed deploy (such as a fingerprint mismatch) gives the number back.
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PACKAGE_JSON = path.join(ROOT, 'package.json');
const PACKAGE_LOCK = path.join(ROOT, 'package-lock.json');
const BUILD_GRADLE = path.join(ROOT, 'android', 'app', 'build.gradle');
const CHANNELS = { dev: 'dev', stage: 'staging', prod: 'production' };
const IS_WINDOWS = process.platform === 'win32';

const fail = message => {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
};

const run = (command, args, options = {}) =>
  spawnSync(command, args, { cwd: ROOT, shell: IS_WINDOWS, encoding: 'utf8', ...options });

const git = (...args) => run('git', args, { shell: false });

// "1.1" -> "1.1", "2.0.3" -> "2.0": the release number adds its own third part
const releaseBase = versionName => {
  const [major, minor = '0'] = versionName.split('.');
  if (!/^\d+$/.test(major) || !/^\d+$/.test(minor)) {
    fail(`versionName "${versionName}" in build.gradle must start with <major>.<minor>, like 1.1`);
  }
  return `${major}.${minor}`;
};

const readVersionName = () => {
  const match = fs.readFileSync(BUILD_GRADLE, 'utf8').match(/versionName\s+"([^"]+)"/);
  if (!match) {
    fail('versionName not found in android/app/build.gradle');
  }
  return match[1];
};

const readRelease = () => JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8')).version;

// Rewrites only the version line, so the rest of package.json keeps its formatting
const writeRelease = version => {
  const text = fs.readFileSync(PACKAGE_JSON, 'utf8');
  fs.writeFileSync(PACKAGE_JSON, text.replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`));
  if (fs.existsSync(PACKAGE_LOCK)) {
    const lock = JSON.parse(fs.readFileSync(PACKAGE_LOCK, 'utf8'));
    lock.version = version;
    if (lock.packages && lock.packages['']) {
      lock.packages[''].version = version;
    }
    fs.writeFileSync(PACKAGE_LOCK, `${JSON.stringify(lock, null, 2)}\n`);
  }
};

// The OTA number of a release in this versionName's line, or null when it belongs to another one
const otaNumber = (release, base) => {
  const suffix = release.startsWith(`${base}.`) ? release.slice(base.length + 1) : '';
  return /^\d+$/.test(suffix) ? Number(suffix) : null;
};

const isGitClean = () => {
  const status = git('status', '--porcelain');
  return status.status === 0 && status.stdout.trim() === '';
};

const tagExists = tag => git('rev-parse', '-q', '--verify', `refs/tags/${tag}`).status === 0;

const deploy = (channel, message) =>
  run('npx', ['hot-updater', 'deploy', '-p', 'android', '-c', channel, '-f', '-m', message], {
    stdio: 'inherit',
  }).status === 0;

const target = process.argv[2];
const channel = CHANNELS[target];
if (!channel) {
  fail(`Usage: node scripts/ota-deploy.js <${Object.keys(CHANNELS).join(' | ')}>`);
}

const versionName = readVersionName();
const base = releaseBase(versionName);
const current = readRelease();
const currentNumber = otaNumber(current, base);

if (target === 'dev') {
  const message = `${current}-dev`;
  console.log(`\n→ Deploying ${message} to dev (no release bump)\n`);
  process.exit(deploy(channel, message) ? 0 : 1);
}

if (target === 'prod') {
  // x.y.0 is the JS built into the APK: an OTA release starts at x.y.1, on staging
  if (!currentNumber) {
    fail(
      `Release ${current} hasn't been deployed to staging for versionName ${versionName}. ` +
        'Deploy and test it there first: npm run ota:stage',
    );
  }
  const tag = `ota-${current}`;
  if (tagExists(tag)) {
    const sameCode = isGitClean() && git('diff', '--quiet', tag, 'HEAD').status === 0;
    if (!sameCode) {
      console.warn(
        `\n▲ The code differs from ${tag}, the commit tested on staging. ` +
          'Production gets the code as it is now.\n',
      );
    }
  }
  console.log(`\n→ Deploying release ${current} to production\n`);
  process.exit(deploy(channel, current) ? 0 : 1);
}

// stage: bump, deploy, then commit and tag the bump
const wasClean = isGitClean();
const next = `${base}.${(currentNumber ?? 0) + 1}`;
if (currentNumber === null) {
  console.log(`\nversionName is ${versionName}: release numbering restarts at ${base}.0`);
}
console.log(`\n→ Release ${current} -> ${next}, deploying to staging\n`);
writeRelease(next);

if (!deploy(channel, next)) {
  writeRelease(current);
  fail(`Deploy failed. Release number restored to ${current}.`);
}

const tag = `ota-${next}`;
if (!wasClean) {
  console.warn(
    `\n▲ Uncommitted changes, so no git tag was made for ${next}.\n` +
      '  Commit your changes before ota:stage to get one.\n',
  );
} else if (
  git('add', 'package.json', 'package-lock.json').status === 0 &&
  git('commit', '-q', '-m', `chore(ota): release ${next}`).status === 0 &&
  // Annotated, so that git push --follow-tags pushes it
  git('tag', '-a', tag, '-m', `OTA release ${next}`).status === 0
) {
  console.log(`\n✔ Committed the bump and tagged ${tag}. Share it with: git push --follow-tags\n`);
} else {
  console.warn(`\n▲ Deployed ${next}, but committing or tagging failed. Tag it yourself: git tag ${tag}\n`);
}
console.log(`✔ Release ${next} is on staging. Test it, then: npm run ota:prod\n`);
