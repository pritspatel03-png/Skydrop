/** An SVG string copied from the design kit by tools/art/generate.mjs, which refuses scripts, links and handlers. */
export const Svg = ({ xml, className, style }: { xml: string; className?: string; style?: React.CSSProperties }) => (
  <div className={className} style={{ lineHeight: 0, ...style }} dangerouslySetInnerHTML={{ __html: xml }} />
);

export const Icon = ({ d, size = 20, color = 'currentColor', width = 2 }: { d: string; size?: number; color?: string; width?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', flex: 'none' }}>
    <path d={d} />
  </svg>
);
