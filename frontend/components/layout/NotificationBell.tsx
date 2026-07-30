"use client";

import { useEffect, useState, useRef } from "react";
import { Bell, Check } from "lucide-react";
import { useCompany } from "@/context/CompanyContext";
import {
  getNotifications,
  markNotificationRead,
} from "@/services/notification";

interface Notification {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function NotificationBell() {
  const { company } = useCompany();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (company) {
      loadNotifications();
    }
  }, [company]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function loadNotifications() {
    if (!company) return;

    try {
      const data = await getNotifications(company.id);
      setNotifications(data);
    } catch (err: any) {
      if (!err?.message?.includes("Not Found")) {
        console.error("Failed to load notifications:", err);
      }
    }
  }

  async function handleRead(id: number) {
    try {
      await markNotificationRead(id);
      loadNotifications();
    } catch (err) {
      // Silently fail
    }
  }

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-xl border border-slate-200 bg-white p-2.5 hover:bg-slate-100"
      >
        <Bell size={18} />

        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-96 rounded-2xl border bg-white shadow-2xl z-50">
          <div className="border-b p-4">
            <h2 className="font-semibold">Notifications</h2>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="p-6 text-center text-slate-500">
                No notifications
              </p>
            )}

            {notifications.map((item) => (
              <div
                key={item.id}
                className={`border-b p-4 ${
                  item.is_read ? "bg-white" : "bg-blue-50"
                }`}
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{item.message}</p>
                  </div>

                  {!item.is_read && (
                    <button onClick={() => handleRead(item.id)}>
                      <Check size={18} className="text-green-600" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}