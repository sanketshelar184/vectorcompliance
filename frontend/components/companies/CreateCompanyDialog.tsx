"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Users,
  X,
} from "lucide-react";

import { createCompany } from "@/services/company";

interface Props {
  onCreated: () => void | Promise<void>;
}

interface CompanyForm {
  name: string;
  industry: string;
  company_size: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}

const initialForm: CompanyForm = {
  name: "",
  industry: "",
  company_size: "",
  website: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  country: "",
  postal_code: "",
};

export default function CreateCompanyDialog({
  onCreated,
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] =
    useState<CompanyForm>(initialForm);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open, loading]);

  function updateField(
    field: keyof CompanyForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  }

  function handleClose() {
    if (loading) return;

    setOpen(false);
    setForm(initialForm);
    setError("");
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      setError("Company name is required.");
      return;
    }

    if (!form.industry.trim()) {
      setError("Industry is required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await createCompany({
        ...form,
        name: form.name.trim(),
        industry: form.industry.trim(),
        website: form.website.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        postal_code: form.postal_code.trim(),
      });

      await onCreated();

      setForm(initialForm);
      setOpen(false);
    } catch (error) {
      console.error(
        "Failed to create company:",
        error
      );

      setError("Unable to create company.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
      >
        <Plus size={18} />
        New Company
      </button>

      {!open ? null : (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              handleClose();
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                  <Building2 size={23} />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Create Company
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add a new organization to
                    VectorCompliance AI.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-8 p-6">
              <section>
                <SectionHeader
                  title="Company Information"
                  description="Basic organization details"
                  icon={Building2}
                  style="bg-blue-100 text-blue-700"
                />

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <Field
                    label="Company Name"
                    required
                  >
                    <input
                      autoFocus
                      value={form.name}
                      onChange={(event) =>
                        updateField(
                          "name",
                          event.target.value
                        )
                      }
                      placeholder="ABC Technologies Pvt Ltd"
                      className="input-style"
                    />
                  </Field>

                  <Field
                    label="Industry"
                    required
                  >
                    <input
                      value={form.industry}
                      onChange={(event) =>
                        updateField(
                          "industry",
                          event.target.value
                        )
                      }
                      placeholder="Information Technology"
                      className="input-style"
                    />
                  </Field>

                  <Field label="Company Size">
                    <div className="relative">
                      <Users
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <select
                        value={form.company_size}
                        onChange={(event) =>
                          updateField(
                            "company_size",
                            event.target.value
                          )
                        }
                        className="w-full appearance-none rounded-xl border border-slate-200 py-3 pl-12 pr-10 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      >
                        <option value="">
                          Select company size
                        </option>

                        <option value="1-10">
                          1–10 employees
                        </option>

                        <option value="11-50">
                          11–50 employees
                        </option>

                        <option value="51-200">
                          51–200 employees
                        </option>

                        <option value="201-500">
                          201–500 employees
                        </option>

                        <option value="500+">
                          500+ employees
                        </option>
                      </select>
                    </div>
                  </Field>

                  <Field label="Country">
                    <div className="relative">
                      <MapPin
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        value={form.country}
                        onChange={(event) =>
                          updateField(
                            "country",
                            event.target.value
                          )
                        }
                        placeholder="India"
                        className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </Field>
                </div>
              </section>

              <section>
                <SectionHeader
                  title="Contact Information"
                  description="Organization communication details"
                  icon={Mail}
                  style="bg-emerald-100 text-emerald-700"
                />

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <Field label="Website">
                    <div className="relative">
                      <Globe2
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        value={form.website}
                        onChange={(event) =>
                          updateField(
                            "website",
                            event.target.value
                          )
                        }
                        placeholder="https://example.com"
                        className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </Field>

                  <Field label="Email">
                    <div className="relative">
                      <Mail
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="email"
                        value={form.email}
                        onChange={(event) =>
                          updateField(
                            "email",
                            event.target.value
                          )
                        }
                        placeholder="contact@example.com"
                        className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </Field>

                  <Field label="Phone">
                    <div className="relative">
                      <Phone
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        value={form.phone}
                        onChange={(event) =>
                          updateField(
                            "phone",
                            event.target.value
                          )
                        }
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </Field>
                </div>
              </section>

              <section>
                <SectionHeader
                  title="Address"
                  description="Registered company address"
                  icon={MapPin}
                  style="bg-violet-100 text-violet-700"
                />

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Field label="Street Address">
                      <input
                        value={form.address}
                        onChange={(event) =>
                          updateField(
                            "address",
                            event.target.value
                          )
                        }
                        placeholder="Building, street and area"
                        className="input-style"
                      />
                    </Field>
                  </div>

                  <Field label="City">
                    <input
                      value={form.city}
                      onChange={(event) =>
                        updateField(
                          "city",
                          event.target.value
                        )
                      }
                      placeholder="Pune"
                      className="input-style"
                    />
                  </Field>

                  <Field label="State">
                    <input
                      value={form.state}
                      onChange={(event) =>
                        updateField(
                          "state",
                          event.target.value
                        )
                      }
                      placeholder="Maharashtra"
                      className="input-style"
                    />
                  </Field>

                  <Field label="Postal Code">
                    <input
                      value={form.postal_code}
                      onChange={(event) =>
                        updateField(
                          "postal_code",
                          event.target.value
                        )
                      }
                      placeholder="411001"
                      className="input-style"
                    />
                  </Field>
                </div>
              </section>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 p-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  loading ||
                  !form.name.trim() ||
                  !form.industry.trim()
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Building2 size={17} />

                {loading
                  ? "Creating..."
                  : "Create Company"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {children}
    </div>
  );
}

function SectionHeader({
  title,
  description,
  icon: Icon,
  style,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  style: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${style}`}
      >
        <Icon size={20} />
      </div>

      <div>
        <h3 className="font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}
