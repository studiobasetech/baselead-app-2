import type { Metadata } from "next";
import OAuthDone from "./OAuthDone";

export const metadata: Metadata = { title: "Back to BaseLead", robots: { index: false } };

// Shown in the phone's browser after connecting Google from the BaseLead app.
export default async function Page({ searchParams }: { searchParams: Promise<{ to?: string; error?: string }> }) {
  const { to, error } = await searchParams;
  const path = typeof to === "string" && to.startsWith("/") && !to.startsWith("//") ? to : "/integrations";
  return <OAuthDone path={path} error={typeof error === "string" ? error.slice(0, 300) : null} />;
}
