"use client";

type Item = {
  framework: string;
  coverage: number;
};

export default function FrameworkCoverage({
  data,
}: {
  data: Item[];
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-6">

        <h2 className="text-xl font-bold">
          Framework Coverage
        </h2>

        <p className="text-sm text-slate-500">
          Current implementation status
        </p>

      </div>

      <div className="space-y-6">

        {data.map((item) => (

          <div key={item.framework}>

            <div className="mb-2 flex justify-between">

              <span className="font-medium">
                {item.framework}
              </span>

              <span className="font-semibold">
                {item.coverage}%
              </span>

            </div>

            <div className="h-3 rounded-full bg-slate-200">

              <div
                className="h-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-700"
                style={{
                  width: `${item.coverage}%`,
                }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}