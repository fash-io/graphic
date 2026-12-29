import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageCoverProps = {
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  glyph: ReactNode;
  className?: string;
  glyphClassName?: string;
  priority?: boolean;
  children?: ReactNode;
};

export function PageCover({
  src,
  alt = "",
  width = 1000,
  height = 1000,
  glyph,
  className,
  glyphClassName,
  priority = true,
  children,
}: PageCoverProps) {
  return (
    <figure className={cn("cover cover-page", className)}>
      {src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          className="cover-media"
        />
      ) : null}

      {children}

      <span aria-hidden="true" className={cn("cover-mark cover-mark-page", glyphClassName)}>
        {glyph}
      </span>
    </figure>
  );
}
