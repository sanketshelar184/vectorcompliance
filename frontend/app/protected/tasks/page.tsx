"use client";

import { useEffect, useMemo, useState } from "react";

import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Plus,
  Search,
  TriangleAlert,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import TaskCard from "@/components/tasks/TaskCard";
import CreateTaskModal from "@/components/tasks/CreateTaskModal";
import EditTaskModal from "@/components/tasks/EditTaskModal";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "@/services/task";

import { useCompany } from "@/context/CompanyContext";

interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
  assignee?: string;
  due_date?: string;
}

type StatusFilter =
  | "ALL"
  | "TODO"
  | "IN_PROGRESS"
  | "COMPLETED";

export default function TasksPage() {
  const {
    company,
    loading: companyLoading,
  } = useCompany();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const [showCreate, setShowCreate] =
    useState(false);

  const [showEdit, setShowEdit] =
    useState(false);

  const [selectedTask, setSelectedTask] =
    useState<Task | null>(null);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!company) {
      setTasks([]);
      return;
    }

    loadTasks();
  }, [company]);

  async function loadTasks() {
    if (!company) return;

    setLoading(true);

    try {
      const data = await getTasks(company.id);

      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(
        "Failed to load tasks:",
        error
      );

      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(
    task: Omit<Task, "id">
  ) {
    if (!company) return;

    try {
      await createTask(company.id, task);

      setShowCreate(false);
      await loadTasks();
    } catch (error) {
      console.error(
        "Failed to create task:",
        error
      );
    }
  }

  async function handleUpdate(
    taskId: number,
    data: Partial<Task>
  ) {
    try {
      await updateTask(taskId, data);

      setShowEdit(false);
      setSelectedTask(null);

      await loadTasks();
    } catch (error) {
      console.error(
        "Failed to update task:",
        error
      );
    }
  }

  async function handleDelete(taskId: number) {
    const confirmed = window.confirm(
      "Delete this task?"
    );

    if (!confirmed) return;

    try {
      await deleteTask(taskId);
      await loadTasks();
    } catch (error) {
      console.error(
        "Failed to delete task:",
        error
      );
    }
  }

  function handleEdit(task: Task) {
    setSelectedTask(task);
    setShowEdit(true);
  }

  const statistics = useMemo(() => {
    return tasks.reduce(
      (result, task) => {
        const status = task.status.toUpperCase();

        result.total += 1;

        if (
          status === "TODO" ||
          status === "PENDING"
        ) {
          result.todo += 1;
        }

        if (status === "IN_PROGRESS") {
          result.inProgress += 1;
        }

        if (
          status === "COMPLETED" ||
          status === "DONE"
        ) {
          result.completed += 1;
        }

        return result;
      },
      {
        total: 0,
        todo: 0,
        inProgress: 0,
        completed: 0,
      }
    );
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return tasks.filter((task) => {
      const normalizedStatus =
        task.status.toUpperCase() === "PENDING"
          ? "TODO"
          : task.status.toUpperCase() === "DONE"
          ? "COMPLETED"
          : task.status.toUpperCase();

      const matchesSearch =
        query.length === 0 ||
        task.title
          .toLowerCase()
          .includes(query) ||
        (task.description ?? "")
          .toLowerCase()
          .includes(query) ||
        (task.assignee ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        normalizedStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, search, statusFilter]);

  if (companyLoading) {
    return (
      <AppShell>
        <LoadingState />
      </AppShell>
    );
  }

  if (!company) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-12 text-center">
          <ClipboardList
            size={46}
            className="mx-auto text-amber-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-amber-900">
            Select a company first
          </h2>

          <p className="mt-2 text-sm text-amber-700">
            Choose a company before managing
            compliance tasks.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
                Task Management
              </p>

              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                Compliance Tasks
              </h1>

              <p className="mt-3 max-w-2xl text-slate-300">
                Track remediation work and compliance
                activities for {company.name}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <Plus size={18} />
              New Task
            </button>
          </div>
        </section>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tasks"
            value={statistics.total}
            icon={ClipboardList}
            style="bg-blue-100 text-blue-700"
          />

          <StatCard
            title="To Do"
            value={statistics.todo}
            icon={TriangleAlert}
            style="bg-amber-100 text-amber-700"
          />

          <StatCard
            title="In Progress"
            value={statistics.inProgress}
            icon={Clock3}
            style="bg-violet-100 text-violet-700"
          />

          <StatCard
            title="Completed"
            value={statistics.completed}
            icon={CheckCircle2}
            style="bg-emerald-100 text-emerald-700"
          />
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search tasks..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as StatusFilter
                )
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="ALL">
                All statuses
              </option>

              <option value="TODO">
                To do
              </option>

              <option value="IN_PROGRESS">
                In progress
              </option>

              <option value="COMPLETED">
                Completed
              </option>
            </select>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Task Register
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Showing {filteredTasks.length} of{" "}
                {tasks.length} tasks
              </p>
            </div>

            <ClipboardList
              size={24}
              className="text-slate-400"
            />
          </div>

          <div className="p-6">
            {loading ? (
              <LoadingState compact />
            ) : filteredTasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                <ClipboardList
                  size={44}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {tasks.length === 0
                    ? "No tasks yet"
                    : "No matching tasks"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {tasks.length === 0
                    ? "Create your first compliance task."
                    : "Change the search text or status filter."}
                </p>

                {tasks.length === 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowCreate(true)
                    }
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Plus size={17} />
                    Create Task
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <CreateTaskModal
          open={showCreate}
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />

        <EditTaskModal
          open={showEdit}
          task={selectedTask}
          onClose={() => {
            setShowEdit(false);
            setSelectedTask(null);
          }}
          onSave={handleUpdate}
        />
      </div>
    </AppShell>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  style,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  style: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-4xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${style}`}
        >
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}

function LoadingState({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-center ${
        compact ? "py-14" : "min-h-[420px]"
      }`}
    >
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

        <p className="mt-4 text-sm font-medium text-slate-500">
          Loading tasks...
        </p>
      </div>
    </div>
  );
}