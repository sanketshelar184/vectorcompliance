"use client";

interface Document {
  id: number;
  filename: string;
  document_type?: string;
  compliance_score?: number;
  uploaded_at?: string;
}

interface Props {
  documents: Document[];
}

export default function DocumentTable({
  documents,
}: Props) {
  if (documents.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-semibold">
          No Documents
        </h2>

        <p className="mt-2 text-slate-500">
          Upload your first compliance document.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

      <table className="w-full">

        <thead className="bg-slate-100">

          <tr className="text-left">

            <th className="p-4">Document</th>
            <th className="p-4">Type</th>
            <th className="p-4">Score</th>
            <th className="p-4">Uploaded</th>
            <th className="p-4">Actions</th>

          </tr>

        </thead>

        <tbody>

          {documents.map((doc) => (

            <tr
              key={doc.id}
              className="border-t hover:bg-slate-50"
            >

              <td className="p-4 font-medium">
                {doc.filename}
              </td>

              <td className="p-4">
                {doc.document_type ?? "-"}
              </td>

              <td className="p-4">

                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">

                  {doc.compliance_score ?? 0}%

                </span>

              </td>

              <td className="p-4">

                {doc.uploaded_at
                  ? new Date(doc.uploaded_at).toLocaleDateString()
                  : "-"}

              </td>

              <td className="p-4">

                <div className="flex gap-2">

                  <button className="rounded-lg bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">
                    View
                  </button>

                  <button className="rounded-lg bg-red-600 px-3 py-1 text-white hover:bg-red-700">
                    Delete
                  </button>

                </div>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}