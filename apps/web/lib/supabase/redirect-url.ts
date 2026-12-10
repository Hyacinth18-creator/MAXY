export function getAuthRedirectUrl(path: string) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || window.location.origin;
  return `${appUrl.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}
