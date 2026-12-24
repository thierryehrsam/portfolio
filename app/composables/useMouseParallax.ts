export function useMouseParallax(prefix: "about" | "contact") {
  const page = ref<HTMLElement | null>(null);

  function onPointerMove(event: PointerEvent) {
    if (!page.value || event.pointerType !== "mouse") return;

    if (
      !window.matchMedia(
        "(min-width: 960px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    ) {
      return;
    }

    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = (event.clientY / window.innerHeight) * 2 - 1;

    page.value.style.setProperty(`--${prefix}-mouse-x`, String(x));

    page.value.style.setProperty(`--${prefix}-mouse-y`, String(y));
  }

  function resetParallax() {
    page.value?.style.setProperty(`--${prefix}-mouse-x`, "0");
    page.value?.style.setProperty(`--${prefix}-mouse-y`, "0");
  }

  return {
    page,
    onPointerMove,
    resetParallax,
  };
}
