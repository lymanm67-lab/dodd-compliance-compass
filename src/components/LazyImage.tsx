import { ImgHTMLAttributes, forwardRef } from "react";

/**
 * Drop-in replacement for <img> that defaults to loading="lazy"
 * and includes width/height to prevent CLS.
 */
export const LazyImage = forwardRef<
  HTMLImageElement,
  ImgHTMLAttributes<HTMLImageElement>
>(({ loading = "lazy", decoding = "async", ...props }, ref) => (
  <img ref={ref} loading={loading} decoding={decoding} {...props} />
));

LazyImage.displayName = "LazyImage";
