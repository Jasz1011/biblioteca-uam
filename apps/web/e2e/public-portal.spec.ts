import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the public home is usable without authentication", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Biblioteca Pablo Antonio Cuadra"
  );
  await expect(page.getByRole("link", { name: /iniciar sesión/i })).toBeVisible();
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

test("search exposes an explicit empty state", async ({ page }) => {
  await page.goto("/buscar?q=resultado-improbable-xyz");
  await expect(page.getByText("No encontramos resultados")).toBeVisible();
});

test("local OIDC grants the editor access to the protected backoffice", async ({
  page
}, testInfo) => {
  await page.goto("http://localhost:3000/admin");
  await expect(page).toHaveURL(/localhost:8080\/realms\/biblioteca-uam/);

  await page.locator("#username").fill("editor@biblioteca.local");
  await page.locator("#password").fill("Biblioteca-Desarrollo-2026");
  await page.locator("#kc-login").click();

  await expect(page).toHaveURL("http://localhost:3000/admin");
  await expect(
    page.getByRole("heading", { level: 1, name: "Contenido claro, cambios trazables." })
  ).toBeVisible();

  await page.goto("http://localhost:3000/admin/noticias");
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
