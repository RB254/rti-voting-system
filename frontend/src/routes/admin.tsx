import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — RTI Vote Connect" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <ProtectedRoute requireAdmin>
      <Outlet />
    </ProtectedRoute>
  );
}
