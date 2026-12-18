import { createServerFn } from "@tanstack/react-start";
import type { ClientRecord, ClientStatus, Project } from "@/lib/vault-storage";

const DEFAULT_SUPABASE_URL = "https://trmczztrplsqwjgbpwkr.supabase.co";
const DEFAULT_PIN = "2026";

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return { url, serviceKey };
}

async function hashPinServer(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`akash-vault:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function supabaseFetch(path: string, init?: RequestInit) {
  const { url, serviceKey } = getSupabaseConfig();
  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  }
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase error (${res.status}): ${text}`);
  }
  return res;
}

async function verifyServerPin(pin: string): Promise<boolean> {
  const candidate = await hashPinServer(pin.trim());
  const res = await supabaseFetch("vault_settings?key=eq.pin_hash&select=value");
  const rows = (await res.json()) as Array<{ value: string }>;
  const savedHash = rows[0]?.value;
  if (!savedHash) {
    const defaultHash = await hashPinServer(DEFAULT_PIN);
    return candidate === defaultHash;
  }
  return candidate === savedHash;
}

type DbClientRow = {
  id: string;
  name: string;
  brand: string;
  email: string;
  phone: string;
  project_type: string;
  budget: string;
  status: string;
  notes: string;
  created_at: string;
};

function mapRowToClient(row: DbClientRow): ClientRecord {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    email: row.email,
    phone: row.phone,
    projectType: row.project_type,
    budget: row.budget,
    status: row.status as ClientStatus,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export const getPublicProjects = createServerFn({ method: "GET" }).handler(async () => {
  const { serviceKey } = getSupabaseConfig();
  if (!serviceKey) return { projects: null as Project[] | null };
  try {
    const res = await supabaseFetch("vault_settings?key=eq.projects&select=value");
    const rows = (await res.json()) as Array<{ value: Project[] }>;
    return { projects: rows[0]?.value ?? null };
  } catch {
    return { projects: null as Project[] | null };
  }
});

export const submitClientBrief = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      name: string;
      brand?: string;
      email?: string;
      phone?: string;
      projectType?: string;
      notes?: string;
    }) => input
  )
  .handler(async ({ data }) => {
    const id = `cl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const createdAt = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    await supabaseFetch("vault_clients", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id,
        name: data.name.trim(),
        brand: (data.brand ?? "").trim(),
        email: (data.email ?? "").trim(),
        phone: (data.phone ?? "").trim(),
        project_type: (data.projectType ?? "Video Editing").trim(),
        budget: "",
        status: "Lead",
        notes: (data.notes ?? "").trim(),
        created_at: createdAt,
      }),
    });

    return { ok: true, id, createdAt };
  });

export const unlockVault = createServerFn({ method: "POST" })
  .inputValidator((input: { pin: string }) => input)
  .handler(async ({ data }) => {
    const ok = await verifyServerPin(data.pin);
    if (!ok) return { ok: false as const, clients: [] as ClientRecord[], projects: null as Project[] | null };

    const [clientsRes, projectsRes] = await Promise.all([
      supabaseFetch("vault_clients?select=*&order=inserted_at.desc"),
      supabaseFetch("vault_settings?key=eq.projects&select=value"),
    ]);

    const clientRows = (await clientsRes.json()) as DbClientRow[];
    const projectRows = (await projectsRes.json()) as Array<{ value: Project[] }>;

    return {
      ok: true as const,
      clients: clientRows.map(mapRowToClient),
      projects: projectRows[0]?.value ?? null,
    };
  });

export const saveClientServer = createServerFn({ method: "POST" })
  .inputValidator((input: { pin: string; client: ClientRecord }) => input)
  .handler(async ({ data }) => {
    const ok = await verifyServerPin(data.pin);
    if (!ok) throw new Error("Unauthorized");

    await supabaseFetch("vault_clients?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        id: data.client.id,
        name: data.client.name,
        brand: data.client.brand,
        email: data.client.email,
        phone: data.client.phone,
        project_type: data.client.projectType,
        budget: data.client.budget,
        status: data.client.status,
        notes: data.client.notes,
        created_at: data.client.createdAt,
      }),
    });

    return { ok: true };
  });

export const deleteClientServer = createServerFn({ method: "POST" })
  .inputValidator((input: { pin: string; id: string }) => input)
  .handler(async ({ data }) => {
    const ok = await verifyServerPin(data.pin);
    if (!ok) throw new Error("Unauthorized");

    await supabaseFetch(`vault_clients?id=eq.${encodeURIComponent(data.id)}`, {
      method: "DELETE",
    });

    return { ok: true };
  });

export const saveProjectsServer = createServerFn({ method: "POST" })
  .inputValidator((input: { pin: string; projects: Project[] }) => input)
  .handler(async ({ data }) => {
    const ok = await verifyServerPin(data.pin);
    if (!ok) throw new Error("Unauthorized");

    await supabaseFetch("vault_settings?on_conflict=key", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        key: "projects",
        value: data.projects,
        updated_at: new Date().toISOString(),
      }),
    });

    return { ok: true };
  });

export const resetProjectsServer = createServerFn({ method: "POST" })
  .inputValidator((input: { pin: string }) => input)
  .handler(async ({ data }) => {
    const ok = await verifyServerPin(data.pin);
    if (!ok) throw new Error("Unauthorized");

    await supabaseFetch("vault_settings?key=eq.projects", {
      method: "DELETE",
    });

    return { ok: true };
  });

export const changePinServer = createServerFn({ method: "POST" })
  .inputValidator((input: { currentPin: string; newPin: string }) => input)
  .handler(async ({ data }) => {
    const ok = await verifyServerPin(data.currentPin);
    if (!ok) return { ok: false, error: "Current PIN is incorrect." };

    const nextHash = await hashPinServer(data.newPin.trim());
    await supabaseFetch("vault_settings?on_conflict=key", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        key: "pin_hash",
        value: nextHash,
        updated_at: new Date().toISOString(),
      }),
    });

    return { ok: true };
  });
