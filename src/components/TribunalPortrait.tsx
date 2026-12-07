import type { CSSProperties } from "react";

export default function TribunalPortrait({ index = 0, className = "" }: { index?: number; className?: string }) {
  const position = `${(index % 3) * 50}% ${index < 3 ? 0 : 100}%`;
  return <span aria-hidden="true" className={`tribunal-portrait ${className}`} style={{ "--portrait-position": position } as CSSProperties} />;
}
