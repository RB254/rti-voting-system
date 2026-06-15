import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth, type Role } from "@/context/AuthContext";

interface Props {
  children: ReactNode;
  requireRole?: Role;
}

export function ProtectedRoute({ children, requireRole }: Props) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/login" });
    } else if (requireRole && user.role !== requireRole) {
      navigate({ to: "/dashboard" });
    }
  }, [user, loading, requireRole, navigate]);

  if (loading || !user || (requireRole && user.role !== requireRole)) {
    return (
      <div className="min-h-screen grid place-items-center bg-canvas">
        <div className="text-sm text-charcoal/60">Verifying credentials…</div>
      </div>
    );
  }
  return <>{children}</>;
}
