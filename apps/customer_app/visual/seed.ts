// Set only by the opt-in development gallery before mounting each screen.
let scene = '';
export function setScene(value: string) {
  if (__DEV__ && process.env.EXPO_PUBLIC_GALLERY === '1') scene = value;
}
export function preview(...names: string[]) {
  return !!scene && (!names.length || names.includes(scene));
}
