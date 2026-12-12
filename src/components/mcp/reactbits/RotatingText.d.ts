import type { ComponentType, RefAttributes } from "react";

export interface RotatingTextProps {
  texts: string[];
  effect?: "slide" | "flip" | "blur" | "scale" | "drop";
  direction?: "up" | "down";
  highlight?: boolean;
  highlightColor?: string;
  rotationInterval?: number;
  blur?: number;
  staggerDuration?: number;
  staggerFrom?: "first" | "last" | "center" | "random" | number;
  splitBy?: "characters" | "words" | "lines" | string;
  loop?: boolean;
  auto?: boolean;
  pauseOnHover?: boolean;
  initial?: object;
  animate?: object;
  exit?: object;
  transition?: object;
  animatePresenceMode?: "wait" | "sync";
  animatePresenceInitial?: boolean;
  onNext?: (index: number) => void;
  mainClassName?: string;
  splitLevelClassName?: string;
  elementLevelClassName?: string;
  style?: React.CSSProperties;
  [key: string]: unknown;
}

declare const RotatingText: ComponentType<RotatingTextProps & RefAttributes<unknown>>;
export default RotatingText;
