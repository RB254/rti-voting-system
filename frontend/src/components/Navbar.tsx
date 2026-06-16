import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Shield, LayoutDashboard } from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-[#F9F9F9]/80 backdrop-blur-lg border-b border-black/5 transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 hover:opacity-80 transition-opacity">
          <Logo />
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-charcoal/80">
          <Link to="/" className="hover:text-maroon">Home</Link>
          {user && <Link to="/dashboard" className="hover:text-maroon">Dashboard</Link>}
          {user?.role === "admin" && <Link to="/admin" className="hover:text-maroon">Admin</Link>}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden sm:inline text-xs text-charcoal/60">
                {user.name} {user.role === "admin" && <Shield className="inline h-3 w-3 ml-1" />}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { logout(); navigate({ to: "/" }); }}
              >
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link to="/login">
                <Button size="sm" className="bg-terracotta hover:bg-amber-gold text-white">
                  <LayoutDashboard className="h-4 w-4" /> Get started
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
