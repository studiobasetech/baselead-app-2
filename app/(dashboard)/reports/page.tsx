import { redirect } from "next/navigation";

// Reports are now tabs in the Dashboard. Old links keep working.
export default async function ReportsRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams({ tab: "overview" });
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") query.set(key, value);
  }
  redirect(`/dashboard?${query.toString()}`);
}
