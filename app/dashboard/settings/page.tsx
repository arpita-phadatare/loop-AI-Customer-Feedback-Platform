
"use client";

import { useState } from "react";
import {
  User,
  Building2,
  Bell,
  Brain,
  Shield,
  Save,
  Check,
  Sparkles,
  Lock,
  Mail,
  AlertTriangle,
  ChevronRight,
  Settings2,
} from "lucide-react";

type Section =
  | "profile"
  | "workspace"
  | "ai"
  | "notifications"
  | "security";

export default function SettingsPage() {
  const [activeSection, setActiveSection] =
    useState<Section>("profile");

  const [saved, setSaved] = useState(false);

  const [aiEnabled, setAiEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] =
    useState(true);
  const [negativeAlerts, setNegativeAlerts] =
    useState(true);

  const menu = [
    {
      id: "profile" as Section,
      label: "Profile",
      description: "Your account information",
      icon: User,
    },
    {
      id: "workspace" as Section,
      label: "Workspace",
      description: "Company workspace settings",
      icon: Building2,
    },
    {
      id: "ai" as Section,
      label: "AI Intelligence",
      description: "AI analysis preferences",
      icon: Brain,
    },
    {
      id: "notifications" as Section,
      label: "Notifications",
      description: "Alerts and email preferences",
      icon: Bell,
    },
    {
      id: "security" as Section,
      label: "Security",
      description: "Account security settings",
      icon: Shield,
    },
  ];

  function handleSave() {
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  }

  const activeItem = menu.find(
    (item) => item.id === activeSection
  );

  function Toggle({
    enabled,
    onClick,
    label,
  }: {
    enabled: boolean;
    onClick: () => void;
    label: string;
  }) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={onClick}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111a2c] ${
          enabled ? "bg-violet-600" : "bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8">

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-violet-300">
            <Settings2 size={16} />
            <span>Workspace configuration</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Settings
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Manage your account, workspace, AI intelligence
            and notification preferences.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111a2c] px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
            <Shield size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">
              Account settings
            </p>
            <p className="text-sm font-medium text-slate-200">
              Personal preferences
            </p>
          </div>
        </div>
      </div>

      {/* SETTINGS LAYOUT */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">

        {/* SIDEBAR */}
        <aside className="h-fit rounded-2xl border border-slate-800 bg-[#111a2c] p-3">
          <div className="px-3 pb-3 pt-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Preferences
            </p>
          </div>

          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {menu.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`group flex min-w-[175px] flex-1 items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 lg:min-w-0 lg:flex-none ${
                    active
                      ? "border-violet-500/30 bg-violet-500/10 text-white"
                      : "border-transparent text-slate-400 hover:border-slate-700 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                      active
                        ? "bg-violet-500/15 text-violet-300"
                        : "bg-slate-800 text-slate-400 group-hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="whitespace-nowrap text-sm font-semibold">
                      {item.label}
                    </p>
                    <p className="mt-1 hidden truncate text-xs text-slate-500 sm:block">
                      {item.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={16}
                    className={`hidden shrink-0 lg:block ${
                      active
                        ? "text-violet-300"
                        : "text-slate-600"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <div className="mt-5 hidden rounded-xl border border-slate-800 bg-[#0b1322] p-4 lg:block">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <Lock size={17} />
            </div>
            <p className="text-sm font-semibold text-slate-200">
              Your workspace
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Manage your preferences from one place.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111a2c]">

          {/* SECTION HEADER */}
          <div className="flex flex-col gap-3 border-b border-slate-800 px-5 py-6 sm:px-8">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Settings</span>
              <ChevronRight size={13} />
              <span className="text-violet-300">
                {activeItem?.label}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                {activeItem?.label}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {activeItem?.description}
              </p>
            </div>
          </div>

          {/* PROFILE */}
          {activeSection === "profile" && (
            <section className="p-5 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                  <User size={21} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    Personal information
                  </h3>
                  <p className="text-xs text-slate-500">
                    Your basic account details
                  </p>
                </div>
              </div>

              <div className="max-w-2xl space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Full name
                  </label>
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1322] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Email address
                  </label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1322] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Your email address is used for account identification.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* WORKSPACE */}
          {activeSection === "workspace" && (
            <section className="p-5 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300">
                  <Building2 size={21} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    Workspace information
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure your company workspace
                  </p>
                </div>
              </div>

              <div className="max-w-2xl space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Workspace name
                  </label>
                  <input
                    type="text"
                    placeholder="Your company"
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1322] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Workspace description
                  </label>
                  <textarea
                    placeholder="Describe your workspace..."
                    rows={4}
                    className="w-full resize-none rounded-xl border border-slate-700 bg-[#0b1322] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                  />
                </div>
              </div>
            </section>
          )}

          {/* AI SETTINGS */}
          {activeSection === "ai" && (
            <section className="p-5 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                  <Brain size={21} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    AI analysis preferences
                  </h3>
                  <p className="text-xs text-slate-500">
                    Control your AI intelligence preferences
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-5">
                  <div className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        AI Feedback Analysis
                      </p>
                      <p className="mt-1 max-w-lg text-sm leading-6 text-slate-400">
                        Automatically analyze new customer feedback
                        and generate AI-powered insights.
                      </p>
                      <span
                        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          aiEnabled
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-slate-700/50 text-slate-400"
                        }`}
                      >
                        {aiEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </div>

                  <Toggle
                    enabled={aiEnabled}
                    onClick={() => setAiEnabled(!aiEnabled)}
                    label="AI Feedback Analysis"
                  />
                </div>
              </div>

              <div className="mt-5 flex gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                <Brain
                  size={18}
                  className="mt-0.5 shrink-0 text-blue-300"
                />
                <p className="text-xs leading-5 text-slate-400">
                  AI intelligence preferences are displayed here.
                  Existing feedback analysis behavior is unchanged.
                </p>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS */}
          {activeSection === "notifications" && (
            <section className="p-5 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-300">
                  <Bell size={21} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    Notification preferences
                  </h3>
                  <p className="text-xs text-slate-500">
                    Choose the alerts you want to receive
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-5 rounded-2xl border border-slate-800 bg-[#0b1322] p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300">
                      <Mail size={19} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        Email notifications
                      </p>
                      <p className="mt-1 text-sm leading-5 text-slate-400">
                        Receive product and workspace updates.
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {emailNotifications ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                  </div>

                  <Toggle
                    enabled={emailNotifications}
                    onClick={() =>
                      setEmailNotifications(!emailNotifications)
                    }
                    label="Email notifications"
                  />
                </div>

                <div className="flex items-center justify-between gap-5 rounded-2xl border border-slate-800 bg-[#0b1322] p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                      <AlertTriangle size={19} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        Negative feedback alerts
                      </p>
                      <p className="mt-1 text-sm leading-5 text-slate-400">
                        Get notified when important negative feedback
                        is detected.
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {negativeAlerts ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                  </div>

                  <Toggle
                    enabled={negativeAlerts}
                    onClick={() =>
                      setNegativeAlerts(!negativeAlerts)
                    }
                    label="Negative feedback alerts"
                  />
                </div>
              </div>
            </section>
          )}

          {/* SECURITY */}
          {activeSection === "security" && (
            <section className="p-5 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                  <Shield size={21} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    Account security
                  </h3>
                  <p className="text-xs text-slate-500">
                    Manage your account security preferences
                  </p>
                </div>
              </div>

              <div className="max-w-2xl rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
                    <Lock size={20} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold text-white">
                      Password
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      Keep your account secure with a strong password.
                    </p>

                    <button
                      type="button"
                      className="mt-5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-violet-500/40 hover:bg-slate-700"
                    >
                      Change password
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SAVE BAR */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-800 bg-[#0e1728] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="min-h-5">
              {saved && (
                <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400">
                  <Check size={16} />
                  Settings saved
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e1728]"
            >
              <Save size={17} />
              Save changes
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
