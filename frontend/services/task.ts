import { api } from "@/lib/api";

export interface TaskPayload {
  title: string;
  description?: string;
  priority: string;
  status: string;
  assignee?: string;
  due_date?: string;
}

export function getTasks(companyId: number) {
  return api.get(`/tasks/company/${companyId}`);
}

export function createTask(
  companyId: number,
  data: TaskPayload
) {
  return api.post(
    `/tasks/company/${companyId}`,
    data
  );
}

export function updateTask(
  taskId: number,
  data: Partial<TaskPayload>
) {
  return api.put(
    `/tasks/${taskId}`,
    data
  );
}

export function deleteTask(taskId: number) {
  return api.delete(`/tasks/${taskId}`);
}