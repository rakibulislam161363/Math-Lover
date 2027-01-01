import { redirect } from "next/navigation";

// This index route redirects to the dashboard instead of rendering UI.
export const instant = false;

export default function AdminIndexPage() {
  redirect("/admin/dashboard");
}
