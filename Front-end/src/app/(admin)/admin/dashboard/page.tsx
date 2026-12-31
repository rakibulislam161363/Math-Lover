import AdminDashboard from "../../_component/dashboard/AdminDashboard";

// The dashboard sits behind the client-side admin session check and loads its
// summary data in the browser, so it cannot provide a validated instant shell.
export const instant = false;

export default function AdminDashboardRoute() {
  return <AdminDashboard />;
}
