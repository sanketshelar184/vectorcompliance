"use client";

type Props = {
    documents: number;
    controls: number;
    evidence: number;
    risk: number;
    framework: number;
};

function ProgressBar({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">
                    {label}
                </span>

                <span className="font-semibold">
                    {value}%
                </span>
            </div>

            <div className="h-3 rounded-full bg-slate-200 overflow-hidden">

                <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-700"
                    style={{
                        width: `${value}%`,
                    }}
                />

            </div>
        </div>
    );
}

export default function ComplianceBreakdown({
    documents,
    controls,
    evidence,
    risk,
    framework,
}: Props) {

    return (

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

            <h2 className="text-2xl font-bold">

                Compliance Health

            </h2>

            <p className="mb-8 text-slate-500">

                Overall health across all compliance domains.

            </p>

            <div className="space-y-6">

                <ProgressBar
                    label="Documents"
                    value={documents}
                />

                <ProgressBar
                    label="Controls"
                    value={controls}
                />

                <ProgressBar
                    label="Evidence"
                    value={evidence}
                />

                <ProgressBar
                    label="Risk"
                    value={risk}
                />

                <ProgressBar
                    label="Framework"
                    value={framework}
                />

            </div>

        </div>

    );
}