// app.json is the Android app, unchanged. APP_PLATFORM=ios adds what the App Store build needs (ios.config.js); the release scripts
// set it. Never set it for an Android command: a different config is a different update runtime, and Google Play players would
// stop getting updates.
module.exports = ({ config }) => (process.env.APP_PLATFORM === 'ios' ? require('./ios.config')(config) : config);
