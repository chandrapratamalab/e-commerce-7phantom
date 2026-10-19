"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Coins,
  Disc,
  DollarSign,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Link as LinkIcon,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Unlink,
} from "lucide-react";
import {
  toggleDiscordAction,
  updateProfileEmailAction,
  updateProfileNameAction,
  updateProfilePasswordAction,
} from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearDemoRole, setDemoRole, useDemoRole } from "@/lib/demo-session";
import { formatUsd } from "@/lib/format";
import type { AdminStats, Profile } from "@/lib/data/types";
import { cn } from "cn";

interface ProfileCardProps {
  initialProfile: Profile;
  adminProfile?: Profile;
  stats?: AdminStats;
}

export function ProfileCard({
  initialProfile,
  adminProfile,
  stats,
}: ProfileCardProps) {
  const role = useDemoRole() ?? initialProfile.role;
  const activeProfile =
    role === "admin" && adminProfile ? adminProfile : initialProfile;
  const [profile, setProfile] = useState<Profile>(activeProfile);
  const [displayName, setDisplayName] = useState(activeProfile.displayName);
  const [prevRole, setPrevRole] = useState(role);

  // Sync state during render when role changes
  if (role !== prevRole) {
    setPrevRole(role);
    const nextProf =
      role === "admin" && adminProfile ? adminProfile : initialProfile;
    setProfile(nextProf);
    setDisplayName(nextProf.displayName);
  }

  const [isSavingName, setIsSavingName] = useState(false);
  const [nameSuccess, setNameSuccess] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  // Email Connection & Change State
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Password Change State
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Discord State
  const [isDiscordLoading, setIsDiscordLoading] = useState(false);

  // Handle Display Name Save
  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    if (isSavingName) return;

    setIsSavingName(true);
    setNameError(null);
    setNameSuccess(false);

    try {
      const res = await updateProfileNameAction(profile.id, displayName);
      if (!res.ok) {
        setNameError(res.error);
        return;
      }
      setProfile(res.profile);
      setNameSuccess(true);
      setTimeout(() => setNameSuccess(false), 2500);
    } finally {
      setIsSavingName(false);
    }
  }

  // Handle Email Update
  async function handleSaveEmail(e: React.FormEvent) {
    e.preventDefault();
    if (isSavingEmail) return;

    setIsSavingEmail(true);
    setEmailError(null);
    setEmailSuccess(null);

    try {
      const res = await updateProfileEmailAction(
        profile.id,
        newEmail,
        emailCurrentPassword,
      );
      if (!res.ok) {
        setEmailError(res.error);
        return;
      }
      setProfile(res.profile);
      setEmailSuccess(res.message);
      setNewEmail("");
      setEmailCurrentPassword("");
      setTimeout(() => {
        setEmailSuccess(null);
        setShowEmailForm(false);
      }, 4000);
    } finally {
      setIsSavingEmail(false);
    }
  }

  // Handle Password Update
  async function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    if (isSavingPassword) return;

    setIsSavingPassword(true);
    setPasswordError(null);
    setPasswordSuccess(null);

    try {
      const res = await updateProfilePasswordAction(
        profile.id,
        currentPassword,
        newPassword,
        confirmPassword,
      );
      if (!res.ok) {
        setPasswordError(res.error);
        return;
      }
      setProfile(res.profile);
      setPasswordSuccess(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setPasswordSuccess(null);
        setShowPasswordForm(false);
      }, 4000);
    } finally {
      setIsSavingPassword(false);
    }
  }

  // Handle Discord Toggle
  async function handleToggleDiscord() {
    setIsDiscordLoading(true);
    try {
      const connect = !profile.discordUsername;
      const res = await toggleDiscordAction(profile.id, connect);
      if (res.ok) {
        setProfile(res.profile);
      }
    } finally {
      setIsDiscordLoading(false);
    }
  }

  const memberSince = new Date(profile.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const lastPasswordUpdate = profile.passwordUpdatedAt
    ? new Date(profile.passwordUpdatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Active";

  const isAdmin = role === "admin";

  return (
    <div className="space-y-6">
      {/* Admin Operations Command Center (Shown when role is admin) */}
      {isAdmin ? (
        <div className="space-y-6">
          {/* Admin Hero Card */}
          <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/15 via-card to-card p-6 md:p-8 shadow-sm">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl border border-primary/50 bg-primary/20 text-primary shadow-sm shadow-primary/20">
                  <ShieldCheck className="size-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-primary/40 bg-primary/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                      Root Operator
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-medium text-success">
                      <span className="size-1.5 rounded-full bg-success animate-pulse" />
                      Ops Desk Active
                    </span>
                  </div>
                  <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-foreground md:text-2xl">
                    7PHANTOM Control Plane
                  </h2>
                  <p className="text-xs text-muted-foreground font-mono">
                    Operator ID: {profile.id} · Security Level: Full Superuser
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/admin"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition shadow-md shadow-primary/25"
                >
                  <LayoutDashboard className="size-4" />
                  Launch Admin Dashboard
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Real-time Platform KPIs */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-muted-foreground text-[11px] uppercase tracking-wider font-semibold">
                <span>30d Gross Volume</span>
                <DollarSign className="size-3.5 text-primary" />
              </div>
              <p className="mt-2 font-mono text-xl font-bold text-foreground tabular-nums">
                {formatUsd(stats?.revenue30dUsd ?? 28450)}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Crypto settlements & top-ups
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-muted-foreground text-[11px] uppercase tracking-wider font-semibold">
                <span>Orders (30d)</span>
                <Receipt className="size-3.5 text-info" />
              </div>
              <p className="mt-2 font-mono text-xl font-bold text-foreground tabular-nums">
                {stats?.orders30dCount ?? 184}{" "}
                <span className="text-xs text-muted-foreground font-normal">
                  invoices
                </span>
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Average order value: $58.31
              </p>
            </div>

            <div className="rounded-xl border border-danger/30 bg-danger/5 p-4">
              <div className="flex items-center justify-between text-danger text-[11px] uppercase tracking-wider font-semibold">
                <span>AML Review Holds</span>
                <AlertCircle className="size-3.5" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-xl font-bold text-danger tabular-nums">
                  {stats?.amlHoldsCount ?? 1}
                </span>
                <Link
                  href="/admin/orders"
                  className="text-[11px] font-semibold text-danger hover:underline"
                >
                  Review Queue →
                </Link>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Requires compliance approval
              </p>
            </div>

            <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
              <div className="flex items-center justify-between text-warning text-[11px] uppercase tracking-wider font-semibold">
                <span>Low Stock Drops</span>
                <AlertTriangle className="size-3.5" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-xl font-bold text-warning tabular-nums">
                  {stats?.lowStockCount ?? 2}
                </span>
                <Link
                  href="/admin/products"
                  className="text-[11px] font-semibold text-warning hover:underline"
                >
                  Restock Batch →
                </Link>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Under 15 available keys
              </p>
            </div>
          </div>

          {/* Admin Modules Launchpad */}
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-center justify-between border-b border-border/80 pb-4">
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Admin Command Center Modules
                </h3>
                <p className="text-xs text-muted-foreground">
                  Direct shortcuts to all back-office management consoles.
                </p>
              </div>
              <Link
                href="/admin"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Open Control Plane →
              </Link>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Link
                href="/admin"
                className="group rounded-xl border border-border/80 bg-secondary/30 p-4 transition hover:border-primary/50 hover:bg-secondary/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <LayoutDashboard className="size-4" />
                    </div>
                    <span className="font-heading text-sm font-semibold text-foreground group-hover:text-primary">
                      Operations Dashboard
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Real-time platform overview, volume deltas, and operational alerts.
                </p>
              </Link>

              <Link
                href="/admin/orders"
                className="group rounded-xl border border-border/80 bg-secondary/30 p-4 transition hover:border-primary/50 hover:bg-secondary/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-danger/10 text-danger">
                      <Receipt className="size-4" />
                    </div>
                    <span className="font-heading text-sm font-semibold text-foreground group-hover:text-primary">
                      Orders & AML Dispatch
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Manual fulfillment dispatch, AML sanctions hold review, and buyer chat.
                </p>
              </Link>

              <Link
                href="/admin/products"
                className="group rounded-xl border border-border/80 bg-secondary/30 p-4 transition hover:border-primary/50 hover:bg-secondary/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-info/10 text-info">
                      <Package className="size-4" />
                    </div>
                    <span className="font-heading text-sm font-semibold text-foreground group-hover:text-primary">
                      Products & Stock
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Create digital products, edit USD pricing, and bulk-import serial keys.
                </p>
              </Link>

              <Link
                href="/admin/coupons"
                className="group rounded-xl border border-border/80 bg-secondary/30 p-4 transition hover:border-primary/50 hover:bg-secondary/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-warning/10 text-warning">
                      <Tag className="size-4" />
                    </div>
                    <span className="font-heading text-sm font-semibold text-foreground group-hover:text-primary">
                      Coupons & Promo
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Manage percentage and fixed promotional discounts and usage caps.
                </p>
              </Link>

              <Link
                href="/admin/settings"
                className="group rounded-xl border border-border/80 bg-secondary/30 p-4 transition hover:border-primary/50 hover:bg-secondary/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-secondary text-foreground">
                      <Settings className="size-4" />
                    </div>
                    <span className="font-heading text-sm font-semibold text-foreground group-hover:text-primary">
                      Fee & System Rules
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Configure wallet 3% vs crypto 5% fee levers and invoice timers.
                </p>
              </Link>

              <Link
                href="/admin/payments"
                className="group rounded-xl border border-border/80 bg-secondary/30 p-4 transition hover:border-primary/50 hover:bg-secondary/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Coins className="size-4" />
                    </div>
                    <span className="font-heading text-sm font-semibold text-foreground group-hover:text-primary">
                      Payments & Audit Logs
                    </span>
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Inspect blockchain invoices, reverify hashes, and immutable audit logs.
                </p>
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* 1. Profile Overview & Display Name Card */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 font-heading text-xl font-bold text-primary">
              {profile.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {profile.displayName}
                </h2>
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary uppercase">
                  {isAdmin ? "Root Admin" : role}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {isAdmin
                  ? "System Operator Account · Full Platform Clearance"
                  : `Member since ${memberSince}`}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearDemoRole}
            className="h-9 gap-1.5 rounded-xl border-danger/30 text-xs text-danger hover:bg-danger/10"
          >
            <LogOut className="size-3.5" />
            Sign Out
          </Button>
        </div>

        {/* Edit Display Name */}
        <form
          onSubmit={handleSaveName}
          className="mt-8 border-t border-border/80 pt-6"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="display-name-input"
              className="font-heading text-sm font-semibold text-foreground"
            >
              Display Name
            </label>
            <p className="text-xs text-muted-foreground">
              This alias is visible across customer receipts and manual order
              fulfillment desks.
            </p>
          </div>

          <div className="mt-3 flex max-w-md items-center gap-2">
            <Input
              id="display-name-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name or callsign"
              className="h-10 rounded-xl border-border bg-secondary/50 text-sm focus-visible:border-primary"
            />
            <Button
              type="submit"
              disabled={isSavingName || displayName === profile.displayName}
              className="h-10 shrink-0 gap-1.5 rounded-xl text-xs font-semibold"
            >
              {isSavingName ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : nameSuccess ? (
                <>
                  <Check className="size-3.5 text-success" />
                  Saved
                </>
              ) : (
                "Save Name"
              )}
            </Button>
          </div>

          {nameError ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-danger">
              <AlertCircle className="size-3.5 shrink-0" />
              {nameError}
            </p>
          ) : null}
        </form>
      </div>

      {/* 2. Email Connection & Change Email Card */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg border border-info/30 bg-info/10 text-info">
                <Mail className="size-4" />
              </span>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Email Connection
              </h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Your primary communication link for invoice receipts, digital license
              keys, and emergency security alerts.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setShowEmailForm((prev) => !prev);
              setEmailError(null);
              setEmailSuccess(null);
            }}
            className="h-8 gap-1.5 rounded-xl text-xs"
          >
            <Mail className="size-3.5 text-info" />
            {showEmailForm ? "Cancel Change" : "Change Email"}
          </Button>
        </div>

        {/* Current Active Connection Badge */}
        <div className="mt-4 rounded-xl border border-border/80 bg-secondary/40 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Active Primary Email
              </span>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-foreground">
                  {profile.email}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-success/30 bg-success/10 px-2 py-0.5 font-sans text-[11px] font-medium text-success">
                  <CheckCircle2 className="size-3" />
                  Verified & Connected
                </span>
              </div>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              Receipts: Active · 2FA Ready
            </span>
          </div>
        </div>

        {/* Change Email Form */}
        {showEmailForm ? (
          <form
            onSubmit={handleSaveEmail}
            className="mt-6 rounded-xl border border-primary/20 bg-primary/[0.03] p-5 space-y-4"
          >
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Change Connected Email Address
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Enter your new destination email and verify with your current
                account password.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-email-input"
                  className="text-xs font-medium text-foreground"
                >
                  New Email Address
                </label>
                <Input
                  id="new-email-input"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="new.email@example.com"
                  className="h-10 rounded-xl border-border bg-card text-sm focus-visible:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="email-auth-pass"
                  className="text-xs font-medium text-foreground"
                >
                  Current Password (Authorize)
                </label>
                <Input
                  id="email-auth-pass"
                  type="password"
                  required
                  value={emailCurrentPassword}
                  onChange={(e) => setEmailCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="h-10 rounded-xl border-border bg-card text-sm focus-visible:border-primary"
                />
              </div>
            </div>

            {emailError ? (
              <div className="flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3.5 py-2 text-xs text-danger">
                <AlertCircle className="size-4 shrink-0" />
                <span>{emailError}</span>
              </div>
            ) : null}

            {emailSuccess ? (
              <div className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 px-3.5 py-2 text-xs text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{emailSuccess}</span>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowEmailForm(false)}
                className="h-9 rounded-lg text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSavingEmail || !newEmail || !emailCurrentPassword}
                className="h-9 gap-1.5 rounded-lg text-xs font-semibold"
              >
                {isSavingEmail ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Updating Email...
                  </>
                ) : (
                  "Update Email Address"
                )}
              </Button>
            </div>
          </form>
        ) : null}
      </div>

      {/* 3. Password & Security Card */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                <KeyRound className="size-4" />
              </span>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Password & Security
              </h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage your account password and security credentials for instant
              logins and authorized checkouts.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setShowPasswordForm((prev) => !prev);
              setPasswordError(null);
              setPasswordSuccess(null);
            }}
            className="h-8 gap-1.5 rounded-xl text-xs"
          >
            <Lock className="size-3.5 text-primary" />
            {showPasswordForm ? "Cancel Change" : "Change Password"}
          </Button>
        </div>

        {/* Current Password State Indicator */}
        <div className="mt-4 rounded-xl border border-border/80 bg-secondary/40 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Encrypted Master Password
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Last updated: {lastPasswordUpdate}
                </p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-info">
              Standard 8+ Character Protection
            </span>
          </div>
        </div>

        {/* Change Password Form */}
        {showPasswordForm ? (
          <form
            onSubmit={handleSavePassword}
            className="mt-6 rounded-xl border border-primary/20 bg-primary/[0.03] p-5 space-y-4"
          >
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Update Account Password
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Choose a strong password with at least 8 characters. You will need to
                confirm your existing password.
              </p>
            </div>

            <div className="space-y-3.5">
              {/* Current Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="current-password-input"
                  className="text-xs font-medium text-foreground"
                >
                  Current Password
                </label>
                <div className="relative">
                  <Input
                    id="current-password-input"
                    type={showCurrentPass ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="h-10 rounded-xl border-border bg-card pr-10 text-sm focus-visible:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    title={showCurrentPass ? "Hide password" : "Show password"}
                  >
                    {showCurrentPass ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password & Confirm Password */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="new-password-input"
                      className="font-medium text-foreground"
                    >
                      New Password
                    </label>
                    <span
                      className={cn(
                        "font-mono text-[11px]",
                        newPassword.length >= 8
                          ? "text-success font-medium"
                          : "text-muted-foreground",
                      )}
                    >
                      {newPassword.length >= 8
                        ? "✓ Min 8 chars met"
                        : "Min 8 chars required"}
                    </span>
                  </div>
                  <div className="relative">
                    <Input
                      id="new-password-input"
                      type={showNewPass ? "text" : "password"}
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="h-10 rounded-xl border-border bg-card pr-10 text-sm focus-visible:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      title={showNewPass ? "Hide password" : "Show password"}
                    >
                      {showNewPass ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="confirm-password-input"
                      className="font-medium text-foreground"
                    >
                      Confirm New Password
                    </label>
                    {confirmPassword.length > 0 ? (
                      <span
                        className={cn(
                          "font-mono text-[11px]",
                          confirmPassword === newPassword
                            ? "text-success font-medium"
                            : "text-danger",
                        )}
                      >
                        {confirmPassword === newPassword
                          ? "✓ Match"
                          : "Passwords differ"}
                      </span>
                    ) : null}
                  </div>
                  <div className="relative">
                    <Input
                      id="confirm-password-input"
                      type={showConfirmPass ? "text" : "password"}
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="h-10 rounded-xl border-border bg-card pr-10 text-sm focus-visible:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      title={
                        showConfirmPass ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPass ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {passwordError ? (
              <div className="flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3.5 py-2 text-xs text-danger">
                <AlertCircle className="size-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            ) : null}

            {passwordSuccess ? (
              <div className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 px-3.5 py-2 text-xs text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowPasswordForm(false)}
                className="h-9 rounded-lg text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  isSavingPassword ||
                  !currentPassword ||
                  newPassword.length < 8 ||
                  newPassword !== confirmPassword
                }
                className="h-9 gap-1.5 rounded-lg text-xs font-semibold"
              >
                {isSavingPassword ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  "Update Password"
                )}
              </Button>
            </div>
          </form>
        ) : null}
      </div>

      {/* 4. Connected Accounts */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Connected Accounts
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Link external gaming identities for instant verification and priority order handling.
        </p>

        <div className="mt-4 rounded-xl border border-border/80 bg-secondary/40 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#5865F2]/10 text-[#5865F2]">
                <Disc className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Discord
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {profile.discordUsername
                    ? `Connected as @${profile.discordUsername}`
                    : "Not linked"}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDiscordLoading}
              onClick={handleToggleDiscord}
              className="h-8 gap-1.5 rounded-lg text-xs"
            >
              {profile.discordUsername ? (
                <>
                  <Unlink className="size-3" />
                  Disconnect Discord
                </>
              ) : (
                <>
                  <LinkIcon className="size-3" />
                  Connect Discord
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* 5. Demo Switcher */}
      <div className="rounded-2xl border border-border/60 bg-secondary/30 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Sparkles className="size-3.5 text-primary" />
              <span>Demo Role Persona Switcher</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Currently acting as{" "}
              <strong className="text-foreground capitalize">{role}</strong>. Switch
              persona to preview admin management or customer checkout views.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDemoRole(role === "admin" ? "customer" : "admin")}
            className="h-8 rounded-lg text-xs text-primary shrink-0"
          >
            Switch to {role === "admin" ? "Customer" : "Admin"}
          </Button>
        </div>
      </div>
    </div>
  );
}
