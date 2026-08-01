"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { getToken } from "@/lib/auth";
import {
  formatLimit,
  getPlan,
  plans,
  type PlanKey,
} from "@/lib/plans";
import {
  createRazorpayOrder,
  getBillingPlan,
  updateBillingPlan,
  verifyRazorpayPayment,
} from "@/services/billing";

const RAZORPAY_KEY_ID =
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";

export default function PricingPlans() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [currentPlan, setCurrentPlan] =
    useState<PlanKey | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(() => Boolean(getToken()));
  const [updatingPlan, setUpdatingPlan] =
    useState<PlanKey | null>(null);
  const [paymentState, setPaymentState] = useState<{
    planKey: PlanKey | null;
    status: "idle" | "opening" | "verifying" | "success" | "failed";
    message?: string;
  }>({
    planKey: null,
    status: "idle",
  });

  const isAuthenticated = Boolean(getToken());

  useEffect(() => {
    if (!mounted || !isAuthenticated) {
      return;
    }

    let cancelled = false;

    async function loadPlan() {
      try {
        const data = await getBillingPlan();

        if (!cancelled) {
          setCurrentPlan(data.plan_tier);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load billing plan:", error);
          setCurrentPlan(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingPlan(false);
        }
      }
    }

    loadPlan();

    return () => {
      cancelled = true;
    };
  }, [mounted, isAuthenticated]);

  async function handleSelectPlan(planKey: PlanKey) {
    if (!isAuthenticated) {
      return;
    }

    if (planKey === currentPlan) {
      toast.info("You are already on this plan.");
      return;
    }

    setUpdatingPlan(planKey);
    setPaymentState({
      planKey,
      status: planKey === "free" ? "success" : "opening",
    });

    try {
      if (planKey === "free") {
        const data = await updateBillingPlan(planKey);
        setCurrentPlan(data.plan_tier);
        toast.success(`${getPlan(data.plan_tier).name} plan selected`);
        setPaymentState({
          planKey,
          status: "success",
        });
        return;
      }

      await ensureRazorpayScript();
      const order = await createRazorpayOrder(planKey);
      setPaymentState({
        planKey,
        status: "opening",
      });

      const RazorpayCtor = (window as Window & {
        Razorpay?: new (options: Record<string, unknown>) => {
          open: () => void;
        };
      }).Razorpay;

      if (!RazorpayCtor) {
        throw new Error("Razorpay Checkout is not available.");
      }

      const razorpay = new RazorpayCtor({
        key: RAZORPAY_KEY_ID || order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "VectorCompliance AI",
        description: `${getPlan(planKey).name} plan`,
        order_id: order.order_id,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setPaymentState({
              planKey,
              status: "verifying",
            });
            const data = await verifyRazorpayPayment({
              plan_tier: planKey,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setCurrentPlan(data.plan_tier);
            setPaymentState({
              planKey,
              status: "success",
            });
            toast.success(`${getPlan(data.plan_tier).name} plan activated`);
          } catch (error) {
            console.error("Payment verification failed:", error);
            const message = getErrorMessage(
              error,
              "Payment was received but could not be verified."
            );
            setPaymentState({
              planKey,
              status: "failed",
              message,
            });
            toast.error(message);
          }
        },
        theme: {
          color: "#4f46e5",
        },
        modal: {
          ondismiss: () => {
            setPaymentState({
              planKey,
              status: "failed",
              message: "Payment was cancelled.",
            });
            toast.info("Payment cancelled.");
          },
        },
        config: {
          display: {
            hide: ["itunes", "google_pay"],
          },
        },
      });

      const razorpayWithEvents = razorpay as typeof razorpay & {
        on?: (
          event: string,
          callback: (response: { error?: { description?: string } }) => void
        ) => void;
      };

      razorpayWithEvents.on?.(
        "payment.failed",
        (response: { error?: { description?: string } }) => {
          console.error("Razorpay payment failed:", response);
          const message =
            response.error?.description ??
            "The payment could not be completed.";
          setPaymentState({
            planKey,
            status: "failed",
            message,
          });
          toast.error(message);
        }
      );

      razorpay.open();
    } catch (error) {
      console.error("Failed to update plan:", error);
      const message = getErrorMessage(
        error,
        "Unable to update plan right now."
      );
      setPaymentState({
        planKey,
        status: "failed",
        message,
      });
      toast.error(message);
    } finally {
      setUpdatingPlan(null);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-4">
      {plans.map((plan) => {
        const canRenderAuthState = mounted;
        const isCurrentPlan =
          canRenderAuthState &&
          !loadingPlan &&
          currentPlan !== null &&
          currentPlan === plan.key;

        return (
          <section
            key={plan.key}
            className={`overflow-hidden rounded-3xl border ${
              plan.key === "pro"
                ? "border-indigo-300 shadow-xl shadow-indigo-100"
                : "border-slate-200 shadow-lg"
            } bg-white`}
          >
            <div className={`bg-gradient-to-r ${plan.accent} p-6 text-white`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">
                    {plan.badge}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold">{plan.name}</h2>
                </div>
                {plan.key === "pro" && (
                  <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    Popular
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-end gap-2">
                <span className="text-4xl font-black">{plan.price}</span>
                {plan.key !== "enterprise" && (
                  <span className="pb-1 text-sm text-white/80">/ month</span>
                )}
              </div>

              <p className="mt-3 text-sm leading-6 text-white/80">
                {plan.description}
              </p>
            </div>

            <div className="p-6">
              <ul className="space-y-3">
                {plan.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-slate-700"
                  >
                    <Check
                      size={16}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">Key limits</p>
                <dl className="mt-3 space-y-2">
                  <Row label="Workspaces" value={formatLimit(plan.limits.workspaces)} />
                  <Row label="Seats" value={formatLimit(plan.limits.seats)} />
                  <Row label="Documents" value={formatLimit(plan.limits.documentsPerMonth)} />
                  <Row label="AI messages" value={formatLimit(plan.limits.aiMessagesPerMonth)} />
                  <Row label="Exports" value={formatLimit(plan.limits.exportsPerMonth)} />
                  <Row label="History" value={`${plan.limits.historyDays} days`} />
                </dl>
              </div>

              <div className="mt-6 flex items-center gap-3 text-sm">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold ${
                    plan.key === "free"
                      ? "bg-slate-100 text-slate-700"
                      : "bg-blue-50 text-blue-700"
                  }`}
                >
                  <Sparkles size={14} />
                  {plan.key === "free" ? "Try now" : "Upgrade-ready"}
                </span>
                {plan.key !== "free" && (
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Razorpay checkout
                  </span>
                )}
              </div>

              {paymentState.planKey === plan.key &&
                paymentState.status !== "idle" && (
                  <div
                    className={`mt-4 rounded-2xl px-4 py-3 text-sm font-medium ${
                      paymentState.status === "success"
                        ? "bg-emerald-50 text-emerald-700"
                        : paymentState.status === "failed"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {paymentState.status === "opening" &&
                      "Opening Razorpay secure checkout..."}
                    {paymentState.status === "verifying" &&
                      "Verifying payment on the server..."}
                    {paymentState.status === "success" &&
                      "Payment confirmed and plan updated."}
                    {paymentState.status === "failed" &&
                      (paymentState.message ??
                        "Payment flow stopped. You can try again.")}
                  </div>
                )}

              <div className="mt-6">
                {!canRenderAuthState ? (
                  <div className="inline-flex w-full items-center justify-center rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-500">
                    Loading...
                  </div>
                ) : !isAuthenticated ? (
                  <Link
                    href="/login"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:opacity-95"
                  >
                    Log in to choose
                  </Link>
                ) : isCurrentPlan ? (
                  <div className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                    Current plan
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan.key)}
                    disabled={updatingPlan === plan.key}
                    className={`inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-70 ${
                      plan.key === "free"
                        ? "bg-slate-900"
                        : plan.key === "enterprise"
                        ? "bg-emerald-600"
                        : "bg-indigo-600"
                    }`}
                  >
                    {updatingPlan === plan.key ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        {plan.key === "free"
                          ? "Updating..."
                          : "Launching Razorpay..."}
                      </span>
                    ) : plan.key === "enterprise" ? (
                      "Talk to sales"
                    ) : plan.key === "free" ? (
                      "Choose Free"
                    ) : (
                      `Pay with Razorpay`
                    )}
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message
    ? error.message
    : fallback;
}

function ensureRazorpayScript() {
  return new Promise<void>((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Browser context required"));
      return;
    }

    if ((window as Window & { Razorpay?: unknown }).Razorpay) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay Checkout")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay Checkout"));
    document.body.appendChild(script);
  });
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900">{value}</dd>
    </div>
  );
}
