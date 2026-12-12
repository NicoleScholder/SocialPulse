import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { one } from "./db";
import type { Team } from "./constants";

// V1 ohne Passwort: Man wählt einmal seinen Namen, der Browser merkt ihn sich in einem Cookie.
export const PROFILE_COOKIE = "sp_profile";
const MAX_AGE = 60 * 60 * 24 * 365;

export type User = { id: number; name: string; team: Team };

export async function setCurrentUser(userId: number) {
  (await cookies()).set(PROFILE_COOKIE, String(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearCurrentUser() {
  (await cookies()).delete(PROFILE_COOKIE);
}

export async function getUser(): Promise<User | null> {
  const uid = Number((await cookies()).get(PROFILE_COOKIE)?.value);
  if (!uid) return null;
  return (await one<User>("select id, name, team from users where id = $1", [uid])) ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/start");
  return user;
}
