"use client";

import {
  CalendarDays,
  User,
  Pencil,
  Trash2,
  ClipboardCheck,
} from "lucide-react";

import TaskStatusBadge from "./TaskStatusBadge";
import TaskPriorityBadge from "./TaskPriorityBadge";

interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
  assignee?: string;
  due_date?: string;
}

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: number) => void;
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
            <ClipboardCheck size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="text-lg font-bold text-slate-900">
              {task.title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {task.description ??
                "No task description provided."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <TaskPriorityBadge priority={task.priority} />
          <TaskStatusBadge status={task.status} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
        <InfoItem
          icon={User}
          value={task.assignee ?? "Unassigned"}
        />

        <InfoItem
          icon={CalendarDays}
          value={
            task.due_date
              ? new Date(
                  task.due_date
                ).toLocaleDateString()
              : "No due date"
          }
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        >
          <Pencil size={16} />
          Edit Task
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  );
}

function InfoItem({
  icon: Icon,
  value,
}: {
  icon: React.ElementType;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
      <Icon
        size={16}
        className="text-slate-400"
      />

      <span>{value}</span>
    </div>
  );
}