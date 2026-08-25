import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useScroll, useTransform, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Menu, Play, X, Mail, Instagram, Linkedin, Sparkles, Phone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SmokeBackground } from "@/components/SmokeBackground";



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

type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  description: string;
  thumbnail: string;
  videoUrls?: string[];
  tools: string[];
  images: string[];
  role: string;
  client?: string;
  color: string;
};

const projects: Project[] = [
  {
    id: "01",
    title: "AURA JEWELS",
    subtitle: "Jewellery Brand",
    category: "PHOTOGRAPHY · SOCIAL MEDIA",
    year: "2026",
    description: "Complete product photography and social media design for a traditional Indian jewellery brand. From flat-lay compositions to styled editorial shoots — capturing gold, pearls and heritage in every frame.",
    thumbnail: "/ASSETS/Graphics/Jwelary Brand/1.jpg",
    tools: ["Camera", "Lightroom", "Photoshop", "Figma"],
    images: Array.from({length: 9}, (_, i) => `/ASSETS/Graphics/Jwelary Brand/${i+1}.jpg`),
    role: "Photographer / Designer",
    client: "Aura Jewels",
    color: "oklch(0.78 0.18 65)",
  },
  {
    id: "02",
    title: "MR HOME INTERIOR",
    subtitle: "Brand Identity",
    category: "BRANDING · LOGO",
    year: "2026",
    description: "Full brand identity for a premium home interiors company. The metallic 3D logo exudes sophistication, placed across real-world mockups to showcase the brand in context.",
    thumbnail: "/ASSETS/Graphics/MR. Properties/1.jpg",
    tools: ["Illustrator", "Photoshop", "Blender"],
    images: Array.from({length: 5}, (_, i) => `/ASSETS/Graphics/MR. Properties/${i+1}.jpg`),
    role: "Brand Designer",
    client: "MR Home Interior",
    color: "oklch(0.65 0.10 260)",
  },
  {
    id: "03",
    title: "CIRCADIAN TRIUMPH",
    subtitle: "Retail Branding",
    category: "BRANDING · STOREFRONT",
    year: "2026",
    description: "Brand identity and storefront visualization for a lifestyle retail brand. Created logo, signage mockups and visual identity guidelines.",
    thumbnail: "/ASSETS/Graphics/Circadian Triumph/1.jpg",
    tools: ["Figma", "Illustrator", "Photoshop"],
    images: Array.from({length: 5}, (_, i) => `/ASSETS/Graphics/Circadian Triumph/${i+1}.jpg`),
    role: "Brand Designer",
    client: "Circadian Triumph",
    color: "oklch(0.72 0.16 160)",
  },
  {
    id: "04",
    title: "COZY STORE",
    subtitle: "Store Design",
    category: "BRANDING · VISUAL IDENTITY",
    year: "2026",
    description: "Visual identity and design concept for Cozy Store.",
    thumbnail: "/ASSETS/Graphics/COZY/1.jpg",
    tools: ["Figma", "Illustrator"],
    images: Array.from({length: 5}, (_, i) => `/ASSETS/Graphics/COZY/${i+1}.jpg`),
    role: "Brand Designer",
    client: "Cozy Store",
    color: "oklch(0.65 0.10 260)",
  },
  {
    id: "05",
    title: "TRADE TALES",
    subtitle: "Podcast Branding",
    category: "UI · BRANDING",
    year: "2026",
    description: "Visual identity and podcast app UI concept for a finance & trading podcast. Designed the logo, app interface mockup and promotional assets.",
    thumbnail: "/ASSETS/Graphics/Trade tales/1.jpg",
    tools: ["Figma", "Illustrator"],
    images: Array.from({length: 9}, (_, i) => `/ASSETS/Graphics/Trade tales/${i+1}.jpg`),
    role: "UI / Brand Designer",
    client: "Trade Tales",
    color: "oklch(0.70 0.15 300)",
  },
  {
    id: "06",
    title: "POSTERS & ART",
    subtitle: "Graphic Design",
    category: "GRAPHICS · POSTERS",
    year: "2026",
    description: "A collection of experimental posters and graphic design artworks.",
    thumbnail: "/ASSETS/Graphics/POSTERS/1.jpg",
    tools: ["Photoshop", "Illustrator"],
    images: [
      "/ASSETS/Graphics/POSTERS/1.jpg",
      "/ASSETS/Graphics/POSTERS/2.png",
      "/ASSETS/Graphics/POSTERS/Circadian triumph.jpg",
      "/ASSETS/Graphics/POSTERS/DEADSjpg.jpg"
    ],
    role: "Graphic Designer",
    color: "oklch(0.60 0.20 30)",
  },
  {
    id: "07",
    title: "CAR & BIKE EDITS",
    subtitle: "Automotive Montages",
    category: "VIDEO · AUTOMOTIVE",
    year: "2026",
    description: "High-energy automotive edits featuring dynamic cuts, speed ramps, and engaging sound design.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Car x bike edits/caredit.mp4",
      "/ASSETS/Videos/Car x bike edits/big dawgs x karan ahuja 2.mp4",
      "/ASSETS/Videos/Car x bike edits/cardelivery.mp4",
      "/ASSETS/Videos/Car x bike edits/cardelivery2.mp4",
      "/ASSETS/Videos/Car x bike edits/devang_s aprilia.mp4",
      "/ASSETS/Videos/Car x bike edits/rs 457.mp4"
    ],
    tools: ["Premiere Pro", "After Effects"],
    images: [],
    role: "Video Editor",
    color: "oklch(0.72 0.16 40)",
  },
  {
    id: "08",
    title: "COMMERCIAL EDITS",
    subtitle: "Brand & Promo Films",
    category: "VIDEO · BRAND CONTENT",
    year: "2026",
    description: "A collection of cinematic brand films capturing the essence of various brands and businesses.",
    thumbnail: "",
    videoUrls: [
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
    tools: ["Premiere Pro"],
    images: [],
    role: "Video Editor",
    color: "oklch(0.72 0.16 40)",
  },
  {
    id: "09",
    title: "MOTION DESIGN",
    subtitle: "Visual Experiments",
    category: "MOTION · GRAPHICS",
    year: "2026",
    description: "Motion graphics and visual design experiments exploring movement and form.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Motion design/motiondesign.mp4",
      "/ASSETS/Videos/Motion design/MotionG.mp4"
    ],
    tools: ["After Effects"],
    images: [],
    role: "Motion Designer",
    color: "oklch(0.60 0.20 30)",
  },
  {
    id: "10",
    title: "KINETIC TYPOGRAPHY",
    subtitle: "Motion Experiment",
    category: "MOTION · TYPOGRAPHY",
    year: "2026",
    description: "An experimental kinetic typography piece exploring rhythm, interruption and the energy of words in motion.",
    thumbnail: "",
    videoUrls: [
      "/ASSETS/Videos/Typography/typography.mp4"
    ],
    tools: ["After Effects"],
    images: [],
    role: "Motion Designer",
    color: "oklch(0.60 0.20 30)",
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

/* ─── Project Viewer Modal ─── */

function ProjectViewer({ project, onClose }: { project: Project; onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/50 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* header bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between glass px-6 py-4 md:px-12">
          <div className="flex items-center gap-4">
            <span className="archive-label text-primary">{project.id}</span>
            <span className="h-4 w-px bg-border" />
            <span className="archive-label">{project.title}</span>
          </div>
          <button
            onClick={onClose}
            className="group flex size-10 items-center justify-center rounded-full border border-border bg-surface transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
            aria-label="Close project"
          >
            <X className="size-4 transition-transform group-hover:rotate-90" />
          </button>
        </div>

        {/* content */}
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-12 md:py-20">
          {/* hero info */}
          <div className="mb-16 grid gap-8 md:grid-cols-2 md:items-end">
            <div>
              <p className="archive-label text-primary mb-4">{project.category}</p>
              <h2 className="font-display text-6xl font-extrabold leading-[0.9] md:text-8xl">{project.title}</h2>
              {project.client && (
                <p className="mt-4 text-xl text-muted-foreground">for {project.client}</p>
              )}
            </div>
            <div className="md:text-right">
              <p className="text-lg text-muted-foreground max-w-lg md:ml-auto">{project.description}</p>
            </div>
          </div>

          {/* media */}
          {project.videoUrls ? (
            <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
              {project.videoUrls.map((vid, i) => (
                <motion.div
                  key={i}
                  className="mb-6 overflow-hidden rounded-2xl bg-black shadow-2xl"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.6 }}
                >
                  <video
                    src={vid}
                    controls
                    preload="metadata"
                    playsInline
                    className="w-full h-auto"
                    onPlay={(e) => {
                      const videos = document.querySelectorAll("video");
                      videos.forEach((video) => {
                        if (video !== e.target) {
                          video.pause();
                        }
                      });
                    }}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="columns-1 gap-6 md:columns-2">
              {project.images.map((img, i) => (
                <motion.div
                  key={i}
                  className="mb-6 overflow-hidden rounded-2xl"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.6 }}
                >
                  <img
                    src={img}
                    alt={`${project.title} — ${i + 1}`}
                    className="w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                    loading="lazy"
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Main Page ─── */


function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const headerBg = useTransform(scrollYProgress, [0, 0.05], [0, 1]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % 4); // show first 4 projects
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  // Lock body scroll on modal open
  useEffect(() => {
    document.body.style.overflow = activeProject ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [activeProject]);

  const nav = [
    { label: "Work", href: "#work" },
    { label: "Services", href: "#services" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];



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
                <motion.img 
                  key={heroIndex}
                  src={projects[heroIndex].thumbnail || projects[heroIndex].videoUrls?.[0]} 
                  alt={projects[heroIndex].title} 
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
                <p className="mt-1 text-sm font-semibold truncate">{projects[heroIndex].title}</p>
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

        {/* ━━━ SECTION 1: VIDEO WORK ━━━ */}
        <section id="work" className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <Reveal>
              <div className="mb-20 grid gap-6 md:grid-cols-2 md:items-end">
                <div>
                  <p className="archive-label text-primary mb-4">01 / Video Work</p>
                  <h2 className="font-display text-5xl font-extrabold leading-[0.95] md:text-7xl">
                    Motion is<br />
                    <span className="text-gradient">everything.</span>
                  </h2>
                </div>
                <p className="text-lg text-muted-foreground max-w-md md:ml-auto md:text-right">
                  Brand films, reels and motion experiments — shot, edited and crafted to move people.
                </p>
              </div>
            </Reveal>

            {/* video cards */}
            <div className="grid gap-8 md:grid-cols-2">
              {projects.filter((p) => p.videoUrls).map((project, i) => (
                <Reveal key={project.id} delay={i * 0.1}>
                  <button
                    onClick={() => setActiveProject(project)}
                    className="group relative block w-full overflow-hidden rounded-2xl text-left"
                  >
                    <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
                      <video
                        src={project.videoUrls?.[0]}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover opacity-70 transition-all duration-700 group-hover:opacity-100 group-hover:scale-[1.03]"
                        onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                        onMouseLeave={(e) => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                      />
                      {/* play circle */}
                      <div className="absolute inset-0 flex items-center justify-center transition-opacity group-hover:opacity-0 duration-500">
                        <div className="flex size-20 items-center justify-center rounded-full bg-white/10 backdrop-blur-xl border border-white/20 transition-transform group-hover:scale-110">
                          <Play className="size-7 text-white fill-white ml-0.5" />
                        </div>
                      </div>
                      {/* bottom caption */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-8">
                        <p className="archive-label text-primary/80">{project.category}</p>
                        <h3 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">{project.title}</h3>
                        <p className="text-sm text-white/50 mt-1">{project.subtitle}</p>
                      </div>
                    </div>
                    {/* bottom bar */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-display font-extrabold text-muted-foreground/30">{project.id}</span>
                        {project.client && (
                          <>
                            <span className="h-4 w-px bg-border" />
                            <span className="text-sm text-muted-foreground">{project.client}</span>
                          </>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {project.tools.slice(0, 3).map((tool) => (
                          <span key={tool} className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground border border-border">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ━━━ SECTION 2: PHOTOGRAPHY & DESIGN ━━━ */}
        <section className="px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-[1600px]">
            <Reveal>
              <div className="mb-20 grid gap-6 md:grid-cols-2 md:items-end">
                <div>
                  <p className="archive-label text-primary mb-4">02 / Photography & Design</p>
                  <h2 className="font-display text-5xl font-extrabold leading-[0.95] md:text-7xl">
                    Visuals that<br />
                    <span className="text-gradient">speak volumes.</span>
                  </h2>
                </div>
                <p className="text-lg text-muted-foreground max-w-md md:ml-auto md:text-right">
                  Product photography, brand identities, social media design and creative direction — each project crafted to stand out.
                </p>
              </div>
            </Reveal>

            {/* photo/design project grid */}
            <div className="grid gap-8 md:grid-cols-2">
              {projects.filter((p) => !p.videoUrls).map((project, i) => (
                <Reveal key={project.id} delay={i * 0.08}>
                  <motion.button
                    onClick={() => setActiveProject(project)}
                    className="group relative block w-full overflow-hidden rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 text-left transition-all duration-500 hover:shadow-2xl hover:bg-black/60"
                    whileHover="hover"
                  >
                    {/* image */}
                    <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl">
                      <motion.img
                        src={project.thumbnail}
                        alt={project.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                        variants={{ hover: { scale: 1.06 } }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      />
                      {/* overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />

                      {/* bottom info on image */}
                      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="archive-label text-primary/90 mb-2">{project.category}</p>
                            <h3 className="font-display text-2xl font-bold text-white md:text-3xl">{project.title}</h3>
                            <p className="text-sm text-white/60 mt-1">{project.subtitle}</p>
                          </div>
                          <motion.div
                            className="flex size-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white"
                            variants={{ hover: { scale: 1.15, backgroundColor: "oklch(0.78 0.18 65)" } }}
                            transition={{ duration: 0.3 }}
                          >
                            <ArrowUpRight className="size-5" />
                          </motion.div>
                        </div>
                      </div>
                    </div>

                    {/* bottom bar */}
                    <div className="flex items-center justify-between px-6 py-4 md:px-8">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-display font-extrabold text-muted-foreground/30">{project.id}</span>
                        {project.client && (
                          <>
                            <span className="h-4 w-px bg-border" />
                            <span className="text-sm text-muted-foreground">{project.client}</span>
                          </>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {project.tools.slice(0, 3).map((tool) => (
                          <span key={tool} className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground border border-border">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.button>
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
          <p className="archive-label text-muted-foreground/50">
            Crafted with passion
          </p>
        </div>
      </footer>

      {/* ━━━ MODALS ━━━ */}
      <AnimatePresence>
        {activeProject && (
          <ProjectViewer project={activeProject} onClose={() => setActiveProject(null)} />
        )}
      </AnimatePresence>


    </div>
  );
}
