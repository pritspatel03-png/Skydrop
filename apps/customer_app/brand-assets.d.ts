// Lets tsc resolve PNG imports from @skydrop/ui-native (Metro handles them at build).
declare module '*.png' {
  const value: number;
  export default value;
}
