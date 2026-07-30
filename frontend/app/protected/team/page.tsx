"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { MailPlus, Send, Shield, Users2 } from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import { getCurrentUserProfile } from "@/services/auth";
import {
  createTeamInvite,
  listTeamInvites,
  type TeamInvite,
} from "@/services/owner";
import { isExactOwnerEmail } from "@/lib/owner-access";

export default function TeamManagementPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("SUPPORT");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const profile = await getCurrentUserProfile();
        if (!profile.is_owner || !isExactOwnerEmail(profile.email)) {
          if (!cancelled) setIsOwner(false);
          return;
        }
        const data = await listTeamInvites();
        if (!cancelled) {
          setIsOwner(true);
          setInvites(data);
        }
      } catch (error) {
        console.error("Failed to load team page:", error);
        toast.error("Unable to load team management.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!isOwner) {
      setRedirecting(true);
      router.replace("/");
    }
  }, [loading, isOwner, router]);

  async function handleInvite() {
    if (!email.trim()) {
      toast.error("Enter an email address.");
      return;
    }

    setSending(true);
    try {
      await createTeamInvite({ email, role });
      toast.success("Invite created.");
      setEmail("");
      const data = await listTeamInvites();
      setInvites(data);
    } catch (error) {
      console.error(error);
      toast.error("Unable to create invite.");
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[420px] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      </AppShell>
    );
  }

  if (redirecting || !isOwner) {
    return null;
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Users2 size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Team Management</h1>
              <p className="mt-2 text-slate-500">
                Invite people into the workspace with scoped roles for support, development, or view-only access.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2 className="text-xl font-bold text-slate-900">Invite teammate</h2>
            <p className="mt-1 text-sm text-slate-500">Create a role-based invite token for a new team member.</p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  placeholder="team@example.com"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Role</label>
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="SUPPORT">Support</option>
                  <option value="DEVELOPER">Developer</option>
                  <option value="VIEWER">Viewer</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleInvite}
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <MailPlus size={18} />
                {sending ? "Creating..." : "Create Invite"}
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Pending and active invites</h2>
                <p className="mt-1 text-sm text-slate-500">Monitor who has been invited and whether they accepted.</p>
              </div>
              <button
                type="button"
                onClick={async () => setInvites(await listTeamInvites())}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Send size={16} />
                Refresh
              </button>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr className="text-left text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Expires</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {invites.map((invite) => (
                    <tr key={invite.id}>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{invite.email}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{invite.role}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{invite.status}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(invite.expires_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {!invites.length && (
                    <tr>
                      <td className="px-4 py-6 text-sm text-slate-500" colSpan={4}>
                        No invites yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
