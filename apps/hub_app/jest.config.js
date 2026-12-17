module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest-setup.js'],
  // Our workspace packages use explicit .js import extensions (ESM); jest's
  // resolver needs them stripped to find the .ts sources.
  moduleNameMapper: {
    '^react$': '<rootDir>/node_modules/react',
    '^react/(.*)$': '<rootDir>/node_modules/react/$1',
    '^@expo/vector-icons(/.*)?$': '<rootDir>/jest/iconsMock.js',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  // Transform RN/Expo and our TS workspace packages.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@skydrop/.*))',
  ],
};
