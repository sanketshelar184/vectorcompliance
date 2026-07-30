import { ShieldCheck } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">

        <div className="mx-auto flex h-20 w-20 animate-pulse items-center justify-center rounded-2xl bg-blue-600">
          <ShieldCheck
            className="text-white"
            size={36}
          />
        </div>

        <h2 className="mt-6 text-2xl font-semibold text-slate-900">
          VectorCompliance AI
        </h2>

        <p className="mt-2 text-slate-500">
          Loading your workspace...
        </p>

        <div className="mt-8 flex justify-center">
          <div className="h-2 w-56 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
          </div>
        </div>

      </div>
    </main>
  );
}