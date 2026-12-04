"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Database,
  FileText,
  Lock,
  Quote,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useBiblioGuia } from "./biblio-guia-context";
import type {
  AssistantCard,
  AssistantChatMessage,
  AssistantLiveStatus,
  AssistantStatusResponse
} from "./biblio-guia-types";
import styles from "./biblio-guia.module.css";

const SESSION_STORAGE_KEY = "biblioteca-uam:biblioguia:v1";
const MAX_PROMPT_CHARS = 1400;

type ContextualStarter = {
  title: string;
  subtitle: string;
  prompt: string;
  icon: LucideIcon;
};

type PageContextPack = {
  badge: string;
  heading: string;
  intro: string;
  starters: readonly ContextualStarter[];
};

function computeLocalManaguaStatus(now = new Date()): AssistantLiveStatus {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Managua",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const total = hour * 60 + minute;
  const clock = new Intl.DateTimeFormat("es-NI", {
    timeZone: "America/Managua",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(now);

  const isOpen =
    ((weekday === "Mon" || weekday === "Tue") && total >= 7 * 60 && total < 19 * 60) ||
    ((weekday === "Wed" || weekday === "Thu" || weekday === "Fri") &&
      total >= 7 * 60 &&
      total < 18 * 60) ||
    (weekday === "Sat" && total >= 8 * 60 && total < 12 * 60);

  const closeLabel =
    weekday === "Mon" || weekday === "Tue"
      ? "7:00 p. m."
      : weekday === "Sat"
        ? "12:00 p. m."
        : "6:00 p. m.";

  return {
    isOpen,
    headline: isOpen ? `Abierta hasta ${closeLabel}` : "Cerrada · Digital 24/7",
    detail: `Hora de Managua: ${clock}.`,
    currentTimeManagua: clock,
    schedule: [
      "Lunes y martes · 7:00 a. m.–7:00 p. m.",
      "Miércoles a viernes · 7:00 a. m.–6:00 p. m.",
      "Sábado · 8:00 a. m.–12:00 p. m.",
      "Domingo · Cerrado"
    ]
  };
}

function getContextPack(pathname: string): PageContextPack {
  if (pathname.startsWith("/bibliouam") || pathname.startsWith("/tesis")) {
    return {
      badge: "BiblioUAM",
      heading: "Investiga y cita con precisión",
      intro: "Busca tesis por tema o facultad, arma tu ecuación booleana o genera citas APA 7.",
      starters: [
        {
          title: "Buscar tesis publicadas",
          subtitle: "Filtra por facultad, tema o año en BiblioUAM",
          prompt: "¿Qué tesis publicadas tienen disponibles en BiblioUAM?",
          icon: BookOpen
        },
        {
          title: "Ecuación booleana de búsqueda",
          subtitle: "Términos ES/EN listos para Koha y bases",
          prompt:
            "Ayúdame a armar una ecuación booleana de búsqueda académica para mi tema de investigación.",
          icon: Search
        },
        {
          title: "Citar una tesis en APA 7",
          subtitle: "Referencia copiable en un toque",
          prompt: "Explícame con un ejemplo copiable cómo citar una tesis de la UAM en APA 7.",
          icon: Quote
        },
        {
          title: "BiblioUAM vs. Acervo UAM",
          subtitle: "Dónde encontrar cada colección",
          prompt:
            "¿Cuál es la diferencia entre BiblioUAM y el Repositorio Institucional Acervo UAM?",
          icon: Compass
        }
      ]
    };
  }

  if (pathname.startsWith("/busqueda")) {
    return {
      badge: "47 bases de datos",
      heading: "Encuentra la base ideal",
      intro:
        "Cuéntame tu carrera o tema y selecciono las mejores fuentes abiertas y por suscripción.",
      starters: [
        {
          title: "Medicina y Salud",
          subtitle: "AccessMedicina, BVS, Medigraphic, Cochrane",
          prompt: "¿Qué bases de datos recomiendas para Medicina y Ciencias de la Salud?",
          icon: Database
        },
        {
          title: "Ingeniería, Arquitectura y TIC",
          subtitle: "arXiv, DOAJ, IntechOpen, eLibro",
          prompt: "¿Qué bases de datos me recomiendas para Ingeniería y Tecnología?",
          icon: Compass
        },
        {
          title: "Derecho y Empresas",
          subtitle: "vLex, HAPI, Digitalia, EBSCOhost",
          prompt: "¿Qué bases de datos sirven mejor para Derecho y Administración de Empresas?",
          icon: BookMarked
        },
        {
          title: "Estrategia para artículos arbitrados",
          subtitle: "Pasos y operadores booleanos",
          prompt:
            "Arma una estrategia de investigación para encontrar artículos revisados por pares.",
          icon: Search
        }
      ]
    };
  }

  if (pathname.startsWith("/modelo-y-reglamento")) {
    return {
      badge: "Normativa oficial",
      heading: "Préstamos, salas y reglamento",
      intro: "Respuestas claras basadas en el Reglamento de la Biblioteca Pablo Antonio Cuadra.",
      starters: [
        {
          title: "Duración y renovaciones",
          subtitle: "Libros académicos y literatura (art. 20)",
          prompt: "¿Cuánto dura un préstamo a domicilio y cuántas veces puedo renovarlo?",
          icon: FileText
        },
        {
          title: "Sala Rubén Darío",
          subtitle: "Requisitos para solicitar reserva",
          prompt: "¿Cómo puedo reservar la Sala Rubén Darío?",
          icon: Clock
        },
        {
          title: "Sugerir o donar libros",
          subtitle: "Formulario oficial y evaluación previa",
          prompt: "¿Cómo puedo sugerir la compra de un libro o donar libros a la Biblioteca?",
          icon: BookOpen
        },
        {
          title: "Horario de hoy",
          subtitle: "Estado de apertura en tiempo real",
          prompt: "¿Está abierta la Biblioteca UAM en este momento y cuál es su horario?",
          icon: Compass
        }
      ]
    };
  }

  return {
    badge: "Mesa de referencia UAM",
    heading: "¿En qué te ayudo hoy?",
    intro:
      "Tesis en BiblioUAM, 47 bases de datos, horarios en vivo, citas APA 7 y estrategia de búsqueda.",
    starters: [
      {
        title: "Bases de datos para mi carrera",
        subtitle: "41 en acceso abierto + 6 por suscripción",
        prompt:
          "¿Qué bases de datos tiene la Biblioteca UAM y cuál me recomiendas según mi carrera?",
        icon: Database
      },
      {
        title: "Explorar tesis en BiblioUAM",
        subtitle: "Fichas publicadas y Acervo UAM",
        prompt: "Quiero buscar tesis publicadas en BiblioUAM.",
        icon: BookOpen
      },
      {
        title: "Horario y reserva de sala",
        subtitle: "Estado en vivo y servicios presenciales",
        prompt: "¿Está abierta la Biblioteca UAM ahora mismo y cuál es el horario de atención?",
        icon: Clock
      },
      {
        title: "Cita en APA 7.ª edición",
        subtitle: "Lista para copiar con un clic",
        prompt: "Necesito ayuda para generar una referencia en formato APA 7.ª edición.",
        icon: Quote
      }
    ]
  };
}

function renderInlineBold(text: string): ReactNode[] {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith("**") && segment.endsWith("**") && segment.length > 4) {
      return <strong key={index}>{segment.slice(2, -2)}</strong>;
    }
    return segment;
  });
}

function renderSafeMarkdown(text: string): ReactNode {
  const lines = text.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`list-${keyBase}`} className={styles.assistantList}>
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInlineBold(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }
    const bulletMatch = line.match(/^(?:[-•*]|\d+\.)\s+(.+)$/);
    if (bulletMatch?.[1]) {
      listItems.push(bulletMatch[1]);
      return;
    }
    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className={styles.assistantParagraph}>
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList(lines.length);
  return blocks;
}

function SnippetCard({ card }: { card: Extract<AssistantCard, { type: "snippet" }> }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(card.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={styles.snippetCard}>
      <div className={styles.snippetHead}>
        <span className={styles.snippetLabel}>
          {card.kind === "apa7" ? (
            <Quote size={13} aria-hidden="true" />
          ) : card.kind === "research_strategy" ? (
            <Compass size={13} aria-hidden="true" />
          ) : (
            <Search size={13} aria-hidden="true" />
          )}
          {card.label}
        </span>
        <button
          type="button"
          className={`${styles.copyBtn} ${copied ? styles.copyBtnDone : ""}`}
          onClick={() => void handleCopy()}
          aria-live="polite"
        >
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre
        className={`${styles.snippetCode} ${
          card.kind === "apa7"
            ? styles.snippetApa
            : card.kind === "research_strategy"
              ? styles.snippetStrategy
              : ""
        }`}
      >
        {card.code}
      </pre>
      {card.tryUrl ? (
        <div className={styles.snippetFooter}>
          <a
            href={card.tryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.tryLink}
          >
            {card.tryLabel ?? "Probar en Catálogo Koha"} (biblioteca.uam.edu.ni:8000)
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      ) : null}
    </div>
  );
}

function AssistantCardView({
  card,
  onNavigateInternal
}: {
  card: AssistantCard;
  onNavigateInternal: () => void;
}) {
  if (card.type === "snippet") {
    return <SnippetCard card={card} />;
  }

  if (card.type === "status") {
    return (
      <div className={styles.statusCard}>
        <div className={styles.statusCardHead}>
          <span
            className={`${styles.statusDot} ${
              card.isOpen ? styles.statusDotOpen : styles.statusDotClosed
            }`}
            aria-hidden="true"
          />
          <span>{card.headline}</span>
        </div>
        <p className={styles.statusCardDetail}>{card.detail}</p>
        <ul className={styles.scheduleList}>
          {card.schedule.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <Link href={card.href} className={styles.statusCardLink} onClick={onNavigateInternal}>
          {card.actionLabel}
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const content = (
    <>
      <div className={styles.resourceBody}>
        <div className={styles.resourceMeta}>
          <span
            className={`${styles.resourceBadge} ${
              card.requiresAuth ? styles.resourceBadgeAuth : ""
            }`}
          >
            {card.requiresAuth ? <Lock size={10} aria-hidden="true" /> : null}
            {card.badge}
          </span>
          {card.externalHost ? (
            <span className={styles.resourceHost}>{card.externalHost}</span>
          ) : null}
        </div>
        <span className={styles.resourceTitle}>{card.title}</span>
        <span className={styles.resourceSubtitle}>{card.subtitle}</span>
      </div>
      <span className={styles.resourceActionIcon} aria-hidden="true">
        {card.external ? <ArrowUpRight size={15} /> : <ChevronRight size={16} />}
      </span>
    </>
  );

  if (card.external) {
    return (
      <a
        href={card.href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.resourceCard}
        title={card.externalHost ? `${card.title} — ${card.externalHost}` : card.title}
      >
        {content}
        <span className="sr-only">
          {card.externalHost
            ? ` — sitio externo ${card.externalHost} (se abre en una nueva pestaña)`
            : " (se abre en una nueva pestaña)"}
        </span>
      </a>
    );
  }

  if (card.href.startsWith("/api/")) {
    return (
      <a href={card.href} className={styles.resourceCard}>
        {content}
      </a>
    );
  }

  return (
    <Link href={card.href} className={styles.resourceCard} onClick={onNavigateInternal}>
      {content}
    </Link>
  );
}

export function BiblioGuiaDrawer() {
  const pathname = usePathname() || "/";
  const reduced = useReducedMotion();
  const { isOpen, open, close, consumePrefill, prefillPrompt } = useBiblioGuia();

  const [messages, setMessages] = useState<AssistantChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusInfo, setStatusInfo] = useState<AssistantStatusResponse | null>(null);
  const [liveStatus, setLiveStatus] = useState<AssistantLiveStatus>(() =>
    computeLocalManaguaStatus()
  );

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const hydratedRef = useRef(false);

  const contextPack = useMemo(() => getContextPack(pathname), [pathname]);

  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    try {
      const saved = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AssistantChatMessage[];
        if (Array.isArray(parsed)) {
          setMessages(parsed.slice(-16));
        }
      }
    } catch {
      // Ignore restricted storage
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      if (messages.length === 0) {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages.slice(-16)));
      }
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    setLiveStatus(computeLocalManaguaStatus());
    const timer = window.setInterval(() => {
      setLiveStatus(computeLocalManaguaStatus());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    void fetch("/api/assistant/status", {
      cache: "no-store",
      signal: controller.signal
    })
      .then(async (res) => {
        const data = (await res.json()) as AssistantStatusResponse;
        setStatusInfo(data);
        if (data.liveStatus) {
          setLiveStatus(data.liveStatus);
        }
      })
      .catch(() => {
        setStatusInfo({ available: false, configured: false, liveStatus: null });
      });

    return () => controller.abort();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (prefillPrompt) {
      const consumed = consumePrefill();
      if (consumed) setInput(consumed);
    }
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(id);
  }, [consumePrefill, isOpen, prefillPrompt]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close, isOpen]);

  useEffect(() => {
    if (!isOpen || !bodyRef.current) return;
    bodyRef.current.scrollTo({
      top: bodyRef.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth"
    });
  }, [isOpen, loading, messages, reduced]);

  // Auto-grow textarea smoothly like iOS Messages
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim().slice(0, MAX_PROMPT_CHARS);
      if (!text || loading) return;

      const userMessage: AssistantChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: text
      };

      const nextHistory = [...messages, userMessage].slice(-16);
      setMessages(nextHistory);
      setInput("");
      setLoading(true);

      try {
        const payloadMessages = nextHistory
          .filter((msg) => !msg.errorCode)
          .slice(-14)
          .map((msg) => ({
            role: msg.role,
            content: msg.content
          }));

        const response = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            messages: payloadMessages,
            currentPath: pathname
          })
        });

        const body = (await response.json().catch(() => ({}))) as {
          code?: string;
          message?: string;
          data?: {
            reply: string;
            cards?: AssistantCard[];
            followUps?: string[];
            meta?: {
              groundedSources?: number;
              liveClockManagua?: string;
              isOpenNow?: boolean;
            };
          };
        };

        if (!response.ok || !body.data?.reply) {
          setMessages((current) => [
            ...current,
            {
              id: `e-${Date.now()}`,
              role: "assistant",
              content:
                body.message ??
                "BiblioGuía UAM no pudo responder en este momento. Puedes seguir explorando el portal con el buscador o las preguntas frecuentes.",
              errorCode: body.code ?? "ASSISTANT_UNAVAILABLE"
            }
          ]);
          return;
        }

        setMessages((current) => [
          ...current,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: body.data!.reply,
            ...(body.data!.cards ? { cards: body.data!.cards } : {}),
            ...(body.data!.followUps ? { followUps: body.data!.followUps } : {}),
            ...(typeof body.data!.meta?.groundedSources === "number"
              ? { groundedSources: body.data!.meta.groundedSources }
              : {})
          }
        ]);
      } catch {
        setMessages((current) => [
          ...current,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content:
              "No fue posible conectar con el servicio de asistencia. Verifica tu conexión o usa el buscador del portal.",
            errorCode: "NETWORK_ERROR"
          }
        ]);
      } finally {
        setLoading(false);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    },
    [loading, messages, pathname]
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleInternalNavigation = () => {
    if (window.innerWidth <= 900) {
      close();
    }
  };

  const applyModePrompt = (starter: string) => {
    setInput(starter);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(starter.length, starter.length);
    });
  };

  const resetConversation = () => {
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <>
      {!isOpen ? (
        <button
          type="button"
          className={styles.bookmarkTab}
          onClick={() => open()}
          aria-label="Abrir BiblioGuía UAM, mesa de referencia digital (Ctrl+K)"
          title="BiblioGuía UAM (Ctrl+K)"
        >
          <BookMarked className={styles.bookmarkTabIcon} aria-hidden="true" />
          <span className={styles.bookmarkTabLabel}>Guía</span>
          <span
            className={`${styles.bookmarkTabDot} ${
              !liveStatus.isOpen ? styles.bookmarkTabDotClosed : ""
            }`}
            aria-hidden="true"
          />
        </button>
      ) : null}

      <AnimatePresence>
        {isOpen ? (
          <>
            <motion.div
              key="biblioguia-backdrop"
              className={styles.backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0.08 : 0.22 }}
              onClick={close}
              aria-hidden="true"
            />

            <motion.aside
              key="biblioguia-drawer"
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-labelledby="biblioguia-title"
              initial={{
                opacity: 0,
                transform: reduced ? "none" : "translate3d(28px, 0, 0) scale(0.98)"
              }}
              animate={{ opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }}
              exit={{
                opacity: 0,
                transform: reduced ? "none" : "translate3d(24px, 0, 0) scale(0.985)"
              }}
              transition={{
                duration: reduced ? 0.1 : 0.28,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              <div className={styles.grabber} aria-hidden="true" />

              <header className={styles.header}>
                <div className={styles.headerTop}>
                  <div className={styles.identity}>
                    <span className={styles.identityMark} aria-hidden="true">
                      <BookMarked size={18} />
                    </span>
                    <div className={styles.identityCopy}>
                      <h2 id="biblioguia-title" className={styles.title}>
                        BiblioGuía UAM
                      </h2>
                      <span className={styles.statusInline}>
                        <span
                          className={`${styles.statusDot} ${
                            liveStatus.isOpen ? styles.statusDotOpen : styles.statusDotClosed
                          }`}
                          aria-hidden="true"
                        />
                        <span>{liveStatus.headline}</span>
                      </span>
                    </div>
                  </div>
                  <div className={styles.headerControls}>
                    {messages.length > 0 ? (
                      <button
                        type="button"
                        className={styles.headerBtn}
                        onClick={resetConversation}
                        aria-label="Nueva consulta"
                        title="Nueva consulta"
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className={styles.headerBtn}
                      onClick={close}
                      aria-label="Cerrar BiblioGuía UAM"
                      title="Cerrar (Esc)"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </header>

              <div ref={bodyRef} className={styles.body} aria-live="polite">
                {messages.length === 0 ? (
                  <div className={styles.welcome}>
                    <div className={styles.welcomeHero}>
                      <span className={styles.welcomeOrb} aria-hidden="true">
                        <Sparkles size={22} />
                      </span>
                      <span className={styles.welcomeContext}>{contextPack.badge}</span>
                      <h3 className={styles.welcomeHeading}>{contextPack.heading}</h3>
                      <p className={styles.welcomeText}>{contextPack.intro}</p>
                    </div>

                    {statusInfo && statusInfo.available && !statusInfo.configured ? (
                      <div className={styles.configNotice} role="status">
                        <AlertCircle
                          size={15}
                          aria-hidden="true"
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                        <div>
                          <strong>Activación pendiente</strong>
                          Agrega <code>OPENAI_API_KEY</code> en tu archivo <code>.env</code> local
                          para activar las respuestas.
                        </div>
                      </div>
                    ) : null}

                    <div className={styles.groupedSection}>
                      <p className={styles.startersLabel}>Sugerencias</p>
                      <div className={styles.groupedList}>
                        {contextPack.starters.map((item) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.title}
                              type="button"
                              className={styles.starterBtn}
                              onClick={() => void sendMessage(item.prompt)}
                              disabled={loading}
                            >
                              <span className={styles.starterIcon} aria-hidden="true">
                                <Icon size={16} />
                              </span>
                              <span className={styles.starterCopy}>
                                <strong>{item.title}</strong>
                                <small>{item.subtitle}</small>
                              </span>
                              <ChevronRight
                                size={16}
                                className={styles.starterChevron}
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const isLatestAssistant =
                      message.role === "assistant" && index === messages.length - 1;

                    if (message.role === "user") {
                      return (
                        <div key={message.id} className={styles.userRow}>
                          <div className={styles.userBubble}>{message.content}</div>
                        </div>
                      );
                    }

                    return (
                      <div key={message.id} className={styles.assistantRow}>
                        <div
                          className={`${styles.assistantBubble} ${
                            message.errorCode ? styles.assistantBubbleError : ""
                          }`}
                        >
                          {renderSafeMarkdown(message.content)}

                          {message.errorCode ? (
                            <div className={styles.recoveryLinks}>
                              <Link
                                href="/buscar"
                                className={styles.recoveryLink}
                                onClick={handleInternalNavigation}
                              >
                                <Search size={13} aria-hidden="true" />
                                Buscador del portal
                              </Link>
                              <Link
                                href="/preguntas-frecuentes"
                                className={styles.recoveryLink}
                                onClick={handleInternalNavigation}
                              >
                                Preguntas frecuentes
                              </Link>
                            </div>
                          ) : message.groundedSources && message.groundedSources > 0 ? (
                            <div className={styles.groundedNote}>
                              <ShieldCheck size={12} aria-hidden="true" />
                              <span>
                                Verificado · {message.groundedSources}{" "}
                                {message.groundedSources === 1 ? "fuente UAM" : "fuentes UAM"}
                              </span>
                            </div>
                          ) : null}
                        </div>

                        {message.cards && message.cards.length > 0 ? (
                          <div className={styles.cardsStack}>
                            {message.cards.map((card, cardIdx) => (
                              <AssistantCardView
                                key={`${message.id}-card-${cardIdx}`}
                                card={card}
                                onNavigateInternal={handleInternalNavigation}
                              />
                            ))}
                          </div>
                        ) : null}

                        {isLatestAssistant &&
                        !loading &&
                        message.followUps &&
                        message.followUps.length > 0 ? (
                          <div className={styles.followUps} aria-label="Sugerencias de seguimiento">
                            {message.followUps.map((chip) => (
                              <button
                                key={chip}
                                type="button"
                                className={styles.followUpChip}
                                onClick={() => void sendMessage(chip)}
                              >
                                {chip}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                )}

                {loading ? (
                  <div className={styles.thinking} role="status">
                    <span className={styles.thinkingDots} aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span>Consultando fuentes UAM…</span>
                  </div>
                ) : null}
              </div>

              <div className={styles.composerWrap}>
                <div className={styles.modePills} aria-label="Atajos de consulta">
                  <button
                    type="button"
                    className={styles.modePill}
                    onClick={() => applyModePrompt("Recomiéndame bases de datos para ")}
                  >
                    <Database size={11} aria-hidden="true" />
                    Bases
                  </button>
                  <button
                    type="button"
                    className={styles.modePill}
                    onClick={() =>
                      applyModePrompt("Arma una estrategia de investigación y búsqueda sobre: ")
                    }
                  >
                    <Compass size={11} aria-hidden="true" />
                    Estrategia
                  </button>
                  <button
                    type="button"
                    className={styles.modePill}
                    onClick={() => applyModePrompt("Genera una cita APA 7 para: ")}
                  >
                    <Quote size={11} aria-hidden="true" />
                    APA 7
                  </button>
                  <button
                    type="button"
                    className={styles.modePill}
                    onClick={() =>
                      applyModePrompt("Crea una ecuación booleana de búsqueda sobre: ")
                    }
                  >
                    <Search size={11} aria-hidden="true" />
                    Booleana
                  </button>
                </div>

                <form className={styles.composerForm} onSubmit={handleSubmit}>
                  <label htmlFor="biblioguia-input" className="sr-only">
                    Escribe tu consulta para BiblioGuía UAM
                  </label>
                  <textarea
                    ref={inputRef}
                    id="biblioguia-input"
                    className={styles.composerInput}
                    rows={1}
                    maxLength={MAX_PROMPT_CHARS}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Pregunta a BiblioGuía…"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    className={styles.sendBtn}
                    disabled={loading || input.trim().length === 0}
                    aria-label="Enviar consulta"
                  >
                    <ArrowUp size={16} strokeWidth={2.4} aria-hidden="true" />
                  </button>
                </form>

                <div className={styles.composerMeta}>
                  <span>Fuentes verificadas UAM · Sin guardar datos personales</span>
                  {input.length > 1150 ? (
                    <span className={styles.charWarn}>
                      {input.length}/{MAX_PROMPT_CHARS}
                    </span>
                  ) : null}
                </div>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
