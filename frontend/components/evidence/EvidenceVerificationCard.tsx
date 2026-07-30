interface Props {
    verified?: boolean;
    confidence?: number;
  }
  
  export default function EvidenceVerificationCard({
    verified = false,
    confidence = 0,
  }: Props) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">
          Verification Status
        </h3>
  
        <div className="flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 text-sm font-semibold ${
              verified
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {verified ? "Verified" : "Pending Verification"}
          </span>
  
          <span className="text-sm text-slate-500">
            Confidence {confidence}%
          </span>
        </div>
      </div>
    );
  }