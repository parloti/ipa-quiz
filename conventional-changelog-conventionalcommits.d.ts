declare module "conventional-changelog-conventionalcommits" {
  type ConventionalChangelogPreset = Record<string, unknown>;

  const createPreset: () => Promise<ConventionalChangelogPreset>;

  export default createPreset;
}
