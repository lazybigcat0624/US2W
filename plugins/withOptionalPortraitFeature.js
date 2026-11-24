const { withAndroidManifest } = require('expo/config-plugins');

/**
 * `orientation: "portrait"` makes Google Play infer a hard requirement on
 * android.hardware.screen.portrait, which blocks installs on tablets,
 * Chromebooks, Google Play Games on PC and Android XR. Declaring the feature
 * explicitly with required="false" keeps the portrait lock but removes the filter.
 */
const FEATURES = ['android.hardware.screen.portrait'];

module.exports = function withOptionalPortraitFeature(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest['uses-feature'] = manifest['uses-feature'] || [];

    for (const name of FEATURES) {
      const existing = manifest['uses-feature'].find((f) => f.$['android:name'] === name);
      if (existing) {
        existing.$['android:required'] = 'false';
      } else {
        manifest['uses-feature'].push({ $: { 'android:name': name, 'android:required': 'false' } });
      }
    }
    return cfg;
  });
};
