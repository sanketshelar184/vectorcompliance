"use client";

import { generateTasks } from "@/services/remediation";

type Props = {
  actions: {
    id: string;
    label: string;
  }[];
};

export default function AIActionButtons({
  actions,
}: Props) {

  async function handleAction(id: string) {

    switch (id) {

      case "generate_tasks":

        try {

          const result = await generateTasks(1);

          alert(result.message);

        } catch (err) {

          alert("Failed to generate tasks.");

        }

        break;

      case "executive_report":

        alert("Executive Report coming soon.");

        break;

      case "gap_analysis":

        window.location.href = "/analytics";

        break;

      case "export_pdf":

        alert("PDF Export coming soon.");

        break;

      default:

        alert("Unknown action.");
    }

  }

  return (

    <div className="mt-4 flex flex-wrap gap-3">

      {actions.map((action) => (

        <button
          key={action.id}
          onClick={() => handleAction(action.id)}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          {action.label}
        </button>

      ))}

    </div>

  );

}