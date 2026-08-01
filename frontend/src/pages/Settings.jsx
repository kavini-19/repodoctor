import { useState } from "react";
import { Settings as SettingsIcon, Moon, Sun, Palette, Loader2, Check } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, apiError } from "../services/api";

const AVATAR_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f97316", "#f59e0b", "#10b981", "#14b8a6",
  "#06b6d4", "#3b82f6",
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { user, updateUser, refresh } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    bio: user?.bio || "",
    avatar_color: user?.avatar_color || "#6366f1",
  });

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.patch("/api/auth/me", form);
      updateUser(res.data);
      toast.success("Settings saved.");
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="w-6 h-6" /> Settings
        </h1>
        <p className="text-sm text-[var(--text-soft)] mt-0.5">
          Manage your preferences and account information.
        </p>
      </div>

      {/* Appearance */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-4 h-4 text-[var(--text-soft)]" />
          <h3 className="font-semibold">Appearance</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTheme("light")}
            className={`card card-hover p-4 text-left transition ${
              theme === "light" ? "ring-2 ring-brand-500" : ""
            }`}
          >
            <Sun className="w-6 h-6 text-amber-500 mb-2" />
            <div className="font-medium text-sm">Light Mode</div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Bright and clean</p>
            {theme === "light" && (
              <Check className="w-4 h-4 text-brand-500 mt-2" />
            )}
          </button>
          <button
            onClick={() => setTheme("dark")}
            className={`card card-hover p-4 text-left transition ${
              theme === "dark" ? "ring-2 ring-brand-500" : ""
            }`}
          >
            <Moon className="w-6 h-6 text-indigo-500 mb-2" />
            <div className="font-medium text-sm">Dark Mode</div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Easy on the eyes</p>
            {theme === "dark" && (
              <Check className="w-4 h-4 text-brand-500 mt-2" />
            )}
          </button>
        </div>
      </div>

      {/* Profile info */}
      <div className="card p-5">
        <h3 className="font-semibold mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="input min-h-[80px] resize-y"
              placeholder="Tell us about yourself"
            />
          </div>
          <div>
            <label className="label">Avatar Color</label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, avatar_color: c })}
                  className={`w-9 h-9 rounded-full transition ${
                    form.avatar_color === c
                      ? "ring-2 ring-offset-2 ring-[var(--text)]"
                      : ""
                  }`}
                  style={{ background: c }}
                >
                  {form.avatar_color === c && (
                    <Check className="w-4 h-4 text-white mx-auto" />
                  )}
                </button>
              ))}
            </div>
          </div>
          <button onClick={save} disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {/* About app */}
      <div className="card p-5">
        <h3 className="font-semibold mb-3">About RepoDoctor AI</h3>
        <div className="text-sm text-[var(--text-soft)] space-y-2">
          <div className="flex justify-between">
            <span>Version</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Frontend</span>
            <span className="font-medium">React + Vite + Tailwind</span>
          </div>
          <div className="flex justify-between">
            <span>Backend</span>
            <span className="font-medium">FastAPI + SQLite</span>
          </div>
          <div className="flex justify-between">
            <span>AI</span>
            <span className="font-medium">Google Gemini</span>
          </div>
          <div className="flex justify-between">
            <span>External APIs</span>
            <span className="font-medium">GitHub REST API</span>
          </div>
        </div>
      </div>
    </div>
  );
}
