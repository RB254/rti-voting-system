import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth, isAdminRole } from "@/context/AuthContext";

interface Props {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: Props) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (requireAdmin && !isAdminRole(user.role)) {
      navigate({ to: "/dashboard" });
    }
  }, [user, loading, requireAdmin, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-canvas">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 rounded-full border-4 border-maroon border-t-transparent animate-spin" />
          <div className="text-sm text-charcoal/60">Loading…</div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (requireAdmin && !isAdminRole(user.role)) {
    return (
      <div className="min-h-screen grid place-items-center bg-canvas">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-charcoal">Access Denied</h1>
          <p className="mt-2 text-charcoal/60">You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
