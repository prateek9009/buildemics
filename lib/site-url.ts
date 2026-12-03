export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const withProtocol = vercelProd.startsWith("http")
      ? vercelProd
      : `https://${vercelProd}`;
    return withProtocol.replace(/\/+$/, "");
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    const withProtocol = vercelPreview.startsWith("http")
      ? vercelPreview
      : `https://${vercelPreview}`;
    return withProtocol.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}
