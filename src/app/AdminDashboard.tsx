import { useEffect, useState } from "react";
import {
  MapPin, ShieldCheck, Users, UserCog, Database, Layers, LogOut,
  Loader2, AlertCircle, RefreshCw, Trash2, ShieldOff, Grid3x3, Sun, Moon,
} from "lucide-react";
import * as api from "./api";

// ─── Admin Panel ─────────────────────────────────────────────────────────────
// Shown instead of the regular dashboard whenever the signed-in account has
// isAdmin = true. Talks to the /api/admin/* routes, which the backend
// rejects for any non-admin token.

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <div className="border border-border rounded-xl p-4 bg-card">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-7 h-7 rounded-lg bg-primary/12 border border-primary/25 flex items-center justify-center">
          <Icon className="w-3.5 h-3.5 text-primary" />
        </span>
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-foreground font-['DM_Serif_Display'] text-3xl leading-none">{value}</div>
    </div>
  );
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export default function AdminDashboard({
  onSignOut,
  isDark,
  onToggleTheme,
}: {
  onSignOut: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const [stats, setStats] = useState<api.ApiAdminStats | null>(null);
  const [users, setUsers] = useState<api.ApiAdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyUserId, setBusyUserId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [statsRes, usersRes] = await Promise.all([api.getAdminStats(), api.getAdminUsers()]);
      setStats(statsRes);
      setUsers(usersRes);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Couldn't load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleAdmin(user: api.ApiAdminUser) {
    setBusyUserId(user.id);
    setError("");
    try {
      const updated = await api.setUserAdmin(user.id, !user.isAdmin);
      setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)));
      const statsRes = await api.getAdminStats();
      setStats(statsRes);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Couldn't update that user.");
    } finally {
      setBusyUserId(null);
    }
  }

  async function deleteUser(user: api.ApiAdminUser) {
    setBusyUserId(user.id);
    setError("");
    try {
      await api.deleteAdminUser(user.id);
      setUsers(prev => prev.filter(u => u.id !== user.id));
      setConfirmDeleteId(null);
      const statsRes = await api.getAdminStats();
      setStats(statsRes);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Couldn't delete that user.");
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Header ── */}
      <div className="border-b border-border bg-card/40">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-500/12 border border-red-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4.5 h-4.5 text-red-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-foreground text-sm font-semibold">MarketGap</span>
                <span className="text-[9px] font-mono text-red-400 uppercase tracking-[0.2em] border border-red-500/30 bg-red-500/8 rounded px-1.5 py-0.5">
                  Admin
                </span>
              </div>
              <div className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">
                Platform administration
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleTheme}
              className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all flex-shrink-0"
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onSignOut}
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground border border-border hover:border-primary/30 rounded-lg px-3 py-2 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-foreground font-['DM_Serif_Display'] text-2xl mb-1">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">Manage accounts and keep an eye on the dataset.</p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-medium text-primary border border-primary/25 bg-primary/8 hover:bg-primary/15 rounded-lg px-3 py-2 transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            Refresh
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-destructive text-xs bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {error}
          </div>
        )}

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <StatCard icon={Users} label="Total Users" value={stats?.totalUsers ?? "—"} />
          <StatCard icon={UserCog} label="Admins" value={stats?.totalAdmins ?? "—"} />
          <StatCard icon={MapPin} label="Pincodes" value={stats?.totalPincodes ?? "—"} />
          <StatCard icon={Database} label="Opportunities" value={stats?.totalOpportunities ?? "—"} />
          <StatCard icon={Grid3x3} label="Districts" value={stats?.totalDistricts ?? "—"} />
          <StatCard icon={Layers} label="Categories" value={stats?.totalCategories ?? "—"} />
        </div>

        {/* ── Users table ── */}
        <div>
          <h2 className="text-foreground text-sm font-semibold mb-3">Registered users</h2>
          <div className="border border-border rounded-xl overflow-hidden bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="px-4 py-3 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Email</th>
                    <th className="px-4 py-3 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Role</th>
                    <th className="px-4 py-3 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Joined</th>
                    <th className="px-4 py-3 text-[10px] font-mono text-muted-foreground uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground text-sm">
                        <Loader2 className="w-4 h-4 animate-spin inline-block mr-2" /> Loading users…
                      </td>
                    </tr>
                  )}
                  {!loading && users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground text-sm">
                        No registered users yet.
                      </td>
                    </tr>
                  )}
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-border last:border-0 hover:bg-primary/[0.03] transition-colors">
                      <td className="px-4 py-3 text-foreground">{u.name || <span className="text-muted-foreground">—</span>}</td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{u.email}</td>
                      <td className="px-4 py-3">
                        {u.isAdmin ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-red-400 border border-red-500/30 bg-red-500/8 rounded px-1.5 py-0.5">
                            <ShieldCheck className="w-3 h-3" /> Admin
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground border border-border rounded px-1.5 py-0.5">
                            User
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleAdmin(u)}
                            disabled={busyUserId === u.id}
                            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground border border-border hover:border-primary/30 rounded-lg px-2.5 py-1.5 transition-colors disabled:opacity-50"
                            title={u.isAdmin ? "Revoke admin access" : "Grant admin access"}
                          >
                            {busyUserId === u.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : u.isAdmin ? (
                              <ShieldOff className="w-3.5 h-3.5" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5" />
                            )}
                            {u.isAdmin ? "Revoke" : "Promote"}
                          </button>

                          {confirmDeleteId === u.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => deleteUser(u)}
                                disabled={busyUserId === u.id}
                                className="text-xs font-medium text-destructive-foreground bg-destructive rounded-lg px-2.5 py-1.5 hover:opacity-90 transition-opacity disabled:opacity-50"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs font-medium text-muted-foreground hover:text-foreground border border-border rounded-lg px-2.5 py-1.5 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(u.id)}
                              disabled={busyUserId === u.id}
                              className="flex items-center gap-1 text-xs font-medium text-destructive hover:opacity-80 border border-destructive/25 bg-destructive/8 rounded-lg px-2.5 py-1.5 transition-colors disabled:opacity-50"
                              title="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
