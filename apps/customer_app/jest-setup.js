// Icon mocking is handled by moduleNameMapper in jest.config.js. Add other
// global test setup here as the app grows.

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => {
  const rn = require('react-native');
  const transition = { duration: () => transition, delay: () => transition, easing: () => transition };
  return {
    __esModule: true,
    default: { ...rn.Animated, createAnimatedComponent: component => component },
    useSharedValue: value => ({ value }), useAnimatedStyle: fn => fn(), useReducedMotion: () => true,
    withTiming: value => value, withSpring: value => value, cancelAnimation: jest.fn(),
    Easing: rn.Easing, FadeIn: transition, FadeOut: transition, FadeInDown: transition,
    SlideInDown: transition, SlideOutDown: transition, LinearTransition: transition,
  };
});
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));
// S7 screens use a few more of Reanimated's helpers.
Object.assign(require('react-native-reanimated'), {
  withRepeat: value => value, withDelay: (_ms, value) => value, withSequence: (...values) => values.at(-1),
  Keyframe: class { duration() { return this; } },
});
