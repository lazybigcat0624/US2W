// Extends app.json. EXPO_WEB_BASE_URL lets the web export live under a sub-path
// (the landing page serves the playable demo at /play). Native builds ignore it.
module.exports = ({ config }) => {
  const baseUrl = process.env.EXPO_WEB_BASE_URL;
  if (!baseUrl) return config;
  return { ...config, experiments: { ...config.experiments, baseUrl } };
};
