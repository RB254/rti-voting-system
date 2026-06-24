import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Shield, LayoutDashboard, Bell, Settings, ChevronDown } from "lucide-react";
import { Logo } from "./Logo";
import { useAuth, isAdminRole } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/" });
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <header className="sticky top-0 z-50 bg-[#F9F9F9]/90 backdrop-blur-lg border-b border-black/5 transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 hover:opacity-80 transition-opacity">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-charcoal/80">
          <Link to="/" className="hover:text-maroon transition-colors">
            Home
          </Link>
          {user && (
            <Link to="/dashboard" className="hover:text-maroon transition-colors">
              Dashboard
            </Link>
          )}
          {user && isAdminRole(user.role) && (
            <Link to="/admin" className="hover:text-maroon transition-colors flex items-center gap-1">
              <Shield className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 hover:bg-black/5 rounded-lg px-2 py-1.5 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-maroon text-white text-xs font-bold grid place-items-center">
                    {initials}
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-semibold text-charcoal leading-none">{user.name.split(" ")[0]}</div>
                    <div className="text-[10px] text-charcoal/50 leading-none mt-0.5">{user.role}</div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-charcoal/40" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-3 py-2 border-b border-border/50 mb-1">
                  <div className="text-xs font-semibold">{user.name}</div>
                  <div className="text-[10px] text-charcoal/50">{user.studentId}</div>
                </div>
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="flex items-center gap-2 cursor-pointer">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                </DropdownMenuItem>
                {isAdminRole(user.role) && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="h-4 w-4" /> Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-maroon hover:bg-maroon-deep text-white">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
