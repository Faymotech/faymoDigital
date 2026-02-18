// Base URL from env; no secrets here. Use EXPO_PUBLIC_API_BASE_URL in .env or EAS/CI.
const appJson = require('./app.json');
const base = appJson.expo || {};
module.exports = {
  expo: {
    ...base,
    extra: {
      ...base.extra,
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'https://localhost:7001',
    },
  },
};
