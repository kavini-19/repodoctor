import { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  History as HistoryIcon,
  MessageSquare,
  FileText,
  CheckSquare,
  Settings as SettingsIcon,
  User,
  Info,
  Stethoscope,
  Moon,
  Sun,
  LogOut,
  Menu,
  X,
  Github,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { initials } from "../services/utils";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analyze", label: "Analyze Repository", icon: Search },
  { to: "/history", label: "Analysis History", icon: HistoryIcon },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/best-practices", label: "Best Practices", icon: CheckSquare },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/about", label: "About", icon: Info },
];

export default function Layout({ children }) {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Top bar (mobile) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--card)] border-b h-14 flex items-center justify-between px-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="btn-ghost p-2"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 font-bold">
          <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
            <Stethoscope className="w-4 h-4 text-white" />
          </div>
          <span>RepoDoctor</span>
        </div>
        <button onClick={toggle} className="btn-ghost p-2" aria-label="Toggle theme">
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[var(--card)] border-r flex flex-col transition-transform lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Logo */}
          <div className="h-16 px-5 flex items-center justify-between border-b">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-sm">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold leading-tight">RepoDoctor</div>
                <div className="text-[10px] text-[var(--text-muted)] leading-tight">
                  AI Health Analyzer
                </div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden btn-ghost p-1.5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-3 px-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium mb-0.5 transition-all ${
                    isActive
                      ? "bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300"
                      : "text-[var(--text-soft)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
                  }`
                }
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* User card */}
          <div className="border-t p-3 relative">
            <button
              onClick={() => setMenuOpen((m) => !m)}
              className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-[var(--bg-soft)] transition"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
                style={{ background: user?.avatar_color || "#6366f1" }}
              >
                {initials(user?.full_name || user?.username || user?.email)}
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="text-sm font-medium truncate">
                  {user?.full_name || user?.username}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {user?.email}
                </div>
              </div>
            </button>

            {menuOpen && (
              <div className="absolute bottom-full left-3 right-3 mb-1 card shadow-lg p-1 animate-slide-up">
                <button
                  onClick={() => navigate("/profile")}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-[var(--bg-soft)]"
                >
                  <User className="w-4 h-4" /> Profile
                </button>
                <button
                  onClick={() => navigate("/settings")}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-[var(--bg-soft)]"
                >
                  <SettingsIcon className="w-4 h-4" /> Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Backdrop for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Top bar (desktop) */}
          <header className="hidden lg:flex sticky top-0 z-20 bg-[var(--card)]/80 backdrop-blur border-b h-16 px-6 items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[var(--text-soft)]">
              <Sparkles className="w-4 h-4 text-brand-500" />
              <span>AI-Powered GitHub Repository Health Analyzer</span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost p-2"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <button onClick={toggle} className="btn-ghost p-2" aria-label="Toggle theme">
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
