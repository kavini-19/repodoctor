import { useState } from "react";
import { User, Mail, Calendar, Loader2, Lock, Save, Key } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, apiError } from "../services/api";
import { formatDate, passwordChecks, initials } from "../services/utils";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    bio: user?.bio || "",
  });
  const [pw, setPw] = useState({
    current_password: "",
    new_password: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const pwChecks = passwordChecks(pw.new_password);
  const pwValid = pwChecks.length && pwChecks.upper && pwChecks.lower && pwChecks.digit && pwChecks.special;

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await api.patch("/api/auth/me", form);
      updateUser(res.data);
      toast.success("Profile updated.");
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async () => {
    if (!pwValid) {
      toast.error("New password does not meet strength requirements.");
      return;
    }
    if (pw.current_password === pw.new_password) {
      toast.error("New password must differ from current password.");
      return;
    }
    setSavingPw(true);
    try {
      await api.post("/api/auth/change-password", pw);
      setPw({ current_password: "", new_password: "" });
      toast.success("Password changed successfully.");
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setSavingPw(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-5 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <User className="w-6 h-6" /> Profile
        </h1>
        <p className="text-sm text-[var(--text-soft)] mt-0.5">
          View and update your account information.
        </p>
      </div>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
            style={{ background: user.avatar_color || "#6366f1" }}
          >
            {initials(user.full_name || user.username || user.email)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold truncate">
              {user.full_name || user.username}
            </h2>
            <p className="text-sm text-[var(--text-soft)] truncate">@{user.username}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-muted)] flex-wrap">
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" /> {user.email}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Joined {formatDate(user.created_at)}
              </span>
            </div>
          </div>
        </div>
        {user.bio && (
          <p className="text-sm text-[var(--text-soft)] mt-4 italic">"{user.bio}"</p>
        )}
      </div>

      {/* Edit profile */}
      <div className="card p-5">
        <h3 className="font-semibold mb-4">Edit Profile</h3>
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input"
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
          <button onClick={saveProfile} disabled={savingProfile} className="btn-primary">
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile
          </button>
        </div>
      </div>

      {/* Change password */}
      <div className="card p-5">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Key className="w-4 h-4" /> Change Password
        </h3>
        <div className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              value={pw.current_password}
              onChange={(e) => setPw({ ...pw, current_password: e.target.value })}
              className="input"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              value={pw.new_password}
              onChange={(e) => setPw({ ...pw, new_password: e.target.value })}
              className={`input ${pw.new_password && !pwValid ? "border-red-300" : ""}`}
              placeholder="••••••••"
            />
            {pw.new_password && (
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                {[
                  { label: "8+ characters", ok: pwChecks.length },
                  { label: "Uppercase", ok: pwChecks.upper },
                  { label: "Lowercase", ok: pwChecks.lower },
                  { label: "Number", ok: pwChecks.digit },
                  { label: "Special character", ok: pwChecks.special },
                ].map((c) => (
                  <div
                    key={c.label}
                    className={c.ok ? "text-emerald-500" : "text-[var(--text-muted)]"}
                  >
                    {c.ok ? "✓" : "○"} {c.label}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={changePassword}
            disabled={savingPw || !pwValid || !pw.current_password}
            className="btn-primary"
          >
            {savingPw ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
}
