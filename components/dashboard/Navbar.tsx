
"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Settings,
  LogOut,
  Search,
  X,
  MessageSquare,
  Bell,
  CheckCheck,
  Sparkles,
  LayoutDashboard,
  Loader2,
  Inbox,
} from "lucide-react";

interface NavbarProps {
  userName: string;
  userEmail: string;
  userRole: string;
}

interface SearchFeedback {
  id: string;
  content: string;
  customerLabel?: string;
  sentiment: string;
  createdAt: string;
}

interface NotificationItem {
  id: string;
  type: "NEW_FEEDBACK" | "NEGATIVE_FEEDBACK";
  message: string;
  isRead: boolean;
  createdAt: string;
  feedback: {
    id: string;
    content: string;
    customerLabel?: string | null;
    sentiment: string;
  };
}

const pageTitles: Record<string, { title: string; description: string }> = {
  "/dashboard": {
    title: "Dashboard",
    description: "Your customer intelligence overview",
  },
  "/dashboard/feedback": {
    title: "Feedback",
    description: "Manage and review customer feedback",
  },
  "/dashboard/inbox": {
    title: "Feedback Inbox",
    description: "Review customer conversations and feedback",
  },
  "/dashboard/ai-insights": {
    title: "AI Insights",
    description: "Discover intelligent customer insights",
  },
  "/dashboard/analytics": {
    title: "Analytics",
    description: "Understand your customer sentiment and metrics",
  },
  "/dashboard/trends": {
    title: "Theme Trends",
    description: "Track emerging customer topics and trends",
  },
  "/dashboard/reports": {
    title: "VOC Reports",
    description: "Explore and export customer intelligence reports",
  },
  "/dashboard/settings": {
    title: "Settings",
    description: "Manage your workspace preferences",
  },
  "/ask": {
    title: "Ask LOOP",
    description: "Ask questions about your customer feedback",
  },
};

export default function Navbar({
  userName,
  userEmail,
  userRole,
}: NavbarProps) {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<SearchFeedback[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const currentPage =
    pageTitles[pathname] ??
    (pathname.startsWith("/dashboard/inbox/")
      ? {
          title: "Feedback Details",
          description: "Review customer feedback and activity",
        }
      : {
          title: "LOOP Workspace",
          description: "Customer intelligence platform",
        });

  useEffect(() => {
    setIsOpen(false);
    setShowNotifications(false);
    setShowResults(false);
    setSearch("");
  }, [pathname]);

  // Global feedback search
  useEffect(() => {
    const query = search.trim();

    if (!query) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearching(true);

      try {
        const response = await fetch(
          `/api/feedback?search=${encodeURIComponent(query)}&page=1`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setResults(Array.isArray(data.data) ? data.data : []);
        } else {
          setResults([]);
        }
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  // Fetch notifications
  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      if (active) setNotificationsLoading(true);

      try {
        const response = await fetch("/api/notifications", {
          cache: "no-store",
        });

        const data = await response.json();

        if (active && response.ok && data.success) {
          setNotifications(
            Array.isArray(data.notifications) ? data.notifications : []
          );
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        if (active) {
          console.error("Notification fetch error:", error);
        }
      } finally {
        if (active) {
          setNotificationsLoading(false);
        }
      }
    }

    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Mark one notification as read
  async function markAsRead(id: string) {
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setNotifications((previous) =>
          previous.map((item) =>
            item.id === id ? { ...item, isRead: true } : item
          )
        );

        if (data.updated > 0) {
          setUnreadCount((previous) => Math.max(0, previous - 1));
        }
      }
    } catch (error) {
      console.error("Mark notification read error:", error);
    }
  }

  // Mark all notifications as read
  async function markAllAsRead() {
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ markAll: true }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setNotifications((previous) =>
          previous.map((item) => ({ ...item, isRead: true }))
        );

        setUnreadCount(0);
      }
    } catch (error) {
      console.error("Mark all read error:", error);
    }
  }

  async function openNotification(item: NotificationItem) {
    if (!item.isRead) {
      await markAsRead(item.id);
    }

    setShowNotifications(false);
    window.location.href = `/dashboard/inbox/${item.feedback.id}`;
  }

  function openFeedback(id: string) {
    setShowResults(false);
    setSearch("");
    window.location.href = `/dashboard/inbox/${id}`;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0B1020]/90 backdrop-blur-2xl">
      <div className="flex min-h-[76px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

        {/* Page Heading */}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="hidden h-8 w-8 items-center justify-center rounded-lg border border-violet-400/15 bg-violet-500/10 sm:flex">
              {pathname === "/dashboard" ? (
                <LayoutDashboard size={16} className="text-violet-300" />
              ) : (
                <Sparkles size={16} className="text-violet-300" />
              )}
            </div>

            <h2 className="truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
              {currentPage.title}
            </h2>
          </div>

          <p className="mt-1 hidden text-xs text-slate-400 sm:block">
            {currentPage.description}
          </p>
        </div>

        {/* Global Search */}
        <div className="order-3 relative w-full md:order-none md:w-64 lg:w-80">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#111A2D]/80 px-3 py-2.5 transition-all duration-200 focus-within:border-violet-400/40 focus-within:ring-2 focus-within:ring-violet-500/10">
            <Search size={17} className="shrink-0 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              placeholder="Search feedback..."
              aria-label="Search feedback"
              className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />

            {searching && (
              <Loader2 size={15} className="animate-spin text-violet-400" />
            )}

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setShowResults(false);
                }}
                aria-label="Clear search"
                className="text-slate-400 transition hover:text-white"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {showResults && search.trim() && (
            <>
              <button
                type="button"
                aria-label="Close search results"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setShowResults(false)}
              />

              <div className="absolute left-0 top-14 z-50 w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111A2D] shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.025] px-4 py-3">
                  <p className="text-[10px] font-bold tracking-[1.5px] text-slate-400">
                    SEARCH RESULTS
                  </p>
                  <span className="text-xs text-slate-500">
                    {results.length} found
                  </span>
                </div>

                {searching ? (
                  <div className="flex items-center justify-center gap-2 p-6 text-sm text-slate-400">
                    <Loader2 size={16} className="animate-spin" />
                    Searching feedback...
                  </div>
                ) : results.length > 0 ? (
                  <div className="max-h-80 overflow-y-auto">
                    {results.slice(0, 6).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openFeedback(item.id)}
                        className="w-full border-b border-white/[0.05] px-4 py-3 text-left transition hover:bg-violet-500/[0.07]"
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <MessageSquare
                            size={14}
                            className="shrink-0 text-violet-400"
                          />

                          <span className="truncate text-sm font-medium text-white">
                            {item.customerLabel || "Anonymous"}
                          </span>

                          <span
                            className={`ml-auto text-[10px] font-bold ${
                              item.sentiment === "NEG"
                                ? "text-rose-400"
                                : item.sentiment === "POS"
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                            }`}
                          >
                            {item.sentiment}
                          </span>
                        </div>

                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                          {item.content}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <Inbox size={24} className="mx-auto mb-2 text-slate-600" />
                    <p className="text-sm text-slate-300">
                      No matching feedback found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try another keyword
                    </p>
                  </div>
                )}

                <div className="border-t border-white/[0.06] bg-white/[0.025] px-4 py-3">
                  <Link
                    href="/dashboard/inbox"
                    onClick={() => setShowResults(false)}
                    className="text-xs font-semibold text-violet-300 transition hover:text-violet-200"
                  >
                    Open Feedback Inbox →
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Actions */}
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((previous) => !previous);
                setIsOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={showNotifications}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-300 transition-all hover:border-violet-400/25 hover:bg-violet-500/10 hover:text-white"
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#0B1020] bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <button
                  type="button"
                  aria-label="Close notifications"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setShowNotifications(false)}
                />

                <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111A2D] shadow-2xl shadow-black/50 sm:w-96">
                  <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.025] px-4 py-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Notifications
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="flex items-center gap-1.5 text-xs font-medium text-violet-300 transition hover:text-violet-200"
                      >
                        <CheckCheck size={14} />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notificationsLoading ? (
                      <div className="flex items-center justify-center gap-2 p-7 text-sm text-slate-400">
                        <Loader2 size={16} className="animate-spin" />
                        Loading notifications...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04]">
                          <Bell size={21} className="text-slate-500" />
                        </div>
                        <p className="text-sm font-medium text-slate-300">
                          All caught up!
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          No notifications yet.
                        </p>
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openNotification(item)}
                          className={`w-full border-b border-white/[0.05] px-4 py-3 text-left transition hover:bg-violet-500/[0.06] ${
                            !item.isRead ? "bg-violet-500/[0.04]" : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                item.type === "NEGATIVE_FEEDBACK"
                                  ? "bg-rose-400"
                                  : "bg-blue-400"
                              }`}
                            />

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-white">
                                {item.type === "NEGATIVE_FEEDBACK"
                                  ? "Negative Feedback"
                                  : "New Feedback"}
                              </p>

                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                                {item.message}
                              </p>

                              <p className="mt-2 text-[10px] text-slate-500">
                                {new Date(item.createdAt).toLocaleString()}
                              </p>
                            </div>

                            {!item.isRead && (
                              <span className="text-[10px] font-semibold text-violet-300">
                                NEW
                              </span>
                            )}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsOpen((previous) => !previous);
                setShowNotifications(false);
              }}
              aria-expanded={isOpen}
              aria-label="Open user profile menu"
              className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1.5 transition-all hover:border-violet-400/25 hover:bg-violet-500/[0.07]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-sm font-bold text-white shadow-lg shadow-violet-500/20">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div className="hidden min-w-0 text-left lg:block">
                <p className="max-w-28 truncate text-xs font-semibold text-white">
                  {userName}
                </p>
                <p className="text-[10px] text-slate-500">
                  {userRole}
                </p>
              </div>

              <ChevronDown
                size={15}
                className={`hidden text-slate-400 transition-transform sm:block ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setIsOpen(false)}
                />

                <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111A2D] p-2 shadow-2xl shadow-black/50">
                  <div className="border-b border-white/[0.07] px-3 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 font-bold text-white">
                        {userName.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {userName}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {userEmail}
                        </p>
                      </div>
                    </div>

                    <span className="mt-3 inline-flex rounded-lg border border-blue-400/15 bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-blue-300">
                      {userRole}
                    </span>
                  </div>

                  <Link
                    href="/dashboard/settings"
                    onClick={() => setIsOpen(false)}
                    className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-violet-500/10 hover:text-white"
                  >
                    <Settings size={17} />
                    Settings
                  </Link>

                  <div className="my-1 border-t border-white/[0.06]" />

                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-rose-400 transition hover:bg-rose-500/10"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
