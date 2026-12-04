// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DatabaseRail } from "./database-rail";

vi.mock("next/image", () => ({
  default: function MockImage(props: {
    alt: string;
    src: string;
    width?: number;
    height?: number;
    className?: string;
    loading?: "eager" | "lazy";
    unoptimized?: boolean;
  }) {
    return (
      <img
        alt={props.alt}
        src={props.src}
        width={props.width}
        height={props.height}
        className={props.className}
        loading={props.loading}
      />
    );
  }
}));

describe("DatabaseRail", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("exposes verified official links and loads all 6 cover images eagerly", () => {
    const { container } = render(<DatabaseRail />);

    const region = screen.getByRole("region", {
      name: "Carrusel de bases de datos por suscripción"
    });
    expect(region.getAttribute("data-autoplay")).toBe("true");

    const loginLink = screen.getByRole("link", { name: "Acceso institucional" });
    expect(loginLink.getAttribute("href")).toBe("/api/auth/login?returnTo=%2F%23bases-de-datos");

    const coverImages = container.querySelectorAll("img.uam-editorial-carousel__cover-img");
    expect(coverImages.length).toBe(6);
    coverImages.forEach((img) => {
      expect(img.getAttribute("loading")).toBe("eager");
    });

    const expectedLinks = [
      ["vLex", "/api/access/resources/vlex"],
      ["DIGITALIA", "/api/access/resources/digitalia"],
      ["eLibro", "/api/access/resources/elibro"],
      ["EBSCOhost", "/api/access/resources/ebscohost"],
      ["eBooks 7/24", "/api/access/resources/ebooks-7-24"],
      ["AccessMedicina", "/api/access/resources/accessmedicina"]
    ] as const;

    for (const [name, href] of expectedLinks) {
      const cardLink = screen.getByRole("link", {
        name: `${name}: autenticar y abrir el sitio oficial`
      });
      expect(cardLink.getAttribute("href")).toBe(href);
    }
  });

  it("animates slide offsets on arrows, side-card clicks, dots, pause toggle, and keyboard keys", () => {
    const { container } = render(<DatabaseRail />);
    const region = screen.getByRole("region", {
      name: "Carrusel de bases de datos por suscripción"
    });
    const statusTitle = container.querySelector(".database-carousel__status strong");
    const track = container.querySelector(".database-carousel__track");
    if (!statusTitle || !track) {
      throw new Error("Carousel status title or track element missing");
    }

    const slides = container.querySelectorAll(".uam-editorial-carousel__slide");
    expect(statusTitle.textContent).toBe("vLex");
    expect(slides[0]?.getAttribute("data-offset")).toBe("0");
    expect(slides[1]?.getAttribute("data-offset")).toBe("1");

    // Previous on slide 0 wraps cleanly to AccessMedicina
    const prevButton = screen.getByRole("button", { name: "Ver base de datos anterior" });
    fireEvent.click(prevButton);
    expect(statusTitle.textContent).toBe("AccessMedicina");
    expect(slides[5]?.getAttribute("data-offset")).toBe("0");

    const nextButton = screen.getByRole("button", {
      name: "Ver base de datos siguiente"
    });
    if (!(nextButton instanceof HTMLButtonElement)) {
      throw new Error("Next slide control is not a button");
    }
    expect(nextButton.disabled).toBe(false);

    // Jump back to vLex via pagination dot, then advance to DIGITALIA
    fireEvent.click(screen.getByRole("button", { name: "Mostrar vLex" }));
    expect(statusTitle.textContent).toBe("vLex");
    expect(nextButton.disabled).toBe(false);

    fireEvent.click(nextButton);
    expect(statusTitle.textContent).toBe("DIGITALIA");
    expect(slides[1]?.getAttribute("data-offset")).toBe("0");
    expect(slides[0]?.getAttribute("data-offset")).toBe("-1");

    // Clicking an inactive side card brings it to focus cleanly
    const eLibroCard = screen.getByRole("link", {
      name: "eLibro: autenticar y abrir el sitio oficial"
    });
    const sideClick = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      eLibroCard.dispatchEvent(sideClick);
    });
    expect(sideClick.defaultPrevented).toBe(true);
    expect(statusTitle.textContent).toBe("eLibro");

    // Clicking active card permits navigation to /api/access/resources/elibro
    const activeClick = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      eLibroCard.dispatchEvent(activeClick);
    });
    expect(activeClick.defaultPrevented).toBe(false);

    // Play/pause toggles data-autoplay cleanly
    fireEvent.click(screen.getByRole("button", { name: "Pausar avance automático" }));
    expect(region.getAttribute("data-autoplay")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "Reanudar avance automático" }));
    expect(region.getAttribute("data-autoplay")).toBe("true");

    // Keyboard End selects AccessMedicina and Next wraps back to vLex
    fireEvent.keyDown(track, { key: "End" });
    expect(statusTitle.textContent).toBe("AccessMedicina");
    fireEvent.click(nextButton);
    expect(statusTitle.textContent).toBe("vLex");

    // Keyboard Home keeps vLex selected
    fireEvent.keyDown(track, { key: "Home" });
    expect(statusTitle.textContent).toBe("vLex");
  });

  it("keeps auto-advancing every 3.5s even when the OS prefers reduced motion", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    });

    const { container } = render(<DatabaseRail />);
    const region = screen.getByRole("region", {
      name: "Carrusel de bases de datos por suscripción"
    });
    const statusTitle = container.querySelector(".database-carousel__status strong");
    if (!statusTitle) {
      throw new Error("Carousel status element missing");
    }

    expect(region.getAttribute("data-autoplay")).toBe("true");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(statusTitle.textContent).toBe("vLex");
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(statusTitle.textContent).toBe("DIGITALIA");
    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(statusTitle.textContent).toBe("eLibro");
  });

  it("auto-advances when autoplay is enabled and pauses on hover or Pause toggle", () => {
    const { container } = render(<DatabaseRail />);
    const region = screen.getByRole("region", {
      name: "Carrusel de bases de datos por suscripción"
    });
    const viewport = container.querySelector(".uam-editorial-carousel__viewport");
    const statusTitle = container.querySelector(".database-carousel__status strong");
    if (!viewport || !statusTitle) {
      throw new Error("Carousel viewport or status element missing");
    }

    expect(statusTitle.textContent).toBe("vLex");

    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(statusTitle.textContent).toBe("DIGITALIA");

    fireEvent.pointerEnter(viewport);
    expect(region.getAttribute("data-autoplay")).toBe("true");

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(statusTitle.textContent).toBe("DIGITALIA");

    fireEvent.pointerLeave(viewport);
    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(statusTitle.textContent).toBe("eLibro");

    fireEvent.click(screen.getByRole("button", { name: "Pausar avance automático" }));
    expect(region.getAttribute("data-autoplay")).toBe("false");
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(statusTitle.textContent).toBe("eLibro");
  });
});
