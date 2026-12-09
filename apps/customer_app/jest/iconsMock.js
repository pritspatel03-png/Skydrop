// Stub for @expo/vector-icons in unit tests — avoids the expo-font native chain.
// Any icon set (Ionicons, MaterialCommunityIcons, …) renders as a <Text>.
const React = require('react');
const { Text } = require('react-native');

const make = (name) => (props) =>
  React.createElement(Text, { ...props }, props && props.name ? props.name : String(name));

module.exports = new Proxy(
  { __esModule: true },
  { get: (_t, prop) => (prop === '__esModule' ? true : make(prop)) },
);
