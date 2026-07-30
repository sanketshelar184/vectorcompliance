import { api } from "@/lib/api";

export function getNotifications(companyId: number) {
  return api.get(`/notifications/${companyId}`);
}

export function markNotificationRead(notificationId: number) {
  return api.put(
    `/notifications/${notificationId}/read`,
    {}
  );
}