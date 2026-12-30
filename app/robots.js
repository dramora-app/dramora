export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/profile", "/checkout", "/login", "/register", "/forgot-password", "/reset-password", "/notifications"],
    },
    sitemap: "https://www.serialeo.com/sitemap.xml",
  };
}
