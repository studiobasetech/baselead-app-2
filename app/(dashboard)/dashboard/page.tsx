import { redirect } from "next/navigation";

// Dashboard is now the first tab in Reports.
export default function DashboardRedirect() {
  redirect("/reports?tab=dashboard");
}
