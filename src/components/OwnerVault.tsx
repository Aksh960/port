import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  Edit3,
  Film,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Unlock,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  type ClientRecord,
  type ClientStatus,
  type Project,
  deleteMediaBlob,
  getMediaBlobUrl,
  saveMediaBlob,
} from "@/lib/vault-storage";
import {
  changePinServer,
  deleteClientServer,
  resetProjectsServer,
  saveClientServer,
  saveProjectsServer,
  unlockVault,
} from "@/lib/vault-server";

type OwnerVaultProps = {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  onSaveProjects: (next: Project[]) => void;
  onResetProjects: () => void;
  clients: ClientRecord[];
  onSaveClients: (next: ClientRecord[]) => void;
};

type VaultTab = "clients" | "projects" | "security";

const STATUS_OPTIONS: ClientStatus[] = ["Lead", "In Progress", "Delivered", "Paid"];

const STATUS_STYLES: Record<ClientStatus, string> = {
  Lead: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  "In Progress": "border-sky-500/40 bg-sky-500/10 text-sky-300",
  Delivered: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  Paid: "border-primary/40 bg-primary/15 text-primary",
};

export function OwnerVault({
  open,
  onClose,
  projects,
  onSaveProjects,
  onResetProjects,
  clients,
  onSaveClients,
}: OwnerVaultProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [sessionPin, setSessionPin] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [activeTab, setActiveTab] = useState<VaultTab>("clients");

  // Clients state
  const [clientQuery, setClientQuery] = useState("");
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientDraft, setClientDraft] = useState<Omit<ClientRecord, "id" | "createdAt">>({
    name: "",
    brand: "",
    email: "",
    phone: "",
    projectType: "Video Editing",
    budget: "",
    status: "Lead",
    notes: "",
  });

  // Projects state
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newVideoUrl, setNewVideoUrl] = useState("");

  // Security state
  const [currentPin, setCurrentPin] = useState("");
  const [nextPin, setNextPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinNotice, setPinNotice] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleUnlock = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const candidate = pinInput.trim();
    if (!candidate || unlocking) return;
    setUnlocking(true);
    setPinError("");
    try {
      const res = await unlockVault({ data: { pin: candidate } });
      if (res.ok) {
        setSessionPin(candidate);
        setUnlocked(true);
        setPinInput("");
        onSaveClients(res.clients);
        if (res.projects?.length) {
          onSaveProjects(res.projects);
        }
      } else {
        setPinError("Incorrect PIN. Try again.");
        setPinInput("");
      }
    } catch (err) {
      setPinError(err instanceof Error ? err.message : "Failed to connect to server.");
    } finally {
      setUnlocking(false);
    }
  };

  const handleKeypadDigit = (digit: string) => {
    setPinError("");
    if (pinInput.length < 8) {
      setPinInput((prev) => prev + digit);
    }
  };

  /* ─── Client Handlers ─── */

  const startNewClient = () => {
    setEditingClient(null);
    setClientDraft({
      name: "",
      brand: "",
      email: "",
      phone: "",
      projectType: "Video Editing",
      budget: "",
      status: "Lead",
      notes: "",
    });
    setShowClientForm(true);
  };

  const startEditClient = (client: ClientRecord) => {
    setEditingClient(client);
    setClientDraft({
      name: client.name,
      brand: client.brand,
      email: client.email,
      phone: client.phone,
      projectType: client.projectType,
      budget: client.budget,
      status: client.status,
      notes: client.notes,
    });
    setShowClientForm(true);
  };

  const saveClientForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientDraft.name.trim()) return;
    const record: ClientRecord = editingClient
      ? { ...editingClient, ...clientDraft }
      : {
          id: `cl_${Date.now()}`,
          createdAt: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          ...clientDraft,
        };

    if (editingClient) {
      onSaveClients(clients.map((c) => (c.id === editingClient.id ? record : c)));
    } else {
      onSaveClients([record, ...clients]);
    }
    setShowClientForm(false);
    setEditingClient(null);
    await saveClientServer({ data: { pin: sessionPin, client: record } }).catch(() => {});
  };

  const updateClientStatus = async (id: string, status: ClientStatus) => {
    const updated = clients.find((c) => c.id === id);
    onSaveClients(clients.map((c) => (c.id === id ? { ...c, status } : c)));
    if (updated) {
      await saveClientServer({ data: { pin: sessionPin, client: { ...updated, status } } }).catch(() => {});
    }
  };

  const deleteClient = async (id: string) => {
    onSaveClients(clients.filter((c) => c.id !== id));
    await deleteClientServer({ data: { pin: sessionPin, id } }).catch(() => {});
  };

  const filteredClients = clients.filter((c) => {
    const q = clientQuery.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.brand.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.projectType.toLowerCase().includes(q)
    );
  });

  /* ─── Project Handlers ─── */

  const startCreateProject = () => {
    const nextNum = String(projects.length + 1).padStart(2, "0");
    setIsCreatingProject(true);
    setEditingProject({
      id: nextNum,
      timecode: `00:0${projects.length + 1}:00`,
      title: "",
      subtitle: "",
      category: "VIDEO · REEL",
      meta: "VIDEO REEL · 9:16 · 2026",
      year: "2026",
      shortDesc: "",
      description: "",
      thumbnail: "",
      videoUrls: [],
      mediaKeys: [],
      tools: ["Premiere Pro", "Color Grade"],
      images: [],
      role: "Video Editor",
      color: "oklch(0.72 0.16 40)",
      featured: false,
      problem: "",
      whatIDid: "",
      result: "",
    });
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length || !editingProject) return;
    setUploadingMedia(true);
    try {
      const addedKeys: string[] = [];
      const addedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const key = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        await saveMediaBlob(key, file);
        const url = await getMediaBlobUrl(key);
        if (url) {
          addedKeys.push(key);
          addedUrls.push(url);
        }
      }
      setEditingProject({
        ...editingProject,
        mediaKeys: [...(editingProject.mediaKeys ?? []), ...addedKeys],
        videoUrls: [...addedUrls, ...(editingProject.videoUrls ?? [])],
      });
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  const handleAddVideoUrl = () => {
    if (!newVideoUrl.trim() || !editingProject) return;
    setEditingProject({
      ...editingProject,
      videoUrls: [newVideoUrl.trim(), ...(editingProject.videoUrls ?? [])],
    });
    setNewVideoUrl("");
  };

  const handleRemoveVideoAt = async (idx: number) => {
    if (!editingProject) return;
    const urlToRemove = editingProject.videoUrls?.[idx];
    const nextUrls = (editingProject.videoUrls ?? []).filter((_, i) => i !== idx);
    let nextKeys = editingProject.mediaKeys ?? [];
    if (urlToRemove?.startsWith("blob:") && nextKeys[idx]) {
      await deleteMediaBlob(nextKeys[idx]);
      nextKeys = nextKeys.filter((_, i) => i !== idx);
    }
    setEditingProject({
      ...editingProject,
      videoUrls: nextUrls,
      mediaKeys: nextKeys,
    });
  };

  const saveProjectForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim()) return;
    const next = isCreatingProject
      ? [editingProject, ...projects]
      : projects.map((p) => (p.id === editingProject.id ? editingProject : p));
    onSaveProjects(next);
    setEditingProject(null);
    setIsCreatingProject(false);
    await saveProjectsServer({ data: { pin: sessionPin, projects: next } }).catch(() => {});
  };

  const toggleFeatured = async (id: string) => {
    const next = projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p));
    onSaveProjects(next);
    await saveProjectsServer({ data: { pin: sessionPin, projects: next } }).catch(() => {});
  };

  const deleteProject = async (id: string) => {
    const next = projects.filter((p) => p.id !== id);
    onSaveProjects(next);
    await saveProjectsServer({ data: { pin: sessionPin, projects: next } }).catch(() => {});
  };

  /* ─── PIN Change Handler ─── */

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinNotice("");
    if (nextPin.length < 4) {
      setPinNotice("New PIN must be at least 4 digits.");
      return;
    }
    if (nextPin !== confirmPin) {
      setPinNotice("New PIN and confirmation do not match.");
      return;
    }
    try {
      const res = await changePinServer({ data: { currentPin, newPin: nextPin } });
      if (!res.ok) {
        setPinNotice(res.error || "Current PIN is incorrect.");
        return;
      }
      setSessionPin(nextPin);
      setCurrentPin("");
      setNextPin("");
      setConfirmPin("");
      setPinNotice("PIN updated successfully across all devices.");
    } catch (err) {
      setPinNotice(err instanceof Error ? err.message : "Failed to update PIN.");
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-border bg-card text-card-foreground shadow-2xl"
        initial={{ y: 20, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5 md:px-7">
          <div className="flex items-center gap-3">
            {unlocked ? (
              <Unlock className="size-4 text-primary" />
            ) : (
              <Lock className="size-4 text-primary" />
            )}
            <span className="font-mono text-xs uppercase tracking-widest text-foreground">
              OWNER VAULT {unlocked ? "// UNLOCKED" : "// LOCKED"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {unlocked && (
              <button
                type="button"
                onClick={() => setUnlocked(false)}
                className="border border-border bg-background px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                LOCK
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="border border-border bg-background px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              CLOSE [ESC]
            </button>
          </div>
        </div>

        {/* Body */}
        {!unlocked ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 md:p-12">
            <div className="w-full max-w-xs text-center">
              <div className="mx-auto mb-4 flex size-12 items-center justify-center border border-primary/40 bg-primary/10 text-primary">
                <KeyRound className="size-5" />
              </div>
              <h2 className="font-display text-2xl font-bold">Enter Owner PIN</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Private workspace for client data, media uploads & live site edits.
              </p>

              <form onSubmit={handleUnlock} className="mt-6">
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinError("");
                    setPinInput(e.target.value.replace(/\D/g, "").slice(0, 8));
                  }}
                  placeholder="••••"
                  className="w-full border border-border bg-background px-4 py-3 text-center font-mono text-xl tracking-[0.5em] text-foreground outline-none focus:border-primary"
                />

                {pinError && (
                  <p className="mt-2 font-mono text-xs text-destructive">{pinError}</p>
                )}

                {/* Keypad */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleKeypadDigit(d)}
                      className="border border-border bg-background py-2.5 font-mono text-sm font-semibold transition-colors hover:border-primary/60 hover:bg-primary/5"
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPinInput((p) => p.slice(0, -1))}
                    className="border border-border bg-background py-2.5 font-mono text-xs uppercase text-muted-foreground hover:text-foreground"
                  >
                    DEL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeypadDigit("0")}
                    className="border border-border bg-background py-2.5 font-mono text-sm font-semibold transition-colors hover:border-primary/60 hover:bg-primary/5"
                  >
                    0
                  </button>
                  <button
                    type="submit"
                    className="border border-primary bg-primary py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground hover:opacity-90"
                  >
                    OPEN
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 md:px-7">
              {[
                { id: "clients" as const, label: `CLIENTS DATA (${clients.length})`, icon: Users },
                { id: "projects" as const, label: `PROJECTS & MEDIA (${projects.length})`, icon: Film },
                { id: "security" as const, label: "PIN SECURITY", icon: KeyRound },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                    activeTab === tab.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <tab.icon className="size-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 md:p-7">
              {activeTab === "clients" && (
                <div className="space-y-6">
                  {/* Controls */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={clientQuery}
                        onChange={(e) => setClientQuery(e.target.value)}
                        placeholder="Search clients, brand, email..."
                        className="w-full border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={startNewClient}
                      className="inline-flex items-center gap-2 border border-primary bg-primary px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground hover:opacity-90"
                    >
                      <Plus className="size-3.5" />
                      ADD CLIENT
                    </button>
                  </div>

                  {/* Add/Edit Client Form */}
                  {showClientForm && (
                    <form
                      onSubmit={saveClientForm}
                      className="grid gap-4 border border-border bg-background p-5 md:grid-cols-2"
                    >
                      <div className="md:col-span-2 flex items-center justify-between">
                        <p className="font-mono text-xs uppercase tracking-widest text-primary">
                          {editingClient ? "EDIT CLIENT" : "NEW CLIENT RECORD"}
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowClientForm(false)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <input
                        required
                        placeholder="Client Name *"
                        value={clientDraft.name}
                        onChange={(e) => setClientDraft({ ...clientDraft, name: e.target.value })}
                        className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <input
                        placeholder="Brand / Company"
                        value={clientDraft.brand}
                        onChange={(e) => setClientDraft({ ...clientDraft, brand: e.target.value })}
                        className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <input
                        type="email"
                        placeholder="Email"
                        value={clientDraft.email}
                        onChange={(e) => setClientDraft({ ...clientDraft, email: e.target.value })}
                        className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <input
                        placeholder="Phone / WhatsApp"
                        value={clientDraft.phone}
                        onChange={(e) => setClientDraft({ ...clientDraft, phone: e.target.value })}
                        className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <input
                        placeholder="Project Type (e.g. Real Estate Reel)"
                        value={clientDraft.projectType}
                        onChange={(e) =>
                          setClientDraft({ ...clientDraft, projectType: e.target.value })
                        }
                        className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          placeholder="Budget (e.g. ₹15,000)"
                          value={clientDraft.budget}
                          onChange={(e) =>
                            setClientDraft({ ...clientDraft, budget: e.target.value })
                          }
                          className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                        />
                        <select
                          value={clientDraft.status}
                          onChange={(e) =>
                            setClientDraft({
                              ...clientDraft,
                              status: e.target.value as ClientStatus,
                            })
                          }
                          className="border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        placeholder="Project notes, brief, deliverables..."
                        rows={2}
                        value={clientDraft.notes}
                        onChange={(e) => setClientDraft({ ...clientDraft, notes: e.target.value })}
                        className="md:col-span-2 border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <div className="md:col-span-2 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowClientForm(false)}
                          className="border border-border px-4 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
                        >
                          CANCEL
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 border border-primary bg-primary px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground"
                        >
                          <Check className="size-3.5" />
                          SAVE CLIENT
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Client List */}
                  {filteredClients.length === 0 ? (
                    <div className="border border-dashed border-border p-10 text-center">
                      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                        No client records yet
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Add clients manually above, or inquiries submitted on your Contact form will appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredClients.map((client) => (
                        <div
                          key={client.id}
                          className="flex flex-col gap-3 border border-border bg-background p-4 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-display text-base font-bold">{client.name}</span>
                              {client.brand && (
                                <span className="font-mono text-xs text-muted-foreground">
                                  · {client.brand}
                                </span>
                              )}
                              <span className="font-mono text-[11px] text-muted-foreground">
                                ({client.createdAt})
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {client.projectType}
                              {client.budget ? ` · ${client.budget}` : ""}
                              {client.phone ? ` · ${client.phone}` : ""}
                              {client.email ? ` · ${client.email}` : ""}
                            </p>
                            {client.notes && (
                              <p className="text-xs text-foreground/80">{client.notes}</p>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={client.status}
                              onChange={(e) =>
                                updateClientStatus(client.id, e.target.value as ClientStatus)
                              }
                              className={`border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider outline-none ${STATUS_STYLES[client.status]}`}
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s} className="bg-card text-foreground">
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => startEditClient(client)}
                              className="border border-border p-1.5 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                              title="Edit client"
                            >
                              <Edit3 className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteClient(client.id)}
                              className="border border-border p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                              title="Delete client"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "projects" && (
                <div className="space-y-6">
                  {!editingProject ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                          Edit project details, upload new videos, or toggle which 2 appear in{" "}
                          <span className="text-foreground font-medium">Selected Showcase</span>.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              onResetProjects();
                              await resetProjectsServer({ data: { pin: sessionPin } }).catch(() => {});
                            }}
                            className="inline-flex items-center gap-1.5 border border-border px-3 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
                          >
                            <RotateCcw className="size-3.5" />
                            RESET DEFAULTS
                          </button>
                          <button
                            type="button"
                            onClick={startCreateProject}
                            className="inline-flex items-center gap-1.5 border border-primary bg-primary px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground"
                          >
                            <Plus className="size-3.5" />
                            NEW PROJECT + UPLOAD
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {projects.map((p) => (
                          <div
                            key={p.id}
                            className="flex flex-col gap-3 border border-border bg-background p-4 md:flex-row md:items-center md:justify-between"
                          >
                            <div>
                              <div className="flex items-center gap-3">
                                <span className="font-mono text-xs text-primary">{p.id}</span>
                                <span className="font-display text-base font-bold">{p.title}</span>
                                {p.featured && (
                                  <span className="border border-primary/40 bg-primary/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-primary">
                                    SELECTED
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                {p.meta} · {p.videoUrls?.length ?? 0} video(s)
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleFeatured(p.id)}
                                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider ${
                                  p.featured
                                    ? "border-primary bg-primary/15 text-primary"
                                    : "border-border text-muted-foreground hover:text-foreground"
                                }`}
                                title="Toggle Selected Showcase"
                              >
                                <Star className="size-3" />
                                {p.featured ? "FEATURED" : "FEATURE"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCreatingProject(false);
                                  setEditingProject({ ...p });
                                }}
                                className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground hover:border-primary hover:text-primary"
                              >
                                <Edit3 className="size-3" />
                                EDIT
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProject(p.id)}
                                className="border border-border p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                                title="Delete project"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <form onSubmit={saveProjectForm} className="space-y-5">
                      <div className="flex items-center justify-between border-b border-border pb-3">
                        <p className="font-mono text-xs uppercase tracking-widest text-primary">
                          {isCreatingProject ? "CREATE NEW PROJECT" : `EDITING // ${editingProject.title}`}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProject(null);
                            setIsCreatingProject(false);
                          }}
                          className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
                        >
                          ← BACK TO LIST
                        </button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                            Project Title *
                          </label>
                          <input
                            required
                            value={editingProject.title}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, title: e.target.value })
                            }
                            className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                              Timecode
                            </label>
                            <input
                              value={editingProject.timecode}
                              onChange={(e) =>
                                setEditingProject({ ...editingProject, timecode: e.target.value })
                              }
                              className="w-full border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                              Metadata
                            </label>
                            <input
                              value={editingProject.meta}
                              onChange={(e) =>
                                setEditingProject({ ...editingProject, meta: e.target.value })
                              }
                              className="w-full border border-border bg-background px-3 py-2 font-mono text-xs outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                            Card One-Line Summary
                          </label>
                          <input
                            value={editingProject.shortDesc}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, shortDesc: e.target.value })
                            }
                            className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                            Tags (comma separated)
                          </label>
                          <input
                            value={editingProject.tools.join(", ")}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                tools: e.target.value
                                  .split(",")
                                  .map((t) => t.trim())
                                  .filter(Boolean),
                              })
                            }
                            className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                      </div>

                      {/* Case Study 3 Columns */}
                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                            01 / Problem
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.problem}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, problem: e.target.value })
                            }
                            className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                            02 / What I Did
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.whatIDid}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, whatIDid: e.target.value })
                            }
                            className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                            03 / Result
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.result}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, result: e.target.value })
                            }
                            className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                      </div>

                      {/* Media Upload & Video List */}
                      <div className="border border-border bg-background p-4 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-mono text-xs uppercase tracking-widest text-foreground">
                            MEDIA UPLOAD & CLIPS ({editingProject.videoUrls?.length ?? 0})
                          </p>
                          <label className="inline-flex cursor-pointer items-center gap-2 border border-primary bg-primary/15 px-3.5 py-2 font-mono text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
                            <Upload className="size-3.5" />
                            {uploadingMedia ? "UPLOADING..." : "UPLOAD VIDEO FILE"}
                            <input
                              type="file"
                              accept="video/*"
                              multiple
                              onChange={handleVideoUpload}
                              className="hidden"
                            />
                          </label>
                        </div>

                        <div className="flex gap-2">
                          <input
                            placeholder="Or paste video path / URL (e.g. /ASSETS/Videos/...)"
                            value={newVideoUrl}
                            onChange={(e) => setNewVideoUrl(e.target.value)}
                            className="flex-1 border border-border bg-card px-3 py-2 text-xs outline-none focus:border-primary"
                          />
                          <button
                            type="button"
                            onClick={handleAddVideoUrl}
                            className="border border-border px-3 py-2 font-mono text-xs uppercase tracking-widest hover:border-primary hover:text-primary"
                          >
                            ADD URL
                          </button>
                        </div>

                        {(editingProject.videoUrls ?? []).length > 0 && (
                          <div className="space-y-2">
                            {(editingProject.videoUrls ?? []).map((url, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-3 border border-border bg-card px-3 py-2 text-xs"
                              >
                                <span className="truncate font-mono text-muted-foreground">
                                  {String(idx + 1).padStart(2, "0")} ·{" "}
                                  {url.startsWith("blob:") ? "Uploaded Video (Local Vault)" : url}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveVideoAt(idx)}
                                  className="text-muted-foreground hover:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProject(null);
                            setIsCreatingProject(false);
                          }}
                          className="border border-border px-4 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
                        >
                          CANCEL
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 border border-primary bg-primary px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground"
                        >
                          <Check className="size-3.5" />
                          SAVE CHANGES LIVE
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {activeTab === "security" && (
                <form onSubmit={handleChangePin} className="max-w-md space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Update your private lock PIN. Default initial PIN is{" "}
                    <code className="font-mono text-primary">2026</code>.
                  </p>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                      Current PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      required
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                      className="w-full border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                      New PIN (4–8 digits)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      required
                      value={nextPin}
                      onChange={(e) => setNextPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                      className="w-full border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-muted-foreground">
                      Confirm New PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      required
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                      className="w-full border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                    />
                  </div>
                  {pinNotice && (
                    <p className="font-mono text-xs text-primary">{pinNotice}</p>
                  )}
                  <button
                    type="submit"
                    className="border border-primary bg-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground"
                  >
                    UPDATE PIN
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
