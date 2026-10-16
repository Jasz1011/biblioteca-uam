import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the public home is usable without authentication", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Biblioteca Pablo Antonio Cuadra"
  );
  await expect(page.getByRole("link", { name: "Buscar en el portal" })).toBeVisible();
  await expect(page).not.toHaveURL(/login|keycloak/);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test("keyboard users can reach the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido principal" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#contenido")).toBeInViewport();
});

test("the homepage keeps the approved calendar treatment", async ({ page }) => {
  await page.goto("/");

  const calendar = page.locator(".calendar-link-v3");
  await expect(calendar).toHaveAttribute("href", "/eventos");
  await expect(calendar.locator(".calendar-link-v3__grid > span")).toHaveCount(20);
  await expect(calendar.locator(".calendar-link-v3__grid > .is-active")).toHaveCount(2);
  await expect(calendar.getByText("Calendario de eventos")).toBeVisible();
});

test("the discovery controls work with pointer and keyboard", async ({ page }) => {
  await page.goto("/");

  const search = page.getByRole("searchbox");
  await page.getByRole("button", { name: /recursos digitales/i }).click();
  await expect(search).toHaveAttribute("placeholder", "Base de datos, revista o colección");
  await page.keyboard.press("/");
  await expect(search).toBeFocused();

  const scheduleTab = page.getByRole("tab", { name: /horario/i });
  await scheduleTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: /reserva de salas/i })).toHaveAttribute(
    "aria-selected",
    "true"
  );
  await expect(
    page.getByRole("heading", { level: 3, name: "Reserva de sala Rubén Darío" })
  ).toBeVisible();
});

test("the database carousel exposes verified links and works with pointer and keyboard", async ({
  page
}, testInfo) => {
  await page.goto("/");

  const carousel = page.getByRole("region", {
    name: "Carrusel de bases de datos por suscripción"
  });
  const officialLinks = [
    ["vLex", "https://vlex.com/"],
    ["DIGITALIA", "https://www.digitaliapublishing.com/"],
    ["eLibro", "https://www.elibro.com/"],
    ["EBSCOhost", "https://search.ebscohost.com/"],
    ["eBooks 7/24", "https://www.ebooks7-24.com/"],
    ["AccessMedicina", "https://accessmedicina.mhmedical.com/"]
  ] as const;

  for (const [name, href] of officialLinks) {
    await expect(
      carousel.getByRole("link", {
        name: `${name}: abrir sitio oficial en una pestaña nueva`,
        exact: true
      })
    ).toHaveAttribute("href", href);
  }

  await expect(
    carousel.getByRole("link", { name: "Acceso institucional UAM", exact: true })
  ).toHaveAttribute("href", "https://biblioteca.uam.edu.ni/intranet/");

  const status = carousel.locator(".database-carousel__status strong");
  await expect(carousel).toHaveAttribute("data-autoplay", "true");

  if (testInfo.project.name === "chromium-desktop") {
    const initialDatabase = await status.textContent();
    await expect.poll(() => status.textContent(), { timeout: 8_000 }).not.toBe(initialDatabase);
  }

  await carousel.getByRole("button", { name: "Pausar avance automático" }).click();
  await expect(carousel).toHaveAttribute("data-autoplay", "false");
  await expect(carousel.getByRole("button", { name: "Reanudar avance automático" })).toBeVisible();

  await carousel.getByRole("button", { name: "Mostrar vLex" }).click();
  await expect(status).toHaveText("vLex");

  const nextButton = carousel.getByRole("button", { name: "Ver base de datos siguiente" });
  await nextButton.click();
  await expect(status).toHaveText("DIGITALIA");

  const track = carousel.locator(".database-carousel__track");
  await track.focus();
  await page.keyboard.press("End");
  await expect(status).toHaveText("AccessMedicina");
  await expect(nextButton).toBeDisabled();

  await carousel.getByRole("button", { name: "Mostrar eLibro" }).click();
  await expect(status).toHaveText("eLibro");
});

test("search exposes an explicit empty state", async ({ page }) => {
  await page.goto("/buscar?q=resultado-improbable-xyz");
  await expect(page.getByText("No encontramos esa sección")).toBeVisible();
});

test("the redesigned institutional sections expose verified public content", async ({ page }) => {
  test.setTimeout(90_000);

  const routes = [
    ["/biblioteca", "Biblioteca Pablo Antonio Cuadra"],
    ["/modelo-y-reglamento", "Modelo y reglamento"],
    ["/servicios", "Servicios para estudiar, investigar y crear"],
    ["/recursos", "Recursos para cada forma de investigar"],
    ["/busqueda", "Conocimiento que podés consultar libremente"],
    ["/material-bibliografico", "Bases de datos para profundizar tu investigación"],
    ["/bibliodrive", "BiblioDrive"],
    ["/boletines-y-estadisticas", "Boletines y estadísticas"],
    ["/catalogo", "Catálogo bibliográfico"],
    ["/preguntas-frecuentes", "Respuestas para usar mejor la Biblioteca"]
  ] as const;

  for (const [path, heading] of routes) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(
      /autoría ficticia|contenido de desarrollo|contenido demostrativo/i
    );
  }
});

test("frequent questions use a native, keyboard-accessible disclosure", async ({ page }) => {
  await page.goto("/preguntas-frecuentes");

  const firstQuestion = page.locator("details").first();
  await expect(firstQuestion).not.toHaveAttribute("open", "");
  await firstQuestion.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(firstQuestion).toHaveAttribute("open", "");
});

test("representative redesigned sections pass automated accessibility checks", async ({ page }) => {
  test.setTimeout(90_000);

  for (const path of [
    "/biblioteca",
    "/servicios",
    "/material-bibliografico",
    "/preguntas-frecuentes"
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `Violaciones de accesibilidad en ${path}`).toEqual([]);
  }
});

test("local OIDC grants the editor access to the protected backoffice", async ({
  page
}, testInfo) => {
  const portalOrigin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
  await page.goto(`${portalOrigin}/admin`);
  await expect(page).toHaveURL(/localhost:8080\/realms\/biblioteca-uam/);

  await page.locator("#username").fill("editor@biblioteca.local");
  await page.locator("#password").fill("Biblioteca-Desarrollo-2026");
  await page.locator("#kc-login").click();

  await expect(page).toHaveURL(`${portalOrigin}/admin`);
  await expect(
    page.getByRole("heading", { level: 1, name: "La biblioteca, de un vistazo" })
  ).toBeVisible();

  await page.goto(`${portalOrigin}/admin/solicitudes`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Solicitudes realizadas en Koha" })
  ).toBeVisible();
  await expect(page.getByText("Integración pendiente", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /aprobar|rechazar/i })).toHaveCount(0);

  await page.goto(`${portalOrigin}/admin/noticias`);
  await expect(page.getByRole("button", { name: "Crear noticia" })).toBeVisible();

  const suffix = `${testInfo.project.name}-${Date.now()}`;
  const title = `Noticia E2E ${suffix}`;
  await page.getByRole("button", { name: "Crear noticia" }).click();
  await page.getByLabel("Título o pregunta").fill(title);
  await page.getByLabel("Slug").fill(`noticia-e2e-${suffix}`);
  await page.getByLabel("Resumen").fill("Resumen sintético para validar el CRUD administrativo.");
  await page
    .getByLabel("Contenido")
    .fill("Contenido sintético y temporal creado exclusivamente por la prueba E2E.");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("status")).toHaveText("Contenido creado");

  const created = page.locator("article").filter({ hasText: title });
  await expect(created).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await created.getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByRole("status")).toHaveText("Contenido eliminado");
});
