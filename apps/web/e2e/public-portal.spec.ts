import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the public home is usable without authentication", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Biblioteca Pablo Antonio Cuadra"
  );
  await expect(page.getByRole("searchbox", { name: "Buscar en el portal" })).toBeVisible();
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

  const calendarLink = page.getByRole("link", { name: "Calendario de eventos" });
  await expect(calendarLink).toHaveAttribute("href", "/eventos");
  await expect(page.getByRole("button", { name: "Mes siguiente" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mes anterior" })).toBeVisible();
});

test("the discovery controls work with pointer and keyboard", async ({ page }) => {
  await page.goto("/");

  const search = page.getByRole("searchbox");
  await expect(search).toHaveAttribute("placeholder", "Buscar en el portal");
  await expect(page.locator(".search-hub form")).toHaveAttribute("action", "/buscar");
  await expect(async () => {
    await page.keyboard.press("/");
    await expect(search).toBeFocused({ timeout: 750 });
  }).toPass({ timeout: 8_000 });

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
  const protectedLinks = [
    ["vLex", "/api/access/resources/vlex"],
    ["DIGITALIA", "/api/access/resources/digitalia"],
    ["eLibro", "/api/access/resources/elibro"],
    ["EBSCOhost", "/api/access/resources/ebscohost"],
    ["eBooks 7/24", "/api/access/resources/ebooks-7-24"],
    ["AccessMedicina", "/api/access/resources/accessmedicina"]
  ] as const;

  for (const [name, href] of protectedLinks) {
    await expect(
      carousel.getByRole("link", {
        name: `${name}: autenticar y abrir el sitio oficial`,
        exact: true
      })
    ).toHaveAttribute("href", href);
  }

  await expect(
    carousel.getByRole("link", { name: "Acceso institucional", exact: true })
  ).toHaveAttribute("href", "/api/auth/login?returnTo=%2F%23bases-de-datos");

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
  await expect(page.getByText("No encontramos contenido coincidente")).toBeVisible();
});

test("the redesigned institutional sections expose verified public content", async ({ page }) => {
  test.setTimeout(90_000);

  const routes = [
    ["/biblioteca", "Biblioteca Pablo Antonio Cuadra"],
    ["/modelo-y-reglamento", "Modelo y reglamento"],
    ["/capacitaciones-y-talleres", "Capacitaciones y talleres"],
    ["/busqueda", "Bases de datos en acceso abierto"],
    ["/material-bibliografico", "Material bibliográfico"],
    ["/bibliouam", "BiblioUAM"],
    ["/boletines-y-estadisticas", "Boletines y estadísticas"],
    ["/preguntas-frecuentes", "Preguntas frecuentes"]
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
    "/capacitaciones-y-talleres",
    "/material-bibliografico",
    "/preguntas-frecuentes"
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `Violaciones de accesibilidad en ${path}`).toEqual([]);
  }
});
