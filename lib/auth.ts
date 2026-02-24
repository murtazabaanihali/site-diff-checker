import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

import { db } from "@/db";
import { users } from "@/db/schema";

const SESSION_COOKIE_NAME = "web-monitor-session";
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 365, // 1 year
};

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId) {
    return null;
  }

  try {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.sessionId, sessionId))
      .limit(1);

    if (user.length === 0) {
      return null;
    }

    // Update last active timestamp
    await db
      .update(users)
      .set({ lastActiveAt: new Date() })
      .where(eq(users.id, user[0].id));

    return user[0];
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

export async function createOrGetUser() {
  const cookieStore = await cookies();
  const existingSessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  // If session exists, try to get user
  if (existingSessionId) {
    const existingUser = await getCurrentUser();
    if (existingUser) {
      return existingUser;
    }
  }

  // Create new user and session
  const sessionId = randomUUID();

  try {
    const newUser = await db
      .insert(users)
      .values({
        sessionId,
      })
      .returning();

    const user = newUser[0];

    // Set secure cookie
    cookieStore.set(SESSION_COOKIE_NAME, sessionId, SESSION_COOKIE_OPTIONS);

    return user;
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Failed to create user session");
  }
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    // Auto-create user if none exists
    return await createOrGetUser();
  }

  return user;
}

export function getSessionCookieName() {
  return SESSION_COOKIE_NAME;
}
