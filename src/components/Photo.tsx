import { useState, type ImgHTMLAttributes } from "react";
import { fallbackPhoto, srcSetFor } from "../lib/images";

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  /** Crop of the local showcase image used if the photo can't load. */
  fallbackPosition?: string;
};

/**
 * Responsive photo: picks the smallest WebP variant that fits (`sizes` describes the
 * rendered width) and falls back to a local showcase image so a card is never blank.
 */
export function Photo({ src, fallbackPosition = "50%", style, alt = "", sizes = "(min-width: 900px) 33vw, 90vw", ...rest }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const srcSet = failed ? undefined : srcSetFor(src);
  return (
    <img
      decoding="async"
      {...rest}
      alt={alt}
      src={failed ? fallbackPhoto : src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      style={{ ...style, objectPosition: failed ? `${fallbackPosition} center` : style?.objectPosition ?? "center" }}
      onError={() => setFailed(true)}
    />
  );
}
