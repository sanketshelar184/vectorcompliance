"use client";

import { useState, useRef, useEffect } from "react";
import {
  MoreVertical,
  Pencil,
  Trash2,
  Settings,
} from "lucide-react";

interface Props {
  onEdit?: () => void;
  onDelete?: () => void;
  onSettings?: () => void;
}

export default function CompanyActions({
  onEdit,
  onDelete,
  onSettings,
}: Props) {
  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(e: MouseEvent) {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", close);

    return () =>
      document.removeEventListener(
        "mousedown",
        close
      );
  }, []);

  return (
    <div
      className="relative"
      ref={ref}
    >
      <button
        onClick={() => setOpen(!open)}
        className="rounded-lg p-2 hover:bg-slate-100"
      >
        <MoreVertical size={20} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-52 rounded-xl border border-slate-200 bg-white shadow-xl">

          <button
            onClick={onEdit}
            className="flex w-full items-center gap-3 px-4 py-3 hover:bg-slate-50"
          >
            <Pencil size={18} />
            Edit Company
          </button>

          <button
            onClick={onSettings}
            className="flex w-full items-center gap-3 px-4 py-3 hover:bg-slate-50"
          >
            <Settings size={18} />
            Settings
          </button>

          <hr />

          <button
            onClick={onDelete}
            className="flex w-full items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50"
          >
            <Trash2 size={18} />
            Delete Company
          </button>

        </div>
      )}
    </div>
  );
}