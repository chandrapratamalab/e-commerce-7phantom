"use server";

import { revalidatePath } from "next/cache";
import { mockDb } from "@/lib/data/mock/db";

export async function updateProfileNameAction(
  userId: string,
  displayName: string,
) {
  try {
    const trimmed = displayName.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      return {
        ok: false as const,
        error: "Display name must be between 2 and 40 characters.",
      };
    }
    const profile = mockDb.updateUserProfile(userId, { displayName: trimmed });
    revalidatePath("/account");
    return { ok: true as const, profile };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Update failed";
    return { ok: false as const, error: message };
  }
}

export async function updateProfileEmailAction(
  userId: string,
  newEmail: string,
  currentPassword?: string,
) {
  try {
    const cleanEmail = newEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return {
        ok: false as const,
        error: "Please enter a valid email address.",
      };
    }

    if (!currentPassword || currentPassword.trim().length === 0) {
      return {
        ok: false as const,
        error: "Current password is required to authorize an email change.",
      };
    }

    const current = mockDb.profiles.find((p) => p.id === userId);
    if (current && current.email.toLowerCase() === cleanEmail) {
      return {
        ok: false as const,
        error: "New email address must be different from your current email.",
      };
    }

    const profile = mockDb.updateUserEmail(userId, cleanEmail);
    revalidatePath("/account");
    return {
      ok: true as const,
      profile,
      message: `Email updated to ${cleanEmail}. Verification receipt dispatched.`,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Email update failed";
    return { ok: false as const, error: message };
  }
}

export async function updateProfilePasswordAction(
  userId: string,
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
) {
  try {
    if (!currentPassword || currentPassword.trim().length === 0) {
      return {
        ok: false as const,
        error: "Current password is required.",
      };
    }

    if (!newPassword || newPassword.length < 8) {
      return {
        ok: false as const,
        error: "New password must be at least 8 characters long.",
      };
    }

    if (newPassword !== confirmPassword) {
      return {
        ok: false as const,
        error: "New passwords do not match. Please verify and try again.",
      };
    }

    if (currentPassword === newPassword) {
      return {
        ok: false as const,
        error: "New password must be different from your current password.",
      };
    }

    const profile = mockDb.updateUserPassword(userId);
    revalidatePath("/account");
    return {
      ok: true as const,
      profile,
      message: "Password updated successfully. Active sessions remain secure.",
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Password update failed";
    return { ok: false as const, error: message };
  }
}

export async function toggleDiscordAction(userId: string, connect: boolean) {
  try {
    const profile = mockDb.updateUserProfile(userId, {
      discordUsername: connect ? "alexrvn" : undefined,
    });
    revalidatePath("/account");
    return { ok: true as const, profile };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Action failed";
    return { ok: false as const, error: message };
  }
}
