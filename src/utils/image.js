// Ask the image CDN for a size that fits the slot instead of the full-resolution file.
export const sizedImage = (url, width) => {
  if (!url) return url;
  if (url.includes("images.unsplash.com")) {
    const next = new URL(url);
    next.searchParams.set("w", width);
    next.searchParams.set("q", "75");
    next.searchParams.set("auto", "format");
    return next.toString();
  }
  if (url.includes("ik.imagekit.io")) {
    return `${url}${url.includes("?") ? "&" : "?"}tr=w-${width}`;
  }
  return url;
};
