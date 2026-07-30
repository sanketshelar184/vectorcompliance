"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Loader2,
  Mail,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";

import {
  addCompanyMember,
  CompanyMember,
  CompanyRole,
  getCompanyMembers,
  removeCompanyMember,
  updateCompanyMemberRole,
} from "@/services/companyMembers";

type Props = {
  companyId: number;
};

type EditableRole = Exclude<
  CompanyRole,
  "OWNER"
>;

const ROLE_OPTIONS: {
  value: EditableRole;
  label: string;
}[] = [
  {
    value: "ADMIN",
    label: "Administrator",
  },
  {
    value: "COMPLIANCE_MANAGER",
    label: "Compliance Manager",
  },
  {
    value: "AUDITOR",
    label: "Auditor",
  },
  {
    value: "VIEWER",
    label: "Viewer",
  },
];

export default function CompanyMembers({
  companyId,
}: Props) {
  const [members, setMembers] = useState<
    CompanyMember[]
  >([]);

  const [email, setEmail] = useState("");
  const [role, setRole] =
    useState<EditableRole>("VIEWER");

  const [loading, setLoading] =
    useState(true);

  const [adding, setAdding] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    void loadMembers();
  }, [companyId]);

  async function loadMembers() {
    setLoading(true);
    setError(null);

    try {
      const data =
        await getCompanyMembers(companyId);

      setMembers(data);
    } catch (error) {
      console.error(
        "Failed to load company members:",
        error
      );

      setError(
        "Unable to load company members."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAddMember() {
    const cleanEmail = email
      .trim()
      .toLowerCase();

    if (!cleanEmail) {
      setError(
        "Enter the member's email address."
      );
      return;
    }

    setAdding(true);
    setError(null);

    try {
      const newMember =
        await addCompanyMember(
          companyId,
          {
            email: cleanEmail,
            role,
          }
        );

      setMembers((current) => [
        ...current,
        newMember,
      ]);

      setEmail("");
      setRole("VIEWER");
    } catch (error) {
      console.error(
        "Failed to add member:",
        error
      );

      setError(
        getErrorMessage(
          error,
          "Unable to add this member."
        )
      );
    } finally {
      setAdding(false);
    }
  }

  async function handleRoleChange(
    membershipId: number,
    newRole: EditableRole
  ) {
    setError(null);

    try {
      const updated =
        await updateCompanyMemberRole(
          companyId,
          membershipId,
          newRole
        );

      setMembers((current) =>
        current.map((member) =>
          member.id === membershipId
            ? updated
            : member
        )
      );
    } catch (error) {
      console.error(
        "Failed to update role:",
        error
      );

      setError(
        getErrorMessage(
          error,
          "Unable to update the role."
        )
      );
    }
  }

  async function handleRemove(
    member: CompanyMember
  ) {
    const confirmed = window.confirm(
      `Remove ${member.full_name} from this company?`
    );

    if (!confirmed) return;

    setError(null);

    try {
      await removeCompanyMember(
        companyId,
        member.id
      );

      setMembers((current) =>
        current.filter(
          (item) =>
            item.id !== member.id
        )
      );
    } catch (error) {
      console.error(
        "Failed to remove member:",
        error
      );

      setError(
        getErrorMessage(
          error,
          "Unable to remove this member."
        )
      );
    }
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center gap-4 border-b border-slate-200 bg-slate-50 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
          <Users size={23} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Company Members
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Add users and assign access roles.
          </p>
        </div>
      </div>

      <div className="border-b border-slate-200 p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_220px_auto]">
          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Registered user email"
              className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-blue-500"
            />
          </div>

          <select
            value={role}
            onChange={(event) =>
              setRole(
                event.target
                  .value as EditableRole
              )
            }
            className="rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500"
          >
            {ROLE_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              void handleAddMember()
            }
            disabled={adding}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {adding ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <UserPlus size={18} />
            )}

            Add Member
          </button>
        </div>

        {error && (
          <p className="mt-3 text-sm font-medium text-red-600">
            {error}
          </p>
        )}
      </div>

      <div className="p-6">
        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Loader2
              size={28}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <Users
              size={34}
              className="mx-auto text-slate-400"
            />

            <p className="mt-3 font-semibold text-slate-700">
              No members found
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member) => {
              const isOwner =
                member.role === "OWNER";

              return (
                <div
                  key={member.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {member.full_name}
                      </p>

                      {isOwner && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                          Owner
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {member.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {isOwner ? (
                      <div className="min-w-52 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600">
                        Company Owner
                      </div>
                    ) : (
                      <select
                        value={member.role}
                        onChange={(event) =>
                          void handleRoleChange(
                            member.id,
                            event.target
                              .value as EditableRole
                          )
                        }
                        className="min-w-52 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                      >
                        {ROLE_OPTIONS.map(
                          (option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          )
                        )}
                      </select>
                    )}

                    {!isOwner && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleRemove(
                            member
                          )
                        }
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 text-red-600 transition hover:bg-red-50"
                        aria-label={`Remove ${member.full_name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}