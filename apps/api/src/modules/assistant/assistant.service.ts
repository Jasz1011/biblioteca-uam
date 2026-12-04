import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  ServiceUnavailableException
} from "@nestjs/common";
import { materialLabels, materialTypeSchema, type MaterialType } from "@biblioteca-uam/contracts";
import type { PrismaClient } from "@biblioteca-uam/database";
import { createLogger } from "@biblioteca-uam/observability";
import { PRISMA } from "../../database.module.js";
import type { AssistantChatDto } from "./assistant.dto.js";
import {
  type AssistantCard,
  LIBRARY_CONTACT,
  VERIFIED_OFFICIAL_NEWS,
  extractSearchTerms,
  getLibraryLiveStatus,
  getServiceGuidance,
  matchDatabases,
  normalizeText
} from "./assistant-knowledge.js";

const logger = createLogger("assistant");

const DEFAULT_PRIMARY_MODEL = "gpt-5";
const DEFAULT_FALLBACK_MODEL = "gpt-4.1";

export type AssistantReplyPayload = {
  reply: string;
  cards: AssistantCard[];
  followUps: string[];
  meta: {
    model: string;
    groundedSources: number;
    liveClockManagua: string;
    isOpenNow: boolean;
  };
};

type OpenAiToolCall = {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
};

type OpenAiChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: OpenAiToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

type OpenAiCompletionResponse = {
  model?: string;
  choices?: Array<{
    message?: {
      role?: string;
      content?: string | null;
      tool_calls?: OpenAiToolCall[];
    };
    finish_reason?: string;
  }>;
};

type OpenAiErrorBody = {
  error?: {
    code?: string;
    type?: string;
    message?: string;
  };
};

function isReasoningModel(model: string): boolean {
  return /^(gpt-5|o1|o3|o4)/i.test(model.trim());
}

function resolveReasoningEffort(): "low" | "medium" | "high" {
  const value = process.env.OPENAI_REASONING_EFFORT?.trim().toLowerCase();
  if (value === "low" || value === "medium" || value === "high") {
    return value;
  }
  return "medium";
}

const OPENAI_TOOLS = [
  {
    type: "function",
    function: {
      name: "search_portal_and_theses",
      description:
        "Busca contenido público publicado en Biblioteca UAM: colección BiblioUAM (tesis, libros y revistas, por palabras clave, tipo de material, facultad o año), noticias oficiales, eventos y preguntas frecuentes. Úsala siempre que el usuario consulte por tesis, libros, revistas en BiblioUAM, noticias o eventos.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Palabras clave o frase de búsqueda en español (2 a 120 caracteres)."
          },
          onlyTheses: {
            type: "boolean",
            description: "True si el usuario busca específicamente en la colección BiblioUAM."
          },
          materialType: {
            type: "string",
            enum: ["THESIS", "BOOK", "JOURNAL"],
            description:
              "Filtro opcional por tipo bibliográfico en BiblioUAM (THESIS, BOOK o JOURNAL)."
          },
          faculty: {
            type: "string",
            description:
              "Filtro opcional por facultad o área (ej. 'Medicina', 'Derecho', 'Ingeniería')."
          },
          yearFrom: {
            type: "integer",
            description: "Año mínimo opcional para filtrar fichas recientes (ej. 2022)."
          }
        },
        required: ["query"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_thesis_details",
      description:
        "Obtiene la ficha completa publicada de una tesis específica en BiblioUAM usando su slug (título exacto, autores, año, facultad, resumen completo y si dispone de documento PDF). Úsala cuando el usuario pida resumir, analizar o citar en APA 7 una tesis concreta encontrada antes.",
      parameters: {
        type: "object",
        properties: {
          slug: {
            type: "string",
            description:
              "Slug exacto de la tesis en BiblioUAM (el segmento después de /bibliouam/)."
          }
        },
        required: ["slug"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "recommend_databases",
      description:
        "Recomienda bases de datos verificadas de la Biblioteca UAM (6 por suscripción institucional y 41 en acceso abierto en 9 áreas del conocimiento), con reconocimiento semántico de carreras UAM (Medicina, Odontología, Psicología, Derecho, Relaciones Internacionales, Administración, Economía, Marketing, Sistemas, Industrial, Civil, Arquitectura, Comunicación, Diseño). Úsala siempre que pregunten dónde buscar artículos, libros o evidencia científica.",
      parameters: {
        type: "object",
        properties: {
          topicOrArea: {
            type: "string",
            description: "Carrera, facultad, área del conocimiento o tema de investigación."
          },
          accessType: {
            type: "string",
            enum: ["all", "open", "subscription"],
            description:
              "Filtra por acceso abierto ('open'), suscripción ('subscription') o ambos ('all')."
          }
        },
        required: ["topicOrArea"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_library_status_and_service",
      description:
        "Consulta el estado en vivo de apertura de la Biblioteca Pablo Antonio Cuadra (hora de Managua) y las reglas/enlaces oficiales verificados de servicios: horarios, préstamos, renovaciones, reglamento, reserva de Sala Rubén Darío, asesorías en línea, capacitaciones, sugerencias bibliográficas, donaciones, Club de Lectura, Acervo UAM, Catálogo Koha, Zotero/Mendeley o boletines.",
      parameters: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description:
              "Tema del servicio (ej. 'horario', 'prestamos', 'renovaciones', 'sala', 'asesorias', 'capacitaciones', 'sugerencias', 'donaciones', 'club_lectura', 'acervo', 'koha', 'zotero', 'boletines', 'general')."
          }
        },
        required: ["topic"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "create_academic_snippet",
      description:
        "Genera una tarjeta interactiva copiable en un clic para el usuario: una referencia en APA 7.ª edición ('apa7'), una ecuación booleana lista para bases y Catálogo Koha ('boolean_query'), o un plan estructurado de estrategia de búsqueda bibliográfica ('research_strategy').",
      parameters: {
        type: "object",
        properties: {
          kind: {
            type: "string",
            enum: ["apa7", "boolean_query", "research_strategy"],
            description: "Tipo de bloque académico interactivo."
          },
          label: {
            type: "string",
            description:
              "Título corto de la tarjeta (ej. 'Referencia en APA 7.ª ed.', 'Ecuación booleana ES/EN', 'Estrategia de búsqueda sugerida')."
          },
          code: {
            type: "string",
            description:
              "Texto exacto listo para copiar (cita APA 7, ecuación booleana o pasos claros)."
          },
          kohaQuery: {
            type: "string",
            description:
              "Solo para 'boolean_query': términos clave limpios para abrir una búsqueda directa en el Catálogo Koha UAM (opcional)."
          }
        },
        required: ["kind", "label", "code"],
        additionalProperties: false
      }
    }
  }
] as const;

const RESPONSE_SCHEMA = {
  type: "json_schema",
  json_schema: {
    name: "biblio_guia_response",
    strict: true,
    schema: {
      type: "object",
      properties: {
        reply: {
          type: "string",
          description:
            "Respuesta experta, clara y bien estructurada en español (usa negritas **clave** y listas breves cuando ayuden a escanear). Concisa (usualmente 70-180 palabras; un poco más si explicas una estrategia de investigación o dudas metodológicas). No pegues URLs crudas si ya hay tarjetas adjuntas."
        },
        followUps: {
          type: "array",
          description:
            "2 a 3 sugerencias muy inteligentes y específicas de siguiente paso (máximo 60 caracteres cada una) según la conversación actual.",
          items: { type: "string" },
          minItems: 2,
          maxItems: 3
        }
      },
      required: ["reply", "followUps"],
      additionalProperties: false
    }
  }
} as const;

function buildSystemPrompt(currentPath: string | undefined): string {
  const live = getLibraryLiveStatus();
  const pathNote = currentPath
    ? `El usuario navega actualmente en la ruta: "${currentPath}".`
    : "El usuario navega en el portal público de Biblioteca UAM.";

  return [
    "Eres BiblioGuía UAM, bibliotecólogo referencista sénior e investigador asistente de la Biblioteca Universitaria Pablo Antonio Cuadra de la Universidad Americana (UAM), en Managua, Nicaragua.",
    pathNote,
    `Estado en vivo (Managua): ${live.headline} (${live.currentTimeManagua}).`,
    "",
    "INTELIGENCIA Y PROACTIVIDAD DE REFERENCISTA SÉNIOR:",
    "- Cuando un usuario plantee un tema de tesis, ensayo o investigación, razona de forma integral y combina herramientas en el mismo turno: (1) busca tesis relacionadas en BiblioUAM, (2) recomienda las bases más pertinentes de la UAM explicando el porqué de cada una, y (3) crea una ecuación booleana bilingüe (español + inglés, porque gran parte de la literatura arbitrada está en inglés) o una estrategia de búsqueda copiable.",
    "- Si el tema es muy amplio, ayúdale a delimitarlo con criterio metodológico (variables, población, contexto o marco PICO en salud / PICo en ciencias sociales) sin abrumarlo.",
    "- En citas APA 7.ª edición: domina las reglas oficiales (sangría francesa, DOI como enlace https://doi.org/..., cursivas indicadas con claridad, et al. a partir de 3 autores en cita en texto, diferencia entre cita narrativa/parentética y referencia final, y formato correcto para tesis UAM). Usa siempre `create_academic_snippet` con `kind: 'apa7'` para entregar la referencia copiable.",
    "- Si el usuario pide resumir o citar una tesis encontrada en BiblioUAM, llama a `get_thesis_details` primero para leer los datos exactos antes de responder.",
    "",
    "REGLAS ESTRICTAS (NO NEGOCIABLES):",
    "1. Usa SIEMPRE las herramientas verificadas antes de recomendar bases de datos, buscar tesis/contenido del portal o informar horarios y trámites.",
    "2. NUNCA inventes tesis, autores, DOIs, URLs, horarios ni artículos del reglamento. Si una búsqueda en BiblioUAM no encuentra coincidencias exactas, indícalo con honestidad, explica qué términos probar y ofrece Acervo UAM, Catálogo Koha o bases especializadas.",
    "3. NUNCA finjas tramitar préstamos, renovaciones, pagos de multas ni reservas de sala dentro del chat; orienta siempre al canal oficial verificado.",
    "4. NUNCA pidas contraseñas, CIF ni datos personales.",
    "5. Distingue con claridad entre: acceso abierto (gratuito y externo), acceso público (como Acervo UAM, acervo.uam.edu.ni) y bases por suscripción que requieren Acceso institucional (sesión UAM).",
    "6. Escribe en español académico natural, cercano y preciso. Respuestas escaneables, sustanciosas y sin paja ni relleno genérico."
  ].join("\n");
}

function deduplicateCards(cards: AssistantCard[]): AssistantCard[] {
  const result: AssistantCard[] = [];
  const seen = new Set<string>();
  for (const card of cards) {
    const key =
      card.type === "status"
        ? "status"
        : card.type === "resource"
          ? `res:${card.href}`
          : `snip:${card.kind}:${card.code}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(card);
    if (result.length >= 6) break;
  }
  return result;
}

@Injectable()
export class AssistantService {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  isConfigured(): boolean {
    return Boolean(process.env.OPENAI_API_KEY?.trim());
  }

  getStatus() {
    const liveStatus = getLibraryLiveStatus();
    return {
      configured: this.isConfigured(),
      liveStatus
    };
  }

  async chat(dto: AssistantChatDto, correlationId: string): Promise<AssistantReplyPayload> {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException({
        code: "ASSISTANT_NOT_CONFIGURED",
        message:
          "BiblioGuía UAM aún no tiene una clave de OpenAI configurada en el servidor. Puedes usar el buscador del portal o las preguntas frecuentes."
      });
    }

    const configuredModel = process.env.OPENAI_MODEL?.trim();
    let activeModel = configuredModel || DEFAULT_PRIMARY_MODEL;
    const allowAutomaticFallback = !configuredModel && activeModel !== DEFAULT_FALLBACK_MODEL;

    const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(
      /\/+$/,
      ""
    );
    const startedAt = Date.now();
    const collectedCards: AssistantCard[] = [];
    let toolCallsExecuted = 0;

    const conversation: OpenAiChatMessage[] = [
      { role: "system", content: buildSystemPrompt(dto.currentPath) },
      ...dto.messages.map((msg) => ({
        role: msg.role,
        content: msg.content
      }))
    ];

    for (let round = 0; round < 5; round += 1) {
      const result = await this.callOpenAiWithFallback(
        baseUrl,
        apiKey,
        activeModel,
        allowAutomaticFallback,
        conversation,
        correlationId
      );
      activeModel = result.usedModel;
      const response = result.response;

      const choice = response.choices?.[0]?.message;
      if (!choice) {
        throw new ServiceUnavailableException({
          code: "ASSISTANT_EMPTY_RESPONSE",
          message: "No se obtuvo respuesta del asistente en este momento. Inténtalo de nuevo."
        });
      }

      if (choice.tool_calls && choice.tool_calls.length > 0) {
        conversation.push({
          role: "assistant",
          content: choice.content ?? null,
          tool_calls: choice.tool_calls
        });

        for (const call of choice.tool_calls) {
          toolCallsExecuted += 1;
          const toolResult = await this.executeTool(call, collectedCards);
          conversation.push({
            role: "tool",
            tool_call_id: call.id,
            content: JSON.stringify(toolResult)
          });
        }
        continue;
      }

      const parsed = this.parseStructuredReply(choice.content ?? "");
      const cards = deduplicateCards(collectedCards);
      const live = getLibraryLiveStatus();

      logger.info(
        {
          correlationId,
          model: response.model ?? activeModel,
          toolCallsExecuted,
          cardCount: cards.length,
          durationMs: Date.now() - startedAt
        },
        "BiblioGuía UAM reply completed"
      );

      return {
        reply: parsed.reply,
        cards,
        followUps: parsed.followUps,
        meta: {
          model: response.model ?? activeModel,
          groundedSources: cards.length,
          liveClockManagua: live.currentTimeManagua,
          isOpenNow: live.isOpen
        }
      };
    }

    throw new ServiceUnavailableException({
      code: "ASSISTANT_TOOL_LIMIT",
      message:
        "La consulta requirió demasiados pasos de búsqueda. Intenta dividirla o formularla de forma más directa."
    });
  }

  private async callOpenAiWithFallback(
    baseUrl: string,
    apiKey: string,
    model: string,
    allowAutomaticFallback: boolean,
    messages: OpenAiChatMessage[],
    correlationId: string
  ): Promise<{ usedModel: string; response: OpenAiCompletionResponse }> {
    const firstAttempt = await this.callOpenAiOnce(baseUrl, apiKey, model, messages, correlationId);
    if (firstAttempt.ok) {
      return { usedModel: model, response: firstAttempt.data };
    }

    if (
      allowAutomaticFallback &&
      model !== DEFAULT_FALLBACK_MODEL &&
      firstAttempt.modelUnavailable
    ) {
      logger.warn(
        { correlationId, primaryModel: model, fallbackModel: DEFAULT_FALLBACK_MODEL },
        "Primary OpenAI model unavailable for this key; switching to fallback flagship model"
      );
      const fallbackAttempt = await this.callOpenAiOnce(
        baseUrl,
        apiKey,
        DEFAULT_FALLBACK_MODEL,
        messages,
        correlationId
      );
      if (fallbackAttempt.ok) {
        return { usedModel: DEFAULT_FALLBACK_MODEL, response: fallbackAttempt.data };
      }
      this.throwUpstreamError(fallbackAttempt.status);
    }

    this.throwUpstreamError(firstAttempt.status);
  }

  private throwUpstreamError(status: number): never {
    if (status === 429) {
      throw new HttpException(
        {
          code: "ASSISTANT_RATE_LIMITED",
          message:
            "El asistente alcanzó su límite temporal de consultas. Espera un momento o usa el buscador del portal."
        },
        HttpStatus.TOO_MANY_REQUESTS
      );
    }

    throw new ServiceUnavailableException({
      code: "ASSISTANT_UPSTREAM_UNAVAILABLE",
      message:
        "BiblioGuía UAM no está disponible en este momento. Puedes continuar usando el buscador y los recursos del portal."
    });
  }

  private async callOpenAiOnce(
    baseUrl: string,
    apiKey: string,
    model: string,
    messages: OpenAiChatMessage[],
    correlationId: string
  ): Promise<
    | { ok: true; data: OpenAiCompletionResponse }
    | { ok: false; status: number; modelUnavailable: boolean }
  > {
    const reasoning = isReasoningModel(model);
    const payload: Record<string, unknown> = {
      model,
      messages,
      tools: OPENAI_TOOLS,
      tool_choice: "auto",
      response_format: RESPONSE_SCHEMA,
      max_completion_tokens: reasoning ? 2400 : 1200
    };

    if (reasoning) {
      payload.reasoning_effort = resolveReasoningEffort();
    } else {
      payload.temperature = 0.3;
    }

    let response: Response;
    try {
      response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(45_000)
      });
    } catch (error: unknown) {
      logger.warn(
        {
          correlationId,
          model,
          reason: error instanceof Error ? error.name : "network_error"
        },
        "OpenAI upstream request failed"
      );
      throw new ServiceUnavailableException({
        code: "ASSISTANT_UPSTREAM_TIMEOUT",
        message: "El asistente tardó demasiado en responder. Inténtalo nuevamente en unos segundos."
      });
    }

    if (!response.ok) {
      let errorCode = "";
      try {
        const errBody = (await response.json()) as OpenAiErrorBody;
        errorCode = errBody.error?.code ?? errBody.error?.type ?? "";
      } catch {
        // Ignore unparseable error body
      }
      logger.warn(
        { correlationId, model, upstreamStatus: response.status, errorCode },
        "OpenAI upstream returned non-OK status"
      );

      const modelUnavailable =
        response.status === 404 ||
        errorCode === "model_not_found" ||
        (response.status === 400 && errorCode === "invalid_request_error");

      return { ok: false, status: response.status, modelUnavailable };
    }

    return { ok: true, data: (await response.json()) as OpenAiCompletionResponse };
  }

  private parseStructuredReply(raw: string): { reply: string; followUps: string[] } {
    try {
      const parsed = JSON.parse(raw) as { reply?: unknown; followUps?: unknown };
      const reply =
        typeof parsed.reply === "string" && parsed.reply.trim().length > 0
          ? parsed.reply.trim()
          : "No pude redactar una respuesta clara para esa consulta. ¿Puedes darme un poco más de contexto?";
      const followUps = Array.isArray(parsed.followUps)
        ? parsed.followUps
            .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
            .map((item) => item.trim().slice(0, 72))
            .slice(0, 3)
        : [];
      return {
        reply,
        followUps:
          followUps.length >= 2
            ? followUps
            : ["Ver bases de datos por área", "Consultar horarios de Biblioteca"]
      };
    } catch {
      return {
        reply: raw.trim() || "No se pudo procesar la respuesta. Intenta reformular tu pregunta.",
        followUps: ["Buscar tesis en BiblioUAM", "Ver bases de acceso abierto"]
      };
    }
  }

  private async executeTool(
    call: OpenAiToolCall,
    collectedCards: AssistantCard[]
  ): Promise<Record<string, unknown>> {
    let args: Record<string, unknown> = {};
    try {
      args = JSON.parse(call.function.arguments || "{}") as Record<string, unknown>;
    } catch {
      return { error: "Argumentos inválidos" };
    }

    switch (call.function.name) {
      case "search_portal_and_theses": {
        const query = typeof args.query === "string" ? args.query.trim().slice(0, 120) : "";
        const onlyTheses = Boolean(args.onlyTheses);
        const parsedMaterial = materialTypeSchema.safeParse(args.materialType);
        const materialType: MaterialType | undefined = parsedMaterial.success
          ? parsedMaterial.data
          : undefined;
        const faculty = typeof args.faculty === "string" ? args.faculty.trim().slice(0, 80) : "";
        const yearFrom =
          typeof args.yearFrom === "number" && Number.isInteger(args.yearFrom)
            ? args.yearFrom
            : undefined;
        if (query.length < 2 && !faculty && !materialType) {
          return { found: 0, note: "Consulta demasiado corta." };
        }
        return this.runPortalSearch(
          query,
          onlyTheses,
          materialType,
          faculty,
          yearFrom,
          collectedCards
        );
      }

      case "get_thesis_details": {
        const slug = typeof args.slug === "string" ? args.slug.trim().slice(0, 160) : "";
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          return { error: "Slug inválido." };
        }
        return this.runThesisDetails(slug, collectedCards);
      }

      case "recommend_databases": {
        const topicOrArea =
          typeof args.topicOrArea === "string" ? args.topicOrArea.trim().slice(0, 120) : "";
        const accessType =
          args.accessType === "open" || args.accessType === "subscription"
            ? args.accessType
            : "all";
        const matches = matchDatabases(topicOrArea, accessType, 5);

        for (const db of matches) {
          const card: AssistantCard = {
            type: "resource",
            title: db.name,
            subtitle: `${db.area} · ${db.description}`,
            badge: db.accessType === "subscription" ? "Suscripción · Sesión UAM" : "Acceso abierto",
            href: db.href,
            external: db.external,
            ...(db.externalHost ? { externalHost: db.externalHost } : {}),
            ...(db.requiresAuth ? { requiresAuth: true } : {})
          };
          collectedCards.push(card);
        }

        return {
          totalMatched: matches.length,
          databases: matches.map((db) => ({
            name: db.name,
            area: db.area,
            accessType: db.accessType,
            requiresInstitutionalLogin: Boolean(db.requiresAuth),
            description: db.description
          })),
          directoryHint:
            "Todas las 41 bases abiertas están en /busqueda y las 6 por suscripción en /#bases-de-datos."
        };
      }

      case "get_library_status_and_service": {
        const topic = typeof args.topic === "string" ? args.topic.trim().slice(0, 80) : "general";
        const guidance = getServiceGuidance(topic);
        collectedCards.push(...guidance.cards);
        return {
          summary: guidance.summary,
          cardsAttached: guidance.cards.length
        };
      }

      case "create_academic_snippet": {
        const kind =
          args.kind === "boolean_query" || args.kind === "research_strategy" ? args.kind : "apa7";
        const defaultLabel =
          kind === "apa7"
            ? "Referencia en APA 7.ª ed."
            : kind === "boolean_query"
              ? "Ecuación de búsqueda booleana"
              : "Estrategia de búsqueda sugerida";
        const label =
          typeof args.label === "string" && args.label.trim()
            ? args.label.trim().slice(0, 80)
            : defaultLabel;
        const code = typeof args.code === "string" ? args.code.trim().slice(0, 1200) : "";
        const kohaQuery =
          typeof args.kohaQuery === "string" ? args.kohaQuery.trim().slice(0, 120) : "";

        if (!code) {
          return { error: "Contenido vacío para tarjeta." };
        }

        const snippetCard: AssistantCard = {
          type: "snippet",
          kind,
          label,
          code,
          ...(kind === "boolean_query" && kohaQuery
            ? {
                tryUrl: `${LIBRARY_CONTACT.kohaSearchBaseUrl}${encodeURIComponent(kohaQuery)}`,
                tryLabel: "Probar en Catálogo Koha"
              }
            : {})
        };
        collectedCards.push(snippetCard);
        return { created: true, kind, label };
      }

      default:
        return { error: "Herramienta desconocida" };
    }
  }

  private async runThesisDetails(
    slug: string,
    collectedCards: AssistantCard[]
  ): Promise<Record<string, unknown>> {
    try {
      const thesis = await this.prisma.thesisReference.findFirst({
        where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
      });
      if (!thesis) {
        return { found: false, note: "No se encontró una tesis publicada con ese identificador." };
      }

      const authorsLabel = thesis.authors.length
        ? thesis.authors.join(", ")
        : "Universidad Americana (UAM)";
      const materialLabel = materialLabels[thesis.materialType];
      collectedCards.push({
        type: "resource",
        title: thesis.title,
        subtitle: `${thesis.faculty} · ${thesis.year} · ${authorsLabel}`,
        badge: `BiblioUAM · ${materialLabel}`,
        href: `/bibliouam/${thesis.slug}`,
        external: false
      });

      return {
        found: true,
        slug: thesis.slug,
        title: thesis.title,
        materialType: thesis.materialType,
        materialLabel,
        authors: thesis.authors,
        faculty: thesis.faculty,
        year: thesis.year,
        keywords: thesis.keywords,
        abstract: thesis.abstract,
        portalPath: `/bibliouam/${thesis.slug}`,
        hasProtectedPdf: Boolean(thesis.documentKey)
      };
    } catch {
      return {
        databaseTemporarilyUnavailable: true,
        note: "No fue posible leer la ficha completa en este momento."
      };
    }
  }

  private async runPortalSearch(
    query: string,
    onlyTheses: boolean,
    materialType: MaterialType | undefined,
    faculty: string,
    yearFrom: number | undefined,
    collectedCards: AssistantCard[]
  ): Promise<Record<string, unknown>> {
    const terms = extractSearchTerms(query);
    const searchClauses = (terms.length > 0 ? terms : [query]).filter((t) => t.length >= 2);

    const matchedOfficialNews = !onlyTheses
      ? VERIFIED_OFFICIAL_NEWS.filter((item) => {
          const hay = normalizeText(`${item.title} ${item.summary}`);
          return searchClauses.some((term) => hay.includes(term));
        }).slice(0, 2)
      : [];

    try {
      const thesisOrClauses = searchClauses.flatMap((term) => [
        { title: { contains: term, mode: "insensitive" as const } },
        { abstract: { contains: term, mode: "insensitive" as const } },
        { faculty: { contains: term, mode: "insensitive" as const } },
        { keywords: { has: term } }
      ]);

      const rawTheses = await this.prisma.thesisReference.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          ...(materialType ? { materialType } : {}),
          ...(faculty ? { faculty: { contains: faculty, mode: "insensitive" as const } } : {}),
          ...(yearFrom ? { year: { gte: yearFrom } } : {}),
          ...(thesisOrClauses.length > 0 ? { OR: thesisOrClauses } : {})
        },
        orderBy: [{ year: "desc" }, { title: "asc" }],
        take: 14
      });

      // Rank collection items by how many query terms match title/faculty/keywords/abstract
      const rankedTheses = rawTheses
        .map((item) => {
          const titleNorm = normalizeText(item.title);
          const facultyNorm = normalizeText(item.faculty);
          const abstractNorm = normalizeText(item.abstract);
          const keywordsNorm = normalizeText(item.keywords.join(" "));
          let score = 0;
          for (const term of searchClauses) {
            if (titleNorm.includes(term)) score += 5;
            if (keywordsNorm.includes(term)) score += 4;
            if (facultyNorm.includes(term)) score += 3;
            if (abstractNorm.includes(term)) score += 2;
          }
          return { item, score };
        })
        .sort((a, b) => b.score - a.score || b.item.year - a.item.year)
        .slice(0, 4)
        .map((entry) => entry.item);

      for (const item of rankedTheses) {
        const authorsLabel = item.authors.length ? item.authors.slice(0, 2).join(", ") : "UAM";
        const label = materialLabels[item.materialType];
        collectedCards.push({
          type: "resource",
          title: item.title,
          subtitle: `${item.faculty} · ${item.year} · ${authorsLabel}`,
          badge: `BiblioUAM · ${label}`,
          href: `/bibliouam/${item.slug}`,
          external: false
        });
      }

      if (onlyTheses) {
        if (rankedTheses.length === 0) {
          collectedCards.push({
            type: "resource",
            title: "Explorar catálogo BiblioUAM",
            subtitle: "Filtra tesis, libros y revistas por área y año.",
            badge: "BiblioUAM",
            href: "/bibliouam",
            external: false
          });
          collectedCards.push({
            type: "resource",
            title: "Repositorio Institucional (Acervo UAM)",
            subtitle: "Acceso público directo al repositorio completo de la UAM.",
            badge: "Público · Externo",
            href: LIBRARY_CONTACT.repositoryUrl,
            external: true,
            externalHost: "acervo.uam.edu.ni"
          });
        }
        return {
          foundTheses: rankedTheses.length,
          searchedTerms: searchClauses,
          theses: rankedTheses.map((t) => ({
            slug: t.slug,
            title: t.title,
            materialType: t.materialType,
            materialLabel: materialLabels[t.materialType],
            faculty: t.faculty,
            year: t.year,
            authors: t.authors,
            abstract: t.abstract.slice(0, 260),
            path: `/bibliouam/${t.slug}`
          }))
        };
      }

      const [news, events, faqs] = await Promise.all([
        this.prisma.newsArticle.findMany({
          where: {
            status: "PUBLISHED",
            isDevelopmentSeed: false,
            OR: searchClauses.flatMap((term) => [
              { title: { contains: term, mode: "insensitive" as const } },
              { excerpt: { contains: term, mode: "insensitive" as const } }
            ])
          },
          orderBy: { publishedAt: "desc" },
          take: 2
        }),
        this.prisma.event.findMany({
          where: {
            status: "PUBLISHED",
            isDevelopmentSeed: false,
            OR: searchClauses.flatMap((term) => [
              { title: { contains: term, mode: "insensitive" as const } },
              { summary: { contains: term, mode: "insensitive" as const } }
            ])
          },
          orderBy: { startsAt: "asc" },
          take: 2
        }),
        this.prisma.faqEntry.findMany({
          where: {
            status: "PUBLISHED",
            isDevelopmentSeed: false,
            OR: searchClauses.flatMap((term) => [
              { question: { contains: term, mode: "insensitive" as const } },
              { answer: { contains: term, mode: "insensitive" as const } }
            ])
          },
          take: 2
        })
      ]);

      for (const article of news) {
        collectedCards.push({
          type: "resource",
          title: article.title,
          subtitle: article.excerpt.slice(0, 120),
          badge: "Noticia UAM",
          href: `/noticias/${article.slug}`,
          external: false
        });
      }

      for (const officialItem of matchedOfficialNews) {
        collectedCards.push({
          type: "resource",
          title: officialItem.title,
          subtitle: officialItem.summary,
          badge: "Noticia oficial · Externo",
          href: officialItem.href,
          external: true,
          externalHost: officialItem.host
        });
      }

      for (const ev of events) {
        collectedCards.push({
          type: "resource",
          title: ev.title,
          subtitle: ev.summary.slice(0, 120),
          badge: "Evento",
          href: `/eventos/${ev.slug}`,
          external: false
        });
      }

      return {
        foundTheses: rankedTheses.length,
        foundNews: news.length + matchedOfficialNews.length,
        foundEvents: events.length,
        foundFaqs: faqs.length,
        searchedTerms: searchClauses,
        theses: rankedTheses.map((t) => ({
          slug: t.slug,
          title: t.title,
          faculty: t.faculty,
          year: t.year,
          authors: t.authors,
          path: `/bibliouam/${t.slug}`
        })),
        news: [
          ...news.map((n) => ({ title: n.title, excerpt: n.excerpt.slice(0, 160) })),
          ...matchedOfficialNews.map((n) => ({ title: n.title, excerpt: n.summary }))
        ],
        events: events.map((e) => ({ title: e.title, summary: e.summary.slice(0, 160) })),
        faqs: faqs.map((f) => ({ question: f.question, answer: f.answer.slice(0, 220) }))
      };
    } catch {
      for (const officialItem of matchedOfficialNews) {
        collectedCards.push({
          type: "resource",
          title: officialItem.title,
          subtitle: officialItem.summary,
          badge: "Noticia oficial · Externo",
          href: officialItem.href,
          external: true,
          externalHost: officialItem.host
        });
      }
      return {
        databaseTemporarilyUnavailable: true,
        foundOfficialNews: matchedOfficialNews.length,
        officialNews: matchedOfficialNews,
        note: "El catálogo de base de datos local no respondió en este momento; sugiere /bibliouam, /buscar o Acervo UAM sin inventar registros."
      };
    }
  }
}
