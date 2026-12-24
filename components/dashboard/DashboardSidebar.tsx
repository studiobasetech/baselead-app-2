"use client";
import { clearActiveCompanyClient, companyFilterClient } from "@/lib/active-company";

import {
  LayoutDashboard,
  Search,
  Users,
  GitBranch,
  Send,
  Calendar as CalendarIcon,
  Plug,
  Settings,
  LogOut,
  Bell,
  X,
  Target,
  Mail,
  CheckCircle2,
  Menu,
  MoreHorizontal,
  Sun,
  Workflow,
  FileSignature,
  Trophy,
  BookOpen,
  PhoneCall,
} from "lucide-react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type MouseEvent, type CSSProperties } from "react";

import { supabase } from "@/components/lib/supabase";
import { useLanguage } from "@/components/i18n/LanguageProvider";

const GOLD = "#F5C518";
const BRAND = "#3B82F6";
const BORDER = "#262626";
const MUTED = "#8C8C8C";

const NAV = [
  { icon: Sun, label: "Today", href: "/today", color: "#F5C518" },
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", color: "#3B82F6" },
  { icon: Users, label: "Leads", href: "/leads", color: "#2DD4BF" },
  { icon: GitBranch, label: "Pipeline", href: "/pipeline", color: "#2DD4BF" },
  { icon: Send, label: "Outreach", href: "/outreach", color: "#F97316" },
  { icon: PhoneCall, label: "Calls", href: "/calls", color: "#22C55E" },
  { icon: Workflow, label: "Sequences", href: "/sequences", color: "#F472B6" },
  { icon: CalendarIcon, label: "Calendar", href: "/calendar", color: "#3B82F6" },
  { icon: BookOpen, label: "Sales Toolkit", href: "/resources", color: "#F5C518" },
  { icon: Trophy, label: "Team Performance", href: "/team", color: "#F5C518" },
  { icon: Plug, label: "Integrations", href: "/integrations", color: "#84CC16" },
  { icon: Settings, label: "Settings", href: "/settings", color: "#9CA3AF" },
];

// The four most-used pages shown in the mobile bottom bar.
const MOBILE_NAV = ["/today", "/leads", "/pipeline", "/outreach"].map(
  (href) => NAV.find((item) => item.href === href)!
);

type WorkspaceData = {
  companyName: string;
  companyLogo: string;
  userName: string;
  userEmail: string;
  userId: string;
};

type Notification = {
  id: string;
  type: "lead" | "outreach" | "meeting" | "system";
  title: string;
  message: string;
  createdAt: string;
  href: string;
};

const EMPTY_WORKSPACE: WorkspaceData = {
  companyName: "",
  companyLogo: "",
  userName: "",
  userEmail: "",
  userId: "",
};

const READ_KEY = "baselead_read_notifications";

function loadReadIds(userId: string): string[] {
  try {
    const raw = window.localStorage.getItem(`${READ_KEY}:${userId}`);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveReadIds(userId: string, ids: string[]) {
  try {
    window.localStorage.setItem(
      `${READ_KEY}:${userId}`,
      JSON.stringify(ids.slice(-200))
    );
  } catch {
    // Storage can be unavailable (private mode); ignore.
  }
}

/* =========================================================
   REAL NOTIFICATIONS
   Built from the user's latest leads and outreach activity.
========================================================= */

async function fetchNotifications(userId: string): Promise<Notification[]> {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const now = new Date().toISOString();
  const inTwoDays = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

  const [leadsResult, repliesResult, upcomingResult] = await Promise.all([
    supabase
      .from("leads")
      .select("id, name, company, ai_score, intent_score, created_at")
      .eq("user_id", userId)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("outreach")
      .select("id, lead_id, subject, campaign, replied_at")
      .eq("user_id", userId)
      .not("replied_at", "is", null)
      .gte("replied_at", since)
      .order("replied_at", { ascending: false })
      .limit(5),
    supabase
      .from("outreach")
      .select("id, subject, campaign, next_step, next_step_at")
      .eq("user_id", userId)
      .gte("next_step_at", now)
      .lte("next_step_at", inTwoDays)
      .order("next_step_at", { ascending: true })
      .limit(5),
  ]);

  const items: Notification[] = [];

  for (const lead of leadsResult.data ?? []) {
    const score = Number(lead.ai_score ?? lead.intent_score ?? 0);
    const who = lead.company || lead.name || "A new lead";

    items.push({
      id: `lead-${lead.id}`,
      type: "lead",
      title: score >= 70 ? "New high-opportunity lead" : "New lead added",
      message: score >= 70 ? `${who} · ${score}/100` : who,
      createdAt: lead.created_at,
      href: "/leads",
    });
  }

  for (const reply of repliesResult.data ?? []) {
    items.push({
      id: `reply-${reply.id}`,
      type: "outreach",
      title: "Outreach reply received",
      message: reply.subject || reply.campaign || "",
      createdAt: reply.replied_at,
      href: "/outreach",
    });
  }

  for (const step of upcomingResult.data ?? []) {
    items.push({
      id: `step-${step.id}-${step.next_step_at}`,
      type: "meeting",
      title: "Upcoming follow-up",
      message: step.next_step || step.subject || step.campaign || "",
      createdAt: step.next_step_at,
      href: "/outreach",
    });
  }

  return items
    .filter((item) => item.createdAt)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 12);
}

/* Apple-style notification look: an "app icon" per kind of notification. */
const NOTIF_KIND: Record<Notification["type"], { label: string; from: string; to: string }> = {
  lead: { label: "New lead", from: "#5AA2FF", to: "#1D4ED8" },
  outreach: { label: "Outreach", from: "#34D8C4", to: "#0F766E" },
  meeting: { label: "Meeting", from: "#C4A8FF", to: "#6D28D9" },
  system: { label: "BaseLead", from: "#A3E635", to: "#4D7C0F" },
};

/** Groups notifications as Today / Yesterday / Earlier, newest first. */
function groupByDay(items: Notification[]) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const today = startOfToday.getTime();
  const yesterday = today - 86400000;
  const groups: { key: string; label: string; items: Notification[] }[] = [
    { key: "today", label: "Today", items: [] },
    { key: "yesterday", label: "Yesterday", items: [] },
    { key: "earlier", label: "Earlier", items: [] },
  ];
  for (const item of items) {
    const time = new Date(item.createdAt).getTime();
    const group = time >= today ? groups[0] : time >= yesterday ? groups[1] : groups[2];
    group.items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}

function timeAgo(value: string, language: string) {
  const diff = new Date(value).getTime() - Date.now();
  const minutes = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(language, { numeric: "auto" });

  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");

  return rtf.format(Math.round(hours / 24), "day");
}

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, language } = useLanguage();

  const [loggingOut, setLoggingOut] = useState(false);
  const [workspace, setWorkspace] = useState<WorkspaceData>(EMPTY_WORKSPACE);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* =====================================================
     LOAD WORKSPACE + NOTIFICATIONS
  ===================================================== */

  const loadWorkspace = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setWorkspace(EMPTY_WORKSPACE);
        setNotifications([]);
        return;
      }

      const metadata = user.user_metadata || {};

      // limit(1): never fails if an account ever has more than one company row.
      const { data: companyRows, error: companyError } = await supabase
        .from("company_profiles")
        .select("company_name, logo_url")
        .eq(...companyFilterClient(user.id))
        .limit(1);
      const company = companyRows?.[0] ?? null;

      // Aborted requests (page change while loading) are normal, not errors.
      const aborted = /abort/i.test(`${companyError?.message ?? ""} ${companyError?.details ?? ""}`);
      if (companyError && !aborted) {
        console.warn("Sidebar company load error:", companyError.message || companyError.code || "unknown error", companyError.details ?? "");
      }

      setWorkspace({
        companyName: company?.company_name?.trim() || "",
        companyLogo: company?.logo_url || "",
        userName: metadata.full_name?.trim() || metadata.name?.trim() || "",
        userEmail: user.email || "",
        userId: user.id,
      });

      setReadIds(loadReadIds(user.id));

      try {
        setNotifications(await fetchNotifications(user.id));
      } catch (error) {
        console.error("Notifications load error:", error);
      }
    } catch (error) {
      console.error("Unexpected sidebar load error:", error);
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadWorkspace();

    // Settings dispatches this event after saving the company.
    window.addEventListener("baselead-company-updated", loadWorkspace);
    // Leads added/deleted elsewhere → notifications update too.
    window.addEventListener("baselead:data-changed", loadWorkspace);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        setWorkspace(EMPTY_WORKSPACE);
        setNotifications([]);
        return;
      }

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        loadWorkspace();
      }
    });

    // Refresh notifications every 2 minutes.
    const interval = window.setInterval(loadWorkspace, 120000);

    return () => {
      window.removeEventListener("baselead-company-updated", loadWorkspace);
      window.removeEventListener("baselead:data-changed", loadWorkspace);
      subscription.unsubscribe();
      window.clearInterval(interval);
    };
  }, [loadWorkspace]);

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!mobileOpen) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /* =====================================================
     HELPERS
  ===================================================== */

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function getInitials() {
    const source = workspace.companyName || workspace.userName || "BL";

    return (
      source
        .trim()
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase() || "BL"
    );
  }

  const displayCompanyName =
    workspace.companyName ||
    (loadingWorkspace ? t("Loading...") : t("Set up your company"));

  const displayUserName =
    workspace.userName || workspace.userEmail || t("Account Owner");

  const unread = notifications.filter((item) => !readIds.includes(item.id));
  const notificationCount = unread.length;

  function markAsRead(ids: string[]) {
    const next = Array.from(new Set([...readIds, ...ids]));
    setReadIds(next);

    if (workspace.userId) saveReadIds(workspace.userId, next);
  }

  function openNotification(item: Notification) {
    markAsRead([item.id]);
    setNotificationsOpen(false);
    setMobileOpen(false);
    router.push(item.href);
  }

  // Close the drawer whenever a link inside it is clicked.
  function closeOnLinkClick(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a")) {
      setMobileOpen(false);
    }
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Logout error:", error);
        setLoggingOut(false);
        return;
      }

      clearActiveCompanyClient();
      window.location.href = "/login";
    } catch (error) {
      console.error("Unexpected logout error:", error);
      setLoggingOut(false);
    }
  }

  function getNotificationIcon(type: Notification["type"]) {
    const kind = NOTIF_KIND[type];
    const glyph = {
      lead: <Target size={16} strokeWidth={2.2} />,
      outreach: <Mail size={16} strokeWidth={2.2} />,
      meeting: <CalendarIcon size={16} strokeWidth={2.2} />,
      system: <CheckCircle2 size={16} strokeWidth={2.2} />,
    }[type];

    return (
      <div
        className="bl-notif-icon bl-keep-white flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-white"
        style={{ backgroundImage: `linear-gradient(160deg, ${kind.from}, ${kind.to})` }}
      >
        {glyph}
      </div>
    );
  }

  const badge = notificationCount > 0 && (
    <span
      className="bl-notif-badge absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums"
      style={{ backgroundColor: "#FF3B30", color: "#FFFFFF" }}
    >
      {notificationCount > 9 ? "9+" : notificationCount}
    </span>
  );

  /* =====================================================
     PANEL (shared by desktop sidebar and mobile drawer)
  ===================================================== */

  const panel = (
    <>
      <div className="flex items-center justify-between px-6 pb-5 pt-7">
        <Link href="/today" className="block">
          <img
            src="/logo-on-dark.png"
            alt="BaseLead"
            className="bl-logo-dark h-auto w-[160px]"
          />
          <img
            src="/logo-on-light.png"
            alt="BaseLead"
            className="bl-logo-light h-auto w-[160px]"
          />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="ml-2 flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-white lg:hidden"
          aria-label={t("Close menu")}
        >
          <X size={20} />
        </button>
      </div>

      {!notificationsOpen && (
        <div className="mb-5 px-5">
          <Link
            href="/search"
            className="flex w-full items-center justify-center rounded-xl py-3 text-base font-bold transition-opacity hover:opacity-90"
            style={{ backgroundColor: BRAND, color: "#FFFFFF" }}
          >
            + {t("New Search")}
          </Link>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              window.dispatchEvent(new CustomEvent("baselead:command"));
            }}
            className="group mt-3 flex h-11 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-gray-500 transition hover:border-[#3B82F6]/40 hover:bg-white/[0.05] hover:text-gray-300"
            aria-label={t("Search")}
          >
            <Search size={16} className="text-[#3B82F6]" />
            <span className="flex-1 text-left">{t("Search")}…</span>
            <kbd className="bl-kbd hidden lg:inline-flex">⌘K</kbd>
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col">
        {!notificationsOpen ? (
          <nav className="flex-1 space-y-1 overflow-y-auto px-3">
            {NAV.map(({ icon: Icon, label, href, color }) => {
              const active = isActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  data-active={active ? "true" : "false"}
                  className={`baselead-sidebar-nav-item bl-nav relative flex items-center gap-4 rounded-xl px-4 py-3 text-base font-medium ${
                    active ? "baselead-sidebar-nav-active" : ""
                  }`}
                  style={
                    (active
                      ? {
                          "--nav": color,
                          backgroundColor: "rgba(255, 255, 255, 0.07)",
                          color: "white",
                          boxShadow:
                            "inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 24px -12px rgba(0,0,0,0.8)",
                        }
                      : { "--nav": color, color: MUTED }) as unknown as CSSProperties
                  }
                >
                  <Icon
                    size={22}
                    strokeWidth={1.8}
                    className="bl-nav-icon"
                    style={active ? { color } : undefined}
                  />
                  <span>{t(label)}</span>
                </Link>
              );
            })}
          </nav>
        ) : (
          <div className="bl-notif-panel flex min-h-0 flex-1 flex-col">
            {/* Header */}
            <div className="px-5 pb-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-white">
                  {t("Notifications")}
                </h2>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  className="bl-notif-close flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                  aria-label={t("Close notifications")}
                >
                  <X size={14} strokeWidth={2.4} />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="bl-notif-seg relative flex rounded-[9px] p-[2px]" role="tablist">
                  {(["all", "unread"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={notifFilter === option}
                      data-active={notifFilter === option}
                      onClick={() => setNotifFilter(option)}
                      className="bl-notif-seg-item relative rounded-[7px] px-3 py-1 text-[12px] font-medium"
                    >
                      {option === "all" ? t("All") : t("Unread")}
                      {option === "unread" && notificationCount > 0 && (
                        <span className="ml-1 tabular-nums opacity-60">{notificationCount}</span>
                      )}
                    </button>
                  ))}
                </div>

                {notificationCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAsRead(notifications.map((item) => item.id))}
                    className="bl-notif-link text-[12px] font-medium"
                  >
                    {t("Mark all read")}
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
              {(() => {
                const visible = notifFilter === "unread" ? unread : notifications;
                if (visible.length === 0) {
                  return (
                    <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
                      <div className="bl-notif-empty flex h-14 w-14 items-center justify-center rounded-full">
                        <CheckCircle2 size={24} strokeWidth={1.8} />
                      </div>
                      <p className="mt-4 text-[15px] font-semibold tracking-[-0.01em] text-white">
                        {notifications.length === 0 ? t("No notifications") : t("You're all caught up")}
                      </p>
                      <p className="mt-1 max-w-[220px] text-[12px] leading-5" style={{ color: MUTED }}>
                        {t("New leads, replies and follow-ups will appear here.")}
                      </p>
                    </div>
                  );
                }

                let order = 0;
                return groupByDay(visible).map((group) => (
                  <section key={group.key} className="mb-3">
                    <h3 className="px-2 pb-1.5 pt-2 text-[13px] font-semibold tracking-[-0.01em] text-white">
                      {t(group.label)}
                    </h3>
                    <div className="space-y-2">
                      {group.items.map((item) => {
                        const read = readIds.includes(item.id);
                        const delay = Math.min(order++, 8) * 35;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openNotification(item)}
                            data-read={read}
                            className="bl-notif-card bl-notif-in group relative flex w-full gap-3 p-3 text-left"
                            style={{ animationDelay: `${delay}ms` }}
                          >
                            {getNotificationIcon(item.type)}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="bl-notif-kind truncate text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                                  {t(NOTIF_KIND[item.type].label)}
                                </span>
                                <span className="bl-notif-time shrink-0 text-[11px] tabular-nums">
                                  {timeAgo(item.createdAt, language)}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[13px] font-semibold leading-[18px] tracking-[-0.01em] text-white">
                                {t(item.title)}
                              </p>
                              {item.message && (
                                <p className="bl-notif-msg mt-0.5 line-clamp-2 text-[12px] leading-[17px]">
                                  {item.message}
                                </p>
                              )}
                            </div>

                            {!read && (
                              <span
                                aria-label={t("Unread")}
                                className="absolute right-3 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
                                style={{ backgroundColor: "#0A84FF", boxShadow: "0 0 0 3px rgba(10,132,255,0.18)" }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ));
              })()}
            </div>
          </div>
        )}
      </div>

      {!notificationsOpen && (
        <div className="border-t" style={{ borderColor: BORDER }}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            className="flex w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-white/[0.03]"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell size={19} strokeWidth={1.8} style={{ color: MUTED }} />
                {badge}
              </div>
              <span className="text-sm font-medium" style={{ color: MUTED }}>
                {t("Notifications")}
              </span>
            </div>
          </button>

          <Link
            href="/settings"
            className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-white/[0.03]"
          >
            {workspace.companyLogo ? (
              <img
                src={workspace.companyLogo}
                alt={displayCompanyName}
                className="h-10 w-10 shrink-0 rounded-full border border-white/10 object-cover"
              />
            ) : (
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                style={{ backgroundColor: BRAND, color: "#FFFFFF" }}
              >
                {getInitials()}
              </div>
            )}

            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-semibold text-white">
                {displayCompanyName}
              </div>
              <div className="truncate text-xs" style={{ color: MUTED }}>
                {displayUserName}
              </div>
            </div>
          </Link>

          <div className="px-3 pb-4">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-base font-medium transition-colors hover:bg-[#F22F46]/[0.06] hover:text-[#F22F46] disabled:opacity-60"
              style={{ color: MUTED }}
            >
              <LogOut size={22} strokeWidth={1.8} />
              <span>{loggingOut ? t("Logging out...") : t("Log out")}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside
        className="baselead-sidebar sticky top-0 z-30 hidden h-screen w-60 shrink-0 flex-col border-r backdrop-blur-2xl lg:flex"
        style={{ borderColor: BORDER, backgroundColor: "rgba(8, 8, 10, 0.62)" }}
      >
        {panel}
      </aside>

      {/* MOBILE TOP BAR */}
      <header
        className="baselead-mobile-topbar fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b bg-black/55 px-4 backdrop-blur-2xl lg:hidden"
        style={{ borderColor: BORDER }}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-300 hover:bg-white/5"
          aria-label={t("Open menu")}
        >
          <Menu size={22} />
        </button>

        <Link href="/today">
          <img src="/logo-on-dark.png" alt="BaseLead" className="bl-logo-dark h-6 w-auto" />
          <img src="/logo-on-light.png" alt="BaseLead" className="bl-logo-light h-6 w-auto" />
        </Link>

        <button
          type="button"
          onClick={() => {
            setNotificationsOpen(true);
            setMobileOpen(true);
          }}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-300 hover:bg-white/5"
          aria-label={t("Notifications")}
        >
          <span className="relative">
            <Bell size={20} />
            {badge}
          </span>
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label={t("Close menu")}
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside
            onClick={closeOnLinkClick}
            className="baselead-sidebar relative flex h-full w-[86%] max-w-[300px] flex-col border-r shadow-2xl backdrop-blur-2xl"
            style={{ borderColor: BORDER, backgroundColor: "rgba(8, 8, 10, 0.82)" }}
          >
            {panel}
          </aside>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}
      <nav
        className="baselead-mobile-bottombar fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch justify-around border-t bg-black/55 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden"
        style={{ borderColor: BORDER }}
      >
        {MOBILE_NAV.map(({ icon: Icon, label, href }) => {
          const active = isActive(href);

          return (
            <Link
              key={href}
              href={href}
              className="flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium"
              style={{ color: active ? BRAND : MUTED }}
            >
              <Icon size={20} strokeWidth={1.8} />
              <span className="max-w-full truncate px-1">{t(label)}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setNotificationsOpen(false);
            setMobileOpen(true);
          }}
          className="flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium"
          style={{ color: MUTED }}
        >
          <MoreHorizontal size={20} strokeWidth={1.8} />
          <span>{t("More")}</span>
        </button>
      </nav>
    </>
  );
}
