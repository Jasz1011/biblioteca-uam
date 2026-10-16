import { Inject, Injectable } from "@nestjs/common";
import type { PrismaClient } from "@biblioteca-uam/database";
import { PRISMA } from "../../database.module.js";

const MANAGUA_UTC_OFFSET_MS = 6 * 60 * 60 * 1_000;
const MAX_KIOSK_ITEMS = 100;

export type OperationsDataMode = "development-seed" | "live" | "mixed";

export interface OperationsMeta {
  dataMode: OperationsDataMode;
  generatedAt: string;
}

export interface OperationsEnvelope<T> {
  meta: OperationsMeta;
  data: T;
}

interface DataOrigin {
  isDevelopmentSeed: boolean;
}

export interface OperationsPagination {
  page: number;
  pageSize: number;
}

export function dataModeFromOrigins(
  origins: readonly DataOrigin[],
  emptyMode: Exclude<OperationsDataMode, "mixed"> = "live"
): OperationsDataMode {
  const hasDevelopmentSeed = origins.some((origin) => origin.isDevelopmentSeed);
  const hasLiveData = origins.some((origin) => !origin.isDevelopmentSeed);
  if (hasDevelopmentSeed && hasLiveData) return "mixed";
  if (hasDevelopmentSeed) return "development-seed";
  if (!hasLiveData) return emptyMode;
  return "live";
}

export function managuaDayBounds(now: Date): { start: Date; end: Date } {
  const managuaClock = new Date(now.getTime() - MANAGUA_UTC_OFFSET_MS);
  const start = new Date(
    Date.UTC(
      managuaClock.getUTCFullYear(),
      managuaClock.getUTCMonth(),
      managuaClock.getUTCDate(),
      6
    )
  );
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1_000) };
}

function protectedDisplayLabel(displayLabel?: string | null): string {
  return displayLabel ?? "Referencia protegida";
}

@Injectable()
export class AdminOperationsService {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  async overview(): Promise<OperationsEnvelope<Record<string, unknown>>> {
    const generatedAt = new Date();
    const { start, end } = managuaDayBounds(generatedAt);
    const today = { gte: start, lt: end };
    const visibility = this.visibilityFilter();
    const [
      visitsToday,
      portalSessionsToday,
      accessIntentsToday,
      recentVisits,
      recentDigitalAccess,
      onlineKiosks,
      attentionKiosks,
      offlineKiosks,
      visitOrigins,
      digitalOrigins,
      kioskOrigins
    ] = await Promise.all([
      this.prisma.visit.count({ where: { ...visibility, occurredAt: today } }),
      this.prisma.digitalAccessEvent.count({
        where: { ...visibility, kind: "LOGIN_SUCCESS", occurredAt: today }
      }),
      this.prisma.digitalAccessEvent.count({
        where: { ...visibility, kind: "ACCESS_INITIATED", occurredAt: today }
      }),
      this.prisma.visit.findMany({
        where: visibility,
        orderBy: { occurredAt: "desc" },
        take: 8,
        include: {
          identityRef: { select: { displayLabel: true } },
          kioskDevice: { select: { name: true } }
        }
      }),
      this.prisma.digitalAccessEvent.findMany({
        where: visibility,
        orderBy: { occurredAt: "desc" },
        take: 8,
        include: { identityRef: { select: { displayLabel: true } } }
      }),
      this.prisma.kioskDevice.count({ where: { ...visibility, status: "ONLINE" } }),
      this.prisma.kioskDevice.count({ where: { ...visibility, status: "ATTENTION" } }),
      this.prisma.kioskDevice.count({ where: { ...visibility, status: "OFFLINE" } }),
      this.prisma.visit.findMany({
        where: visibility,
        distinct: ["isDevelopmentSeed"],
        select: { isDevelopmentSeed: true }
      }),
      this.prisma.digitalAccessEvent.findMany({
        where: visibility,
        distinct: ["isDevelopmentSeed"],
        select: { isDevelopmentSeed: true }
      }),
      this.prisma.kioskDevice.findMany({
        where: visibility,
        distinct: ["isDevelopmentSeed"],
        select: { isDevelopmentSeed: true }
      })
    ]);
    const kioskTotal = onlineKiosks + attentionKiosks + offlineKiosks;

    return this.envelope(
      {
        metrics: {
          visitsToday,
          portalSessionsToday,
          accessIntentsToday,
          pendingCirculationRequests: null
        },
        recentVisits: recentVisits.map((visit) => ({
          id: visit.id,
          displayLabel: protectedDisplayLabel(visit.identityRef?.displayLabel),
          kioskName: visit.kioskDevice.name,
          method: visit.method,
          result: visit.result,
          occurredAt: visit.occurredAt.toISOString()
        })),
        recentDigitalAccess: recentDigitalAccess.map((event) => ({
          id: event.id,
          displayLabel: protectedDisplayLabel(event.identityRef?.displayLabel),
          kind: event.kind,
          destinationLabel: event.destinationLabel,
          destinationCategory: event.destinationCategory,
          outcome: event.outcome,
          occurredAt: event.occurredAt.toISOString()
        })),
        requestSummary: { pending: null, approved: null, rejected: null },
        circulationIntegrationStatus: {
          code: "not-configured",
          label: "Integración Koha pendiente"
        },
        kioskSummary: {
          online: onlineKiosks,
          attention: attentionKiosks,
          offline: offlineKiosks,
          total: kioskTotal
        }
      },
      [...visitOrigins, ...digitalOrigins, ...kioskOrigins],
      generatedAt
    );
  }

  async visits(
    pagination: OperationsPagination = { page: 1, pageSize: 50 }
  ): Promise<OperationsEnvelope<Record<string, unknown>>> {
    const generatedAt = new Date();
    const { start, end } = managuaDayBounds(generatedAt);
    const today = { gte: start, lt: end };
    const visibility = this.visibilityFilter();
    const [items, total, todayCount, verified, manualReview, origins] = await Promise.all([
      this.prisma.visit.findMany({
        where: visibility,
        orderBy: { occurredAt: "desc" },
        skip: (pagination.page - 1) * pagination.pageSize,
        take: pagination.pageSize,
        include: {
          identityRef: { select: { displayLabel: true } },
          kioskDevice: { select: { name: true } }
        }
      }),
      this.prisma.visit.count({ where: visibility }),
      this.prisma.visit.count({ where: { ...visibility, occurredAt: today } }),
      this.prisma.visit.count({
        where: { ...visibility, occurredAt: today, result: "VERIFIED" }
      }),
      this.prisma.visit.count({
        where: { ...visibility, occurredAt: today, result: "MANUAL_REVIEW" }
      }),
      this.prisma.visit.findMany({
        where: visibility,
        distinct: ["isDevelopmentSeed"],
        select: { isDevelopmentSeed: true }
      })
    ]);

    return this.envelope(
      {
        items: items.map((visit) => ({
          id: visit.id,
          displayLabel: protectedDisplayLabel(visit.identityRef?.displayLabel),
          kioskName: visit.kioskDevice.name,
          method: visit.method,
          result: visit.result,
          occurredAt: visit.occurredAt.toISOString()
        })),
        summary: { today: todayCount, verified, manualReview },
        total,
        page: pagination.page,
        pageSize: pagination.pageSize
      },
      origins,
      generatedAt
    );
  }

  async digitalAccess(
    pagination: OperationsPagination = { page: 1, pageSize: 50 }
  ): Promise<OperationsEnvelope<Record<string, unknown>>> {
    const generatedAt = new Date();
    const { start, end } = managuaDayBounds(generatedAt);
    const today = { gte: start, lt: end };
    const visibility = this.visibilityFilter();
    const [items, total, sessionsToday, accessIntentsToday, origins] = await Promise.all([
      this.prisma.digitalAccessEvent.findMany({
        where: visibility,
        orderBy: { occurredAt: "desc" },
        skip: (pagination.page - 1) * pagination.pageSize,
        take: pagination.pageSize,
        include: { identityRef: { select: { displayLabel: true } } }
      }),
      this.prisma.digitalAccessEvent.count({ where: visibility }),
      this.prisma.digitalAccessEvent.count({
        where: { ...visibility, kind: "LOGIN_SUCCESS", occurredAt: today }
      }),
      this.prisma.digitalAccessEvent.count({
        where: { ...visibility, kind: "ACCESS_INITIATED", occurredAt: today }
      }),
      this.prisma.digitalAccessEvent.findMany({
        where: visibility,
        distinct: ["isDevelopmentSeed"],
        select: { isDevelopmentSeed: true }
      })
    ]);

    return this.envelope(
      {
        items: items.map((event) => ({
          id: event.id,
          displayLabel: protectedDisplayLabel(event.identityRef?.displayLabel),
          kind: event.kind,
          destinationLabel: event.destinationLabel,
          destinationCategory: event.destinationCategory,
          outcome: event.outcome,
          occurredAt: event.occurredAt.toISOString()
        })),
        summary: { sessionsToday, accessIntentsToday },
        total,
        page: pagination.page,
        pageSize: pagination.pageSize
      },
      origins,
      generatedAt
    );
  }

  circulationRequests(): OperationsEnvelope<Record<string, unknown>> {
    const generatedAt = new Date();
    const dataMode =
      process.env.APP_ENV === "development" || process.env.APP_ENV === "test"
        ? "development-seed"
        : "live";
    return {
      meta: { dataMode, generatedAt: generatedAt.toISOString() },
      data: {
        items: [],
        summary: { pending: null, approved: null, rejected: null },
        total: 0,
        integrationStatus: {
          code: "not-configured",
          label: "Integración Koha pendiente"
        }
      }
    };
  }

  async kiosks(): Promise<OperationsEnvelope<Record<string, unknown>>> {
    const generatedAt = new Date();
    const visibility = this.visibilityFilter();
    const [items, total, online, attention, offline, origins] = await Promise.all([
      this.prisma.kioskDevice.findMany({
        where: visibility,
        orderBy: [{ status: "asc" }, { name: "asc" }],
        take: MAX_KIOSK_ITEMS
      }),
      this.prisma.kioskDevice.count({ where: visibility }),
      this.prisma.kioskDevice.count({ where: { ...visibility, status: "ONLINE" } }),
      this.prisma.kioskDevice.count({ where: { ...visibility, status: "ATTENTION" } }),
      this.prisma.kioskDevice.count({ where: { ...visibility, status: "OFFLINE" } }),
      this.prisma.kioskDevice.findMany({
        where: visibility,
        distinct: ["isDevelopmentSeed"],
        select: { isDevelopmentSeed: true }
      })
    ]);

    return this.envelope(
      {
        items: items.map((kiosk) => ({
          id: kiosk.id,
          code: kiosk.code,
          name: kiosk.name,
          location: kiosk.location,
          status: kiosk.status,
          lastSeenAt: kiosk.lastSeenAt?.toISOString() ?? null
        })),
        summary: { online, attention, offline, total },
        total
      },
      origins,
      generatedAt
    );
  }

  private envelope<T>(
    data: T,
    origins: readonly DataOrigin[],
    generatedAt: Date
  ): OperationsEnvelope<T> {
    return {
      meta: {
        dataMode: dataModeFromOrigins(origins, this.emptyDataMode()),
        generatedAt: generatedAt.toISOString()
      },
      data
    };
  }

  private visibilityFilter(): { isDevelopmentSeed?: false } {
    const appEnvironment = process.env.APP_ENV;
    return appEnvironment === "development" || appEnvironment === "test"
      ? {}
      : { isDevelopmentSeed: false };
  }

  private emptyDataMode(): Exclude<OperationsDataMode, "mixed"> {
    const appEnvironment = process.env.APP_ENV;
    return appEnvironment === "development" || appEnvironment === "test"
      ? "development-seed"
      : "live";
  }
}
