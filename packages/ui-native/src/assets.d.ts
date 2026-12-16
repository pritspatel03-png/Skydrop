// RN asset modules (Metro resolves these to an asset id at build time).
declare module '*.png' {
  const value: number;
  export default value;
}
