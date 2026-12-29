import type { CSSProperties, ReactNode } from "react";

type StampProps = {
  top: string;
  bottom?: string;
  tilt?: string;
  tone?: "ink" | "paper";
  size?: "sm" | "md" | "xl";
  className?: string;
};

export function Stamp({
  top,
  bottom,
  tilt = "-5deg",
  tone = "ink",
  size = "md",
  className = "",
}: StampProps) {
  const classes = [
    "stamp",
    tone === "paper" ? "stamp-paper" : "",
    size === "sm" ? "stamp-sm" : "",
    size === "xl" ? "stamp-xl" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span aria-hidden="true" className={classes} style={{ "--tilt": tilt } as CSSProperties}>
      <span className="stamp-big">{top}</span>
      {bottom ? <span className="stamp-small">{bottom}</span> : null}
    </span>
  );
}
