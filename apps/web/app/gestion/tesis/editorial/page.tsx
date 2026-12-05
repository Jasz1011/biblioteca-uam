import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  ApiClientError,
  editorialListQuerySchema,
  type EditorialDetail,
  type EditorialList
} from "@biblioteca-uam/contracts";
import { apiData } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { editorialEnabled } from "@/lib/editorial-access";
import { EditorialDesk } from "./editorial-desk";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Gestión editorial BiblioUAM",
  robots: { index: false, follow: false }
};

type Params = Record<string, string | string[] | undefined>;
const root = "/gestion/tesis/editorial";

export default async function EditorialPage({ searchParams }: { searchParams: Promise<Params> }) {
  if (!editorialEnabled((await headers()).get("host") ?? "")) notFound();
  const raw = await searchParams;
  const q = editorialListQuerySchema.shape.q.safeParse(raw.q);
  const state = editorialListQuerySchema.shape.state.safeParse(raw.state);
  const page = editorialListQuerySchema.shape.page.safeParse(raw.page);
  const params = new URLSearchParams();
  if (q.success && q.data?.trim()) params.set("q", q.data.trim());
  if (state.success && state.data) params.set("state", state.data);
  if (page.success && page.data > 1) params.set("page", String(page.data));
  const id =
    typeof raw.ficha === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.ficha)
      ? raw.ficha
      : null;
  const returnPath = new URLSearchParams(params);
  if (id) returnPath.set("ficha", id);
  if (raw.nueva === "1") returnPath.set("nueva", "1");
  const returnTo = encodeURIComponent(root + (returnPath.size ? `?${returnPath}` : ""));
  const access = await (async () => {
    try {
      const session = await getSession();
      if (!session) return { status: "anonymous" as const };
      const init = {
        headers: { Authorization: `Bearer ${session.accessToken}` },
        redirect: "error" as const
      };
      const list = await apiData<EditorialList>(`/editorial?${params}`, init);
      if (list.subject !== session.sub) return { status: "unavailable" as const };
      const current = id ?? (raw.nueva !== "1" ? list.records[0]?.id : undefined);
      const ficha = current
        ? await apiData<EditorialDetail>(`/editorial/${current}`, init).catch((error: unknown) => {
            if (error instanceof ApiClientError && error.status === 404) return null;
            throw error;
          })
        : null;
      return { status: "ready" as const, list, ficha };
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401)
        return { status: "anonymous" as const };
      if (error instanceof ApiClientError && error.status === 403)
        return { status: "forbidden" as const };
      return { status: "unavailable" as const };
    }
  })();
  if (access.status === "anonymous") redirect(`/api/auth/login?returnTo=${returnTo}`);
  if (access.status === "forbidden")
    redirect(`/acceso?estado=solo-personal-bibliotecario&returnTo=${returnTo}`);
  if (access.status !== "ready")
    redirect(`/acceso?estado=servicio-no-disponible&returnTo=${returnTo}`);
  return (
    <EditorialDesk
      list={access.list}
      entry={access.ficha}
      creating={raw.nueva === "1"}
      search={params.toString()}
    />
  );
}
