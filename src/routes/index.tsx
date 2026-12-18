import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useScroll, useTransform, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Lock, Menu, Play, X, Mail, Instagram, Linkedin, Sparkles, Phone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SmokeBackground } from "@/components/SmokeBackground";
import { OwnerVault } from "@/components/OwnerVault";
import {
  type ClientRecord,
  type Project,
  hydrateProjectMedia,
  loadClients,
  loadStoredProjects,
  resetStoredProjects,
  saveClients,
  saveStoredProjects,
} from "@/lib/vault-storage";
import { getPublicProjects, submitClientBrief } from "@/lib/vault-server";



export const Route = createFileRoute("/")(  {
  head: () => ({ meta: [
    { title: "Akash Rajaram — Video Editor & Visual Designer | Pune" },
    { name: "description", content: "Premium video editing, product photography, brand design and creative direction by Akash Rajaram based in Pune, India." },
    { property: "og:title", content: "Akash Rajaram — Creative Portfolio" },
    { property: "og:description", content: "Video, design, photography and creative experiments." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

/* ─── Data ─── */

const defaultProjects: Project[] = [
  {
    id: "01",
    timecode: "00:00:45",
    title: "Real Estate Reels",
    subtitle: "Jeswani & Keshav Leela",
    category: "VIDEO · REAL ESTATE",
    meta: "REAL ESTATE REEL · 9:16 · 2026",
    year: "2026",
    shortDesc: "Property walkthrough & architectural showcase reels.",
    description: "Architectural walkthroughs and talking-head real estate reels crafted for Jeswani Real Estate and Keshav Leela.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Real Estate/JESWANI.mp4",
      "/ASSETS/Videos/Real Estate/KESHAV LEELA.mp4"
    ],
    tools: ["Real Estate Reel", "Color Grade", "Sound Design"],
    images: [],
    role: "Video Editor",
    color: "oklch(0.72 0.16 40)",
    featured: true,
    problem: "Property listings needed engaging human-led hooks and clean spatial pacing to hold buyer attention.",
    whatIDid: "Edited crisp walkthrough cuts, balanced natural/interior lighting in color grade, and layered subtle room ambience.",
    result: "High-clarity property reels built to drive inquiries and showcase spaces at their best.",
  },
  {
    id: "02",
    timecode: "00:01:40",
    title: "Leena & Gaurav",
    subtitle: "Pre-Wedding Film",
    category: "VIDEO · PRE-WEDDING",
    meta: "PRE-WEDDING FILM · 16:9 · 2026",
    year: "2026",
    shortDesc: "Cinematic pre-wedding highlight & romantic edit.",
    description: "An intimate, cinematic pre-wedding film capturing candid moments, warm tones, and emotional storytelling for Leena & Gaurav.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/pre-wedd/LEENA AND GAURAV.mp4"
    ],
    tools: ["Wedding Film", "Color Grade", "Story Edit"],
    images: [],
    role: "Video Editor",
    color: "oklch(0.75 0.15 20)",
    problem: "Raw couple footage needed an emotional arc, warm filmic tones, and unhurried romantic pacing.",
    whatIDid: "Selected candid highlights, graded with warm skin-tone curves, and synced cuts to an expressive soundtrack.",
    result: "A timeless keepsake film balancing intimacy with cinematic polish.",
  },
  {
    id: "03",
    timecode: "00:02:35",
    title: "Car & Bike Edits",
    subtitle: "Automotive Montages",
    category: "VIDEO · AUTOMOTIVE",
    meta: "AUTOMOTIVE REEL · 9:16 · 2026",
    year: "2026",
    shortDesc: "High-energy automotive reels & speed-ramp cuts.",
    description: "High-energy automotive edits featuring dynamic cuts, speed ramps, and engaging sound design.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Car x bike edits/TRIUMPH.mp4",
      "/ASSETS/Videos/Car x bike edits/HYCROSS.mp4",
      "/ASSETS/Videos/Car x bike edits/caredit.mp4",
      "/ASSETS/Videos/Car x bike edits/big dawgs x karan ahuja 2.mp4",
      "/ASSETS/Videos/Car x bike edits/cardelivery.mp4",
      "/ASSETS/Videos/Car x bike edits/cardelivery2.mp4",
      "/ASSETS/Videos/Car x bike edits/devang_s aprilia.mp4",
      "/ASSETS/Videos/Car x bike edits/rs 457.mp4"
    ],
    tools: ["Automotive Reel", "Speed Ramps", "Sound Design"],
    images: [],
    role: "Video Editor",
    color: "oklch(0.72 0.16 40)",
    featured: true,
    problem: "Raw delivery and rolling footage needed adrenaline, pacing, and beat-synced impact.",
    whatIDid: "Cut tight rhythmic sequences with custom speed ramps, SFX risers, and moody color grades.",
    result: "High-retention reels built for automotive enthusiasts and dealership launches.",
  },
  {
    id: "04",
    timecode: "00:03:20",
    title: "Commercial Edits",
    subtitle: "Brand & Promo Films",
    category: "VIDEO · BRAND CONTENT",
    meta: "BRAND REEL · 9:16 · 2026",
    year: "2026",
    shortDesc: "Hospitality, fitness & retail promo reels.",
    description: "A collection of cinematic brand films capturing the essence of various brands and businesses.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/EDITS/BAYWATCH RESSORT.mp4",
      "/ASSETS/Videos/EDITS/appa filter coffee.mp4",
      "/ASSETS/Videos/EDITS/360 Kitchen and Food.mp4",
      "/ASSETS/Videos/EDITS/360 Revolving Restaurant.mp4",
      "/ASSETS/Videos/EDITS/afgani momos updated.mp4",
      "/ASSETS/Videos/EDITS/Circadian Triumph_.mp4",
      "/ASSETS/Videos/EDITS/HOUZ - ON THE TOP (lLAUNCH 1).mp4",
      "/ASSETS/Videos/EDITS/Houz Affairs Kalyani Nagar_reel.mp4",
      "/ASSETS/Videos/EDITS/living legends promo reel.mp4",
      "/ASSETS/Videos/EDITS/Shredded Fitness (Gym Reel 1).mp4",
      "/ASSETS/Videos/EDITS/Utsav Clothing.mp4"
    ],
    tools: ["Brand Film", "Color Grade", "Sound Design"],
    images: [],
    role: "Video Editor",
    color: "oklch(0.72 0.16 40)",
    problem: "Local hospitality and lifestyle brands needed scroll-stopping vertical stories.",
    whatIDid: "Structured 3-second hooks, tactile Foley sound design, and crisp color grading.",
    result: "Delivered campaign-ready reels tailored for Instagram & Meta conversion.",
  },
  {
    id: "05",
    timecode: "00:04:15",
    title: "Motion Design",
    subtitle: "Visual Experiments",
    category: "MOTION · GRAPHICS",
    meta: "MOTION GRAPHICS · 16:9 · 2026",
    year: "2026",
    shortDesc: "After Effects motion systems & visual loops.",
    description: "Motion graphics and visual design experiments exploring movement and form.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Motion design/motiondesign.mp4",
      "/ASSETS/Videos/Motion design/MotionG.mp4"
    ],
    tools: ["Motion Graphics", "After Effects", "Compositing"],
    images: [],
    role: "Motion Designer",
    color: "oklch(0.60 0.20 30)",
    problem: "Static brand assets needed fluid kinetic behavior for title sequences and promos.",
    whatIDid: "Animated custom keyframes, easing curves, and layered compositing in After Effects.",
    result: "Smooth, broadcast-ready motion graphics adaptable across aspect ratios.",
  },
  {
    id: "06",
    timecode: "00:05:10",
    title: "Kinetic Typography",
    subtitle: "Motion Experiment",
    category: "MOTION · TYPOGRAPHY",
    meta: "KINETIC TYPE · 16:9 · 2026",
    year: "2026",
    shortDesc: "Rhythmic type animation & audio-synced motion.",
    description: "An experimental kinetic typography piece exploring rhythm, interruption and the energy of words in motion.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Typography/typography.mp4"
    ],
    tools: ["Kinetic Type", "After Effects", "Audio Sync"],
    images: [],
    role: "Motion Designer",
    color: "oklch(0.60 0.20 30)",
    problem: "Conveying spoken cadence and emotional emphasis purely through moving letterforms.",
    whatIDid: "Choreographed scale, tracking, and hard-cut transitions locked to audio transients.",
    result: "A punchy typographic study demonstrating precision timing and visual rhythm.",
  }
];

const services = [
  { icon: "🎬", title: "Video Editing", desc: "Cinematic cuts, reels & brand films" },
  { icon: "📸", title: "Photography", desc: "Product, lifestyle & editorial shoots" },
  { icon: "🎨", title: "Brand Design", desc: "Logos, identity systems & guidelines" },
  { icon: "📱", title: "Social Media", desc: "Content creation & campaign design" },
];

/* ─── Animated Components ─── */

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function TextReveal({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`inline-block overflow-hidden ${className}`}>
      <motion.span
        className="inline-block"
        initial={{ y: "110%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        {text}
      </motion.span>
    </span>
  );
}

function MagneticButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: springX, y: springY }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((e.clientX - rect.left - rect.width / 2) * 0.3);
        y.set((e.clientY - rect.top - rect.height / 2) * 0.3);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let start = 0;
          const duration = 2200;
          const step = (ts: number) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Editorial Project Card ─── */

function ProjectCard({ project, onClick, isModalOpen = false }: { project: Project; onClick: () => void; isModalOpen?: boolean }) {
  const isVideo = Boolean(project.videoUrls?.length);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !isVideo) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "150px 0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVideo]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !isVideo) return;

    if (inView && !isModalOpen) {
      el.muted = true;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [inView, isModalOpen, isVideo]);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full border-t border-border pt-4 text-left transition-colors hover:border-foreground/40"
    >
      {/* Top header row: timecode + title | metadata */}
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs tracking-wider text-muted-foreground">
            {project.timecode}
          </span>
          <h3 className="font-display text-lg font-bold tracking-tight text-foreground md:text-xl">
            {project.title}
          </h3>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {project.meta}
        </span>
      </div>

      {/* Media frame */}
      <div className="relative aspect-video w-full overflow-hidden border border-border bg-black">
        {isVideo ? (
          <video
            ref={videoRef}
            src={inView ? encodeURI(project.videoUrls?.[0] ?? "") : undefined}
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-[1.02] group-hover:grayscale-0"
          />
        ) : (
          <img
            src={project.thumbnail}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-[1.02] group-hover:grayscale-0"
          />
        )}

        {/* Top-left case study badge */}
        <div className="pointer-events-none absolute left-3 top-3 border border-white/15 bg-black/85 px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest text-white backdrop-blur-sm">
          {project.id} / CASE STUDY
        </div>
      </div>

      {/* Bottom footer row: short description | VIEW RESULT -> */}
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="truncate text-sm text-muted-foreground">
          {project.shortDesc}
        </p>
        <span className="shrink-0 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors group-hover:text-primary">
          VIEW RESULT →
        </span>
      </div>
    </button>
  );
}

/* ─── Project Viewer Modal ─── */

function ProjectViewer({ project, onClose }: { project: Project; onClose: () => void }) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const mediaList = project.videoUrls?.length ? project.videoUrls : project.images;
  const isVideo = Boolean(project.videoUrls?.length);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [project.id]);

  useEffect(() => {
    document.querySelectorAll("video").forEach((v) => {
      if (v !== modalVideoRef.current) v.pause();
    });
  }, [project.id, activeMediaIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-border bg-card text-card-foreground shadow-2xl"
        initial={{ y: 24, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5 md:px-7">
          <span className="font-mono text-xs tracking-widest text-muted-foreground">
            TC {project.timecode}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="border border-border bg-background px-3 py-1 font-mono text-xs uppercase tracking-widest text-foreground transition-colors hover:border-primary hover:text-primary"
            aria-label="Close project"
          >
            CLOSE [ESC]
          </button>
        </div>

        <div className="p-5 md:p-7">
          {/* Main media frame */}
          <div className="relative aspect-video w-full overflow-hidden border border-border bg-black">
            {isVideo ? (
              <video
                ref={modalVideoRef}
                key={mediaList[activeMediaIndex]}
                src={encodeURI(mediaList[activeMediaIndex] ?? "")}
                controls
                autoPlay
                playsInline
                preload="auto"
                className="h-full w-full object-contain bg-black"
              />
            ) : (
              <img
                key={mediaList[activeMediaIndex]}
                src={mediaList[activeMediaIndex]}
                alt={`${project.title} — ${activeMediaIndex + 1}`}
                className="h-full w-full object-contain bg-black"
              />
            )}
          </div>

          {/* Optional clip / frame switcher when project has multiple assets */}
          {mediaList.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {isVideo ? "CLIPS:" : "FRAMES:"}
              </span>
              {mediaList.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveMediaIndex(idx)}
                  className={`border px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest transition-colors ${
                    idx === activeMediaIndex
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
          )}

          {/* Title, meta & tool tags */}
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                {project.title}
              </h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {project.meta}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {project.tools.map((tool) => (
                <span
                  key={tool}
                  className="border border-border bg-background px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {/* 3-column case study breakdown */}
          <div className="mt-6 grid gap-6 border-t border-border pt-6 md:grid-cols-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                01 / PROBLEM
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                {project.problem}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                02 / WHAT I DID
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                {project.whatIDid}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                03 / RESULT
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                {project.result}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Main Page ─── */


function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>(defaultProjects);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: "",
    brand: "",
    contact: "",
    projectType: "Video Editing",
    notes: "",
  });
  const [heroIndex, setHeroIndex] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const headerBg = useTransform(scrollYProgress, [0, 0.05], [0, 1]);

  useEffect(() => {
    const stored = loadStoredProjects(defaultProjects);
    setProjects(stored);
    hydrateProjectMedia(stored).then(setProjects).catch(() => {});
    setClients(loadClients());

    getPublicProjects()
      .then((res) => {
        if (res.projects?.length) {
          setProjects(res.projects);
          saveStoredProjects(res.projects);
          hydrateProjectMedia(res.projects).then(setProjects).catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Lock body scroll on modal open
  useEffect(() => {
    document.body.style.overflow = activeProject || vaultOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [activeProject, vaultOpen]);

  const handleSaveProjects = (next: Project[]) => {
    setProjects(next);
    saveStoredProjects(next);
  };

  const handleResetProjects = () => {
    resetStoredProjects();
    setProjects(defaultProjects);
  };

  const handleSaveClients = (next: ClientRecord[]) => {
    setClients(next);
    saveClients(next);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryForm.name.trim()) return;
    const isEmail = inquiryForm.contact.includes("@");
    const email = isEmail ? inquiryForm.contact.trim() : "";
    const phone = !isEmail ? inquiryForm.contact.trim() : "";

    let createdId = `cl_${Date.now()}`;
    let createdAt = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    try {
      const res = await submitClientBrief({
        data: {
          name: inquiryForm.name.trim(),
          brand: inquiryForm.brand.trim(),
          email,
          phone,
          projectType: inquiryForm.projectType,
          notes: inquiryForm.notes.trim(),
        },
      });
      if (res.id) createdId = res.id;
      if (res.createdAt) createdAt = res.createdAt;
    } catch {
      // Fallback to local state if server env is not yet configured
    }

    const newClient: ClientRecord = {
      id: createdId,
      name: inquiryForm.name.trim(),
      brand: inquiryForm.brand.trim(),
      email,
      phone,
      projectType: inquiryForm.projectType,
      budget: "",
      status: "Lead",
      notes: inquiryForm.notes.trim(),
      createdAt,
    };
    handleSaveClients([newClient, ...clients]);
    setInquiryForm({ name: "", brand: "", contact: "", projectType: "Video Editing", notes: "" });
    setInquirySubmitted(true);
    setTimeout(() => setInquirySubmitted(false), 4000);
  };

  const nav = [
    { label: "Selected Work", href: "#work" },
    { label: "Videos", href: "#all-projects" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];

  const selectedProjects = projects.filter((p) => p.featured).slice(0, 2);
  const videoProjects = projects.filter((p) => Boolean(p.videoUrls?.length));
  const heroProjects = projects.filter((p) => {
    const firstClip = p.videoUrls?.[0] ?? "";
    const isAi = p.category.toUpperCase().includes("AI") || firstClip.toUpperCase().includes("AI VIDEOS");
    const isHycross = firstClip.toUpperCase().includes("HYCROSS");
    return Boolean(firstClip) && !isAi && !isHycross;
  });
  const activeHeroProject = heroProjects[heroIndex % Math.max(heroProjects.length, 1)] ?? projects[0];



  return (
    <div className="min-h-screen text-foreground relative">
      <SmokeBackground />
      {/* ━━━ HEADER ━━━ */}
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        style={{ backgroundColor: useTransform(headerBg, (v) => `oklch(0.08 0.005 260 / ${v * 85}%)`) }}
      >
        <div className="mx-auto flex h-18 max-w-[1600px] items-center justify-between px-6 md:px-12">
          {/* logo */}
          <a href="#top" className="group flex items-center gap-3">
            <div className="relative flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-display font-extrabold text-sm transition-transform group-hover:scale-110">
              A
              <div className="absolute inset-0 rounded-lg" style={{ animation: "pulse-glow 3s infinite" }} />
            </div>
            <span className="font-display text-base font-bold hidden sm:block">AKASH RAJARAM</span>
          </a>

          {/* desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="relative px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground group"
              >
                {item.label}
                <span className="absolute inset-x-4 -bottom-px h-px bg-primary scale-x-0 transition-transform origin-left group-hover:scale-x-100" />
              </a>
            ))}
            <a
              href="#contact"
              className="ml-4 flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-all hover:shadow-[0_0_30px_oklch(0.78_0.18_65_/_25%)] hover:scale-105 active:scale-95"
            >
              Let's Talk
              <ArrowUpRight className="size-3.5" />
            </a>
          </nav>

          {/* mobile toggle */}
          <button
            className="flex size-10 items-center justify-center rounded-lg border border-border md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="glass mx-4 mb-4 overflow-hidden rounded-2xl md:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="p-6 space-y-1">
                {nav.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-4 py-3 text-lg font-semibold transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <main id="top">
        {/* ━━━ HERO ━━━ */}
        <section ref={heroRef} className="relative flex min-h-screen flex-col justify-center px-6 pt-24 md:px-12">
          <div className="relative mx-auto w-full max-w-[1600px]">
            {/* availability badge */}
            <motion.div
              className="mb-10 inline-flex items-center gap-3 rounded-full border border-border bg-surface/50 px-5 py-2.5 backdrop-blur-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-green-400" />
              </span>
              <span className="text-sm font-medium text-muted-foreground">Available for creative work</span>
            </motion.div>

            {/* headline */}
            <div className="font-display">
              <h1 className="text-[clamp(3rem,9vw,8.5rem)] font-extrabold leading-[0.88] tracking-tight">
                <TextReveal text="I craft visuals" />
                <br />
                <TextReveal text="that make" />
                <br />
                <span className="inline-block overflow-hidden">
                  <motion.span
                    className="inline-block text-gradient"
                    initial={{ y: "110%" }}
                    whileInView={{ y: "0%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  >
                    brands shine.
                  </motion.span>
                </span>
              </h1>
            </div>

            {/* subtitle */}
            <motion.p
              className="mt-8 max-w-xl text-lg text-muted-foreground leading-relaxed md:text-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
            >
              Cinematic video editor based in Pune, with a sharp eye for photography and brand design — turning ideas into motion that people remember.
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              className="mt-10 flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.7 }}
            >
              <MagneticButton>
                <a
                  href="#work"
                  className="group inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground transition-all hover:shadow-[0_0_40px_oklch(0.78_0.18_65_/_30%)] hover:scale-[1.02] active:scale-95"
                >
                  View my work
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </MagneticButton>
              <MagneticButton>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-3 rounded-full border border-border px-8 py-4 font-semibold transition-all hover:border-primary/50 hover:bg-primary/5"
                >
                  Get in touch
                </a>
              </MagneticButton>
            </motion.div>
          </div>

          {/* hero image — floating on right */}
          <motion.div
            className="absolute right-[3%] top-[22%] hidden w-[30vw] max-w-[420px] md:block"
            initial={{ opacity: 0, scale: 0.9, rotate: 3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.4, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/30 bg-black" style={{ animation: "float 6s ease-in-out infinite" }}>
              <AnimatePresence mode="wait">
                <motion.video
                  key={activeHeroProject?.id}
                  src={encodeURI(activeHeroProject?.videoUrls?.[0] ?? "")}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="w-full object-cover aspect-[3/4]"
                />
              </AnimatePresence>
              <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10 pointer-events-none" />
            </div>
            {/* accent card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={heroIndex}
                className="absolute -bottom-6 -left-8 glass rounded-2xl px-5 py-4 min-w-[200px]"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.5 }}
              >
                <p className="archive-label text-primary">Recent Projects</p>
                <p className="mt-1 text-sm font-semibold truncate">{activeHeroProject?.title}</p>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* scroll indicator */}
          <motion.div
            className="absolute bottom-10 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.5 }}
          >
            <motion.div
              className="flex flex-col items-center gap-2 text-muted-foreground"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="archive-label">Scroll</span>
              <div className="h-8 w-px bg-gradient-to-b from-muted-foreground/50 to-transparent" />
            </motion.div>
          </motion.div>
        </section>

        {/* ━━━ MARQUEE STRIP ━━━ */}
        <div className="overflow-hidden border-y border-white/10 bg-black/10 backdrop-blur-md py-4">
          <div className="flex whitespace-nowrap" style={{ animation: "marquee 25s linear infinite" }}>
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex shrink-0 items-center gap-8 px-4">
                {["VIDEO EDITING", "PRODUCT PHOTOGRAPHY", "BRAND DESIGN", "SOCIAL MEDIA", "MOTION GRAPHICS", "CREATIVE DIRECTION"].map((t) => (
                  <span key={t} className="flex items-center gap-3">
                    <span className="font-display text-sm font-bold tracking-wide text-muted-foreground">{t}</span>
                    <Sparkles className="size-3 text-primary/40" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ━━━ SECTION 1: SELECTED WORK SHOWCASE (1-2 PROJECTS) ━━━ */}
        <section id="work" className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <Reveal>
              <div className="mb-16 grid gap-6 md:grid-cols-2 md:items-end">
                <div>
                  <p className="archive-label text-primary mb-4">01 / Selected Work</p>
                  <h2 className="font-display text-5xl font-extrabold leading-[0.95] md:text-7xl">
                    Selected<br />
                    <span className="text-gradient">showcase.</span>
                  </h2>
                </div>
                <div className="md:ml-auto md:text-right">
                  <p className="text-lg text-muted-foreground max-w-md md:ml-auto">
                    Two flagship case studies across video direction and visual identity.
                  </p>
                  <a
                    href="#all-projects"
                    className="mt-4 inline-block font-mono text-xs uppercase tracking-widest text-primary hover:underline"
                  >
                    BROWSE ALL PROJECTS ↓
                  </a>
                </div>
              </div>
            </Reveal>

            {/* 2 featured projects */}
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {selectedProjects.map((project, i) => (
                <Reveal key={project.id} delay={i * 0.08}>
                  <ProjectCard project={project} isModalOpen={Boolean(activeProject)} onClick={() => setActiveProject(project)} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ━━━ SECTION 2: ALL VIDEOS ━━━ */}
        <section id="all-projects" className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <Reveal>
              <div className="mb-16 grid gap-6 md:grid-cols-2 md:items-end">
                <div>
                  <p className="archive-label text-primary mb-4">02 / All Videos</p>
                  <h2 className="font-display text-5xl font-extrabold leading-[0.95] md:text-7xl">
                    Video &<br />
                    <span className="text-gradient">motion.</span>
                  </h2>
                </div>
                <p className="text-lg text-muted-foreground max-w-md md:ml-auto md:text-right">
                  Automotive reels, commercial brand films, motion graphics, and kinetic typography.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {videoProjects.map((project, i) => (
                <Reveal key={project.id} delay={i * 0.06}>
                  <ProjectCard project={project} isModalOpen={Boolean(activeProject)} onClick={() => setActiveProject(project)} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>



        {/* ━━━ SERVICES ━━━ */}
        <section id="services" className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <Reveal>
              <p className="archive-label text-primary mb-4">What I Do</p>
              <h2 className="font-display text-5xl font-extrabold mb-16 md:text-7xl">Services.</h2>
            </Reveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, i) => (
                <Reveal key={service.title} delay={i * 0.08}>
                  <motion.div
                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md p-8 transition-all duration-500 hover:border-primary/50 hover:bg-black/60 hover:shadow-[0_0_60px_oklch(0.78_0.18_65_/_15%)]"
                    whileHover={{ y: -4 }}
                  >
                    <span className="text-4xl block mb-6">{service.icon}</span>
                    <h3 className="font-display text-xl font-bold mb-2">{service.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{service.desc}</p>
                    <div className="absolute -bottom-px -right-px size-20 rounded-tl-3xl bg-gradient-to-tl from-primary/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>



        {/* ━━━ ABOUT ━━━ */}
        <section id="about" className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <div className="grid gap-16 md:grid-cols-12">
              {/* left */}
              <div className="md:col-span-7">
                <Reveal>
                  <p className="archive-label text-primary mb-4">About</p>
                  <h2 className="font-display text-5xl font-extrabold leading-[0.95] mb-10 md:text-7xl">
                    The person behind<br />
                    <span className="text-gradient">the pixels.</span>
                  </h2>
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="text-xl text-muted-foreground leading-relaxed mb-8 max-w-2xl">
                    I'm Akash Rajaram, a creative professional from Pune, India. I help brands look their best —
                    through video, photography, design and social media content that people actually stop scrolling for.
                  </p>
                </Reveal>
                <Reveal delay={0.2}>
                  <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
                    From jewellery product shoots to brand identity systems, from café videos to podcast branding —
                    I bring a sharp visual eye and an obsession with quality to everything I touch.
                  </p>
                </Reveal>
                <Reveal delay={0.3}>
                  <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mt-8">
                    I am developing skills on Premiere Pro and After Effects. I master CapCut and I do Premiere Pro & After Effects level edits on CapCut.
                  </p>
                </Reveal>
              </div>

              {/* right — tools */}
              <div className="md:col-span-4 md:col-start-9">
                {[
                  { label: "VIDEO", tools: "CapCut · Premiere Pro · After Effects" },
                  { label: "DESIGN", tools: "Figma · Illustrator · Photoshop" },
                  { label: "PHOTO", tools: "Product · Lifestyle · Editorial" },
                  { label: "MARKETING", tools: "Meta Ads · Creative Strategy" },
                ].map((group, i) => (
                  <Reveal key={group.label} delay={i * 0.08}>
                    <div className="border-b border-border py-6 group">
                      <p className="archive-label text-primary mb-2">{group.label}</p>
                      <p className="text-base text-foreground/80 transition-colors group-hover:text-foreground">{group.tools}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ━━━ PROCESS ━━━ */}
        <section className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <Reveal>
              <p className="archive-label text-primary mb-4">Process</p>
              <h2 className="font-display text-5xl font-extrabold mb-16 md:text-7xl">How I work.</h2>
            </Reveal>

            <div>
              {[
                { title: "Understand the Brand", desc: "Deep diving into your brand's core values, audience, and visual identity." },
                { title: "Concept & Moodboard", desc: "Crafting visual directions and cinematic concepts before the cameras roll." },
                { title: "Shoot / Design", desc: "Executing the vision with high-end production, lighting, and precision." },
                { title: "Edit & Refine", desc: "Meticulous color grading, sound design, and pacing to create maximum impact." },
                { title: "Deliver & Launch", desc: "Finalizing assets in all formats, ready to grab attention across platforms." }
              ].map((step, i) => (
                <Reveal key={step.title} delay={i * 0.06}>
                  <motion.div
                    className="relative cursor-default border-t border-white/10 py-8 md:py-10"
                    style={{ perspective: 1000 }}
                    whileHover="hover"
                    initial="initial"
                  >
                    {/* Front (Title) */}
                    <motion.div
                      className="flex items-center gap-6"
                      variants={{ 
                        initial: { y: 0, opacity: 1, rotateX: 0, scale: 1 }, 
                        hover: { y: -60, opacity: 0, rotateX: 60, scale: 0.95 } 
                      }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="font-display text-4xl font-extrabold text-muted-foreground/30 md:text-5xl tabular-nums">
                        0{i + 1}
                      </span>
                      <h3 className="font-display text-2xl font-bold transition-colors md:text-4xl">
                        {step.title}
                      </h3>
                    </motion.div>

                    {/* Back (Description) */}
                    <motion.div
                      className="absolute inset-0 flex items-center gap-6"
                      variants={{ 
                        initial: { y: 60, opacity: 0, rotateX: -60, scale: 0.95 }, 
                        hover: { y: 0, opacity: 1, rotateX: 0, scale: 1 } 
                      }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="font-display text-4xl font-extrabold text-primary md:text-5xl tabular-nums drop-shadow-[0_0_15px_oklch(0.78_0.18_65_/_0.5)]">
                        0{i + 1}
                      </span>
                      <p className="text-xl text-white md:text-2xl font-medium tracking-tight">
                        {step.desc}
                      </p>
                    </motion.div>
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ━━━ CONTACT CTA ━━━ */}
        <section id="contact" className="relative overflow-hidden px-6 py-28 md:px-12 md:py-40">
          {/* background glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[800px] rounded-full opacity-[0.08]" style={{ background: "radial-gradient(circle, oklch(0.78 0.18 65), transparent 70%)" }} />
          </div>

          {/* Portrait Image with Creative Blending */}
          <motion.div
            className="absolute bottom-0 right-[2%] hidden lg:block w-[320px] xl:w-[450px] pointer-events-none z-0"
            initial={{ opacity: 0, y: 150, filter: "brightness(0.8) contrast(1.2) sepia(0.3) hue-rotate(-10deg)" }}
            whileInView={{ opacity: 1, y: 0, filter: "brightness(0.9) contrast(1.1) sepia(0.2) hue-rotate(-5deg)" }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Cinematic warm glow behind the image */}
            <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-[80px] -z-10 mix-blend-screen" />
            
            <img 
              src="/ASSETS/akash-portrait.png" 
              alt="Akash Rajaram" 
              className="relative w-full h-auto object-contain drop-shadow-[0_0_20px_rgba(0,0,0,0.9)]"
              style={{
                // Fade out the bottom of the image so it blends smoothly into the dark section
                WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)"
              }}
            />
          </motion.div>

          <div className="relative mx-auto max-w-[1600px] text-center z-10">
            <Reveal>
              <p className="archive-label text-primary mb-6">Let's Create</p>
              <h2 className="font-display text-6xl font-extrabold leading-[0.9] md:text-9xl">
                Got something<br />
                <span className="text-gradient">worth making?</span>
              </h2>
            </Reveal>

            <Reveal delay={0.15}>
              <p className="mx-auto mt-8 max-w-lg text-lg text-muted-foreground">
                I'm always open to new projects, collaborations and creative challenges.
                Let's bring your vision to life.
              </p>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <MagneticButton>
                  <a
                    href="mailto:akashcreates@gmail.com?subject=Project%20Inquiry:%20Let's%20create%20something!"
                    className="group inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 text-lg font-bold text-primary-foreground transition-all hover:shadow-[0_0_60px_oklch(0.78_0.18_65_/_30%)] hover:scale-[1.02] active:scale-95"
                  >
                    <Mail className="size-5" />
                    akashcreates@gmail.com
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </MagneticButton>
                
                <MagneticButton>
                  <a
                    href="tel:9022912618"
                    className="group inline-flex items-center gap-3 rounded-full border border-border bg-black/40 backdrop-blur-md px-8 py-4 text-lg font-bold text-white transition-all hover:border-primary/50 hover:bg-black/60 hover:scale-[1.02] active:scale-95"
                  >
                    <Phone className="size-5" />
                    9022912618
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </MagneticButton>
              </div>
            </Reveal>

            {/* Quick Project Brief Form -> Saves to Owner Vault */}
            <Reveal delay={0.3}>
              <form
                onSubmit={handleInquirySubmit}
                className="mx-auto mt-14 max-w-2xl border border-border bg-black/50 p-6 text-left backdrop-blur-md md:p-8"
              >
                <div className="mb-5 flex items-center justify-between">
                  <p className="font-mono text-xs uppercase tracking-widest text-primary">
                    QUICK PROJECT BRIEF
                  </p>
                  {inquirySubmitted && (
                    <span className="font-mono text-xs text-emerald-400">
                      BRIEF RECEIVED ✓
                    </span>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Your Name *"
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                    className="border border-border bg-background/80 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                  />
                  <input
                    placeholder="Brand / Company"
                    value={inquiryForm.brand}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, brand: e.target.value })}
                    className="border border-border bg-background/80 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                  />
                  <input
                    required
                    placeholder="Phone or Email *"
                    value={inquiryForm.contact}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, contact: e.target.value })}
                    className="border border-border bg-background/80 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                  />
                  <select
                    value={inquiryForm.projectType}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, projectType: e.target.value })}
                    className="border border-border bg-background/80 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    <option value="Video Editing">Video Editing</option>
                    <option value="Real Estate Reel">Real Estate Reel</option>
                    <option value="Commercial / Brand Film">Commercial / Brand Film</option>
                    <option value="Car & Bike Edit">Car & Bike Edit</option>
                    <option value="Motion Graphics">Motion Graphics</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="Tell me about your project, timeline, or idea..."
                  value={inquiryForm.notes}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })}
                  className="mt-3 w-full border border-border bg-background/80 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    className="border border-primary bg-primary px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    SEND BRIEF →
                  </button>
                </div>
              </form>
            </Reveal>

            {/* social links */}
            <Reveal delay={0.35}>
              <div className="mt-12 flex justify-center gap-4">
                {[
                  { icon: Instagram, href: "https://www.instagram.com/akashhhhh.9?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==", label: "Instagram" },
                  { icon: Mail, href: "mailto:akashcreates@gmail.com", label: "Email" },
                  { icon: Phone, href: "tel:9022912618", label: "Phone" },
                ].map((social) => (
                  <MagneticButton key={social.label}>
                    <a
                      href={social.href}
                      target={social.href.startsWith("http") ? "_blank" : undefined}
                      rel={social.href.startsWith("http") ? "noreferrer" : undefined}
                      className="flex size-12 items-center justify-center rounded-full border border-border transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                      aria-label={social.label}
                    >
                      <social.icon className="size-5" />
                    </a>
                  </MagneticButton>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ━━━ FOOTER ━━━ */}
      <footer className="border-t border-border px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 md:flex-row">
          <p className="archive-label text-muted-foreground">
            © 2026 Akash Rajaram · Pune, India
          </p>
          <div className="flex items-center gap-6">
            <p className="archive-label text-muted-foreground/50">
              Crafted with passion
            </p>
            <button
              type="button"
              onClick={() => setVaultOpen(true)}
              className="inline-flex items-center gap-1.5 border border-border/60 bg-card/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
              aria-label="Open Owner Vault"
            >
              <Lock className="size-3" />
              Vault
            </button>
          </div>
        </div>
      </footer>

      {/* ━━━ MODALS ━━━ */}
      <AnimatePresence>
        {activeProject && (
          <ProjectViewer project={activeProject} onClose={() => setActiveProject(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {vaultOpen && (
          <OwnerVault
            open={vaultOpen}
            onClose={() => setVaultOpen(false)}
            projects={projects}
            onSaveProjects={handleSaveProjects}
            onResetProjects={handleResetProjects}
            clients={clients}
            onSaveClients={handleSaveClients}
          />
        )}
      </AnimatePresence>


    </div>
  );
}
