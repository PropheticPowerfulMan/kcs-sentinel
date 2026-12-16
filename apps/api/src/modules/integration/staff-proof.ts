import type { OrbitPerson } from "./directory.js";

export const isStaff = (person: OrbitPerson) => person.kind === "TEACHER" || person.kind === "STAFF";

type Outcome = "verified" | "not_required" | "unlinked" | "password" | "factor" | "limited" | "unavailable";
type Input = {
  person: OrbitPerson;
  people: OrbitPerson[];
  password?: unknown;
  code?: unknown;
  nexus: string;
};

// Resolve the identifier exclusively from the server directory. Do not forward
// the operator's access token, expose the reply, or retry an authentication.
export async function verifyPunch({person, people, password, code, nexus}: Input,
    request: typeof fetch = fetch): Promise<Outcome> {
  if (!isStaff(person)) return "not_required";
  const email = person.email?.trim().toLowerCase();
  if (!email || people.filter(p => p.email?.trim().toLowerCase() === email).length !== 1) return "unlinked";
  if (typeof password !== "string" || !password || password.length > 512) return "password";
  if (code && (typeof code !== "string" || !/^\d{6}$/.test(code))) return "factor";
  try {
    const response = await request(new URL("/api/auth/login", nexus), {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(12000),
      headers: {"content-type":"application/json", "x-kcs-client":"KCS_SENTINEL"},
      body: JSON.stringify({ purpose:"STAFF_MOVEMENT", identifier:email, personId:person.id,
        password, twoFactorCode:code || undefined })
    });
    if (response.status === 428) return "factor";
    if (response.status === 429 || response.status === 423) return "limited";
    if (!response.ok) return [400,401,403].includes(response.status) ? "password" : "unavailable";
    const result = await response.json() as { data?: { verified?: boolean } };
    return result?.data?.verified === true ? "verified" : "unavailable";
  } catch { return "unavailable"; }
}
