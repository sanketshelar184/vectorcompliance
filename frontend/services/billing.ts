import { api } from "@/lib/api";
import type { PlanKey } from "@/lib/plans";

export type BillingPlanResponse = {
  plan_tier: PlanKey;
  limits?: Record<string, unknown>;
};

export function getBillingPlan() {
  return api.get("/billing/plan") as Promise<BillingPlanResponse>;
}

export function updateBillingPlan(plan_tier: PlanKey) {
  return api.put("/billing/plan", {
    plan_tier,
  }) as Promise<BillingPlanResponse>;
}

export function createRazorpayOrder(plan_tier: PlanKey) {
  return api.post("/billing/razorpay/order", {
    plan_tier,
  }) as Promise<{
    order_id: string;
    amount: number;
    currency: string;
    key_id: string;
  }>;
}

export function verifyRazorpayPayment(payload: {
  plan_tier: PlanKey;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  return api.post("/billing/razorpay/verify", payload) as Promise<BillingPlanResponse>;
}
