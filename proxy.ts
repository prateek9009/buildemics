import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicCrawlerRoute = createRouteMatcher([
  "/llms.txt",
  "/llms-full.txt",
  "/for-ai(.*)",
  "/sitemap.xml",
  "/robots.txt",
  "/api/public(.*)",
  "/api/students/(.*)/markdown",
]);

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/api/profile(.*)",
  "/api/extract(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicCrawlerRoute(req)) {
    return NextResponse.next();
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|llms\\.txt|llms-full\\.txt|for-ai|sitemap\\.xml|robots\\.txt|api/public|api/students/[^/]+/markdown|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
