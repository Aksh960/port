export type Project = {
  id: string;
  timecode: string;
  title: string;
  subtitle: string;
  category: string;
  meta: string;
  year: string;
  shortDesc: string;
  description: string;
  thumbnail: string;
  videoUrls?: string[];
  mediaKeys?: string[];
  tools: string[];
  images: string[];
  role: string;
  client?: string;
  color: string;
  featured?: boolean;
  problem: string;
  whatIDid: string;
  result: string;
};

export type ClientStatus = "Lead" | "In Progress" | "Delivered" | "Paid";

export type ClientRecord = {
  id: string;
  name: string;
  brand: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  status: ClientStatus;
  notes: string;
  createdAt: string;
};

const STORAGE_KEYS = {
  PIN_HASH: "akash_vault_pin_hash_v1",
  CLIENTS: "akash_vault_clients_v1",
  PROJECTS: "akash_vault_projects_v1",
};

const DEFAULT_PIN = "2026";
const IDB_NAME = "akash_vault_media_db";
const IDB_STORE = "videos";

export async function hashPin(pin: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(`akash-vault:${pin}`);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback for non-secure contexts
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    hash = (hash << 5) - hash + pin.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${hash}`;
}

export async function verifyPin(pin: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const savedHash = localStorage.getItem(STORAGE_KEYS.PIN_HASH);
  const candidate = await hashPin(pin);
  if (!savedHash) {
    const defaultHash = await hashPin(DEFAULT_PIN);
    return candidate === defaultHash;
  }
  return candidate === savedHash;
}

export async function updatePin(newPin: string): Promise<void> {
  if (typeof window === "undefined") return;
  const nextHash = await hashPin(newPin);
  localStorage.setItem(STORAGE_KEYS.PIN_HASH, nextHash);
}

export function loadClients(): ClientRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveClients(clients: ClientRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
}

export function loadStoredProjects(fallback: Project[]): Project[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredProjects(projects: Project[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
}

export function resetStoredProjects(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.PROJECTS);
}

/* ─── IndexedDB for uploaded video blobs ─── */

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaBlob(key: string, file: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(file, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMediaBlobUrl(key: string): Promise<string | null> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => {
      const blob = req.result as Blob | undefined;
      resolve(blob ? URL.createObjectURL(blob) : null);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteMediaBlob(key: string): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function hydrateProjectMedia(projects: Project[]): Promise<Project[]> {
  if (typeof window === "undefined") return projects;
  return Promise.all(
    projects.map(async (project) => {
      if (!project.mediaKeys?.length) return project;
      const resolvedUrls = await Promise.all(
        project.mediaKeys.map(async (key) => (await getMediaBlobUrl(key)) ?? "")
      );
      const validUploaded = resolvedUrls.filter(Boolean);
      const existingStatic = (project.videoUrls ?? []).filter((u) => !u.startsWith("blob:"));
      return {
        ...project,
        videoUrls: [...validUploaded, ...existingStatic],
      };
    })
  );
}
