/* eslint-disable @typescript-eslint/no-require-imports -- Metro needs literal require paths for images */
// Drawn objects for empty states. Metro needs literal require paths, so each one is listed.
export const SCENES = {
  'bike-rider': require('../assets/scenes/bike-rider.png'),
  bottle: require('../assets/scenes/bottle.png'),
  'carry-bag': require('../assets/scenes/carry-bag.png'),
  'drone-side': require('../assets/scenes/drone-side.png'),
  'drone-top': require('../assets/scenes/drone-top.png'),
  'hub-roof': require('../assets/scenes/hub-roof.png'),
  'ice-pack': require('../assets/scenes/ice-pack.png'),
  'injection-pen': require('../assets/scenes/injection-pen.png'),
  'insulated-box-closed': require('../assets/scenes/insulated-box-closed.png'),
  'insulated-box-open': require('../assets/scenes/insulated-box-open.png'),
  locker: require('../assets/scenes/locker.png'),
  sachet: require('../assets/scenes/sachet.png'),
  strip: require('../assets/scenes/strip.png'),
} as const;

export type SceneName = keyof typeof SCENES;
