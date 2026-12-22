import { redirect } from "next/navigation";

// The Setup checklist was removed; old links go to Today.
export default function SetupRedirect() {
  redirect("/today");
}
