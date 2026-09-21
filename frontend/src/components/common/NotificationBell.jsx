import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, CheckCheck, Clock, ShieldAlert, FileText, UserCheck, RefreshCw, X } from 'lucide-react';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/api';

export default function NotificationBell({ onSelectNotification }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await fetchNotifications();
      setUnreadCount(data.unreadCount || 0);
      setNotifications(data.notifications || []);
    } catch (err) {
      console.warn('Notification fetch warning:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // Polling every 30s
    return () => clearInterval(interval);
  }, []);

  // Handle click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id || n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'APPLICATION_SUBMITTED':
      case 'EVALUATION_COMPLETED':
      case 'TEST_SUBMITTED':
        return <FileText className="w-3.5 h-3.5 text-[#003366]" />;
      case 'EVALUATION_ASSIGNED':
      case 'USER_REGISTERED':
        return <UserCheck className="w-3.5 h-3.5 text-blue-600" />;
      case 'APPLICATION_APPROVED':
        return <Check className="w-3.5 h-3.5 text-emerald-600" />;
      case 'APPLICATION_REJECTED':
      case 'CORRECTION_REQUESTED':
        return <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="relative font-sans" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) loadNotifications();
        }}
        className="relative p-2 rounded-lg text-slate-700 hover:text-[#003366] hover:bg-slate-100 transition-colors cursor-pointer"
        title="Official Notifications"
      >
        <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white shadow-xs animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden text-xs">
          {/* Header */}
          <div className="bg-[#003366] text-white p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              <span className="font-bold text-xs">Workflow Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded bg-rose-500/30 border border-rose-400/40 px-1.5 py-0.2 text-[10px] font-bold text-rose-100">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[11px] text-blue-200 hover:text-white underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer ml-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* List Area */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {loading && notifications.length === 0 ? (
              <div className="p-6 text-center text-slate-500 space-y-2">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#003366]" />
                <p>Loading alerts...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500 space-y-1">
                <CheckCheck className="w-6 h-6 mx-auto text-slate-400" />
                <p className="font-semibold text-slate-700">No notifications</p>
                <p className="text-[11px]">You're all caught up with your workflow tasks.</p>
              </div>
            ) : (
              notifications.map((n) => {
                const notifId = n._id || n.id;
                return (
                  <div
                    key={notifId}
                    onClick={() => {
                      if (!n.isRead) handleMarkRead(notifId);
                      if (onSelectNotification) onSelectNotification(n);
                    }}
                    className={`p-3 flex items-start gap-2.5 transition-colors cursor-pointer hover:bg-slate-50 ${
                      !n.isRead ? 'bg-blue-50/40' : 'bg-white'
                    }`}
                  >
                    <div className="mt-0.5 p-1.5 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
                      {getTypeIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className={`font-bold text-xs truncate ${!n.isRead ? 'text-[#003366]' : 'text-slate-900'}`}>
                          {n.title}
                        </p>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5 leading-snug">
                        {n.message}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1.5 text-[10px] text-slate-400">
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                        </span>
                        {!n.isRead && (
                          <button
                            type="button"
                            onClick={(e) => handleMarkRead(notifId, e)}
                            className="text-[#003366] hover:underline font-medium cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="bg-slate-50 p-2 text-center border-t border-slate-200 text-[10px] text-slate-500">
            Real-time notifications for statutory OIML R-76 lifecycle events
          </div>
        </div>
      )}
    </div>
  );
}
