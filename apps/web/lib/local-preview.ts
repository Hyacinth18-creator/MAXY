export function isLocalPreviewEnabled() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "true"
  );
}
