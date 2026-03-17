import { generateSoundManifests } from './sound-manifests';

const repoRoot = process.cwd();

try {
  await generateSoundManifests(repoRoot);
} catch (error: unknown) {
  console.error(error);
  process.exitCode = 1;
}
