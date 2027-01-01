import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageCoverProps = {
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  children?: ReactNode;
};

export function PageCover({
  src,
  alt = "",
  width = 1000,
  height = 1000,
  className,
  priority = true,
  children,
}: PageCoverProps) {
  return (
    <figure className={cn("cover cover-page", className)}>
      {src ? (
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
    </figure>
  );
}
