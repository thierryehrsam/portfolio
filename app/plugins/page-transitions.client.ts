type TransitionOrigin = {
  x: number;
  y: number;
  back: boolean;
};

type NavigationClick = TransitionOrigin & {
  time: number;
  path?: string;
};

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  const root = document.documentElement;

  const usePageFallback =
    (/AppleWebKit/i.test(navigator.userAgent) &&
      !/Chrome|Chromium|Edg|OPR|Android/i.test(navigator.userAgent)) ||
    typeof document.startViewTransition !== "function";

  let pendingClick: NavigationClick | null = null;
  let pendingTouch: {
    x: number;
    y: number;
    time: number;
    element: Element;
  } | null = null;
  let activeTransition: ViewTransition | null = null;

  function getCenter(): TransitionOrigin {
    return {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      back: false,
    };
  }

  let origin = getCenter();

  let fallbackScroll = 0;

  function getFallbackTransition() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }

    return {
      name: "page-fallback",
      mode: "default",

      onBeforeLeave(element: Element) {
        const page = element as HTMLElement;
        const rect = page.getBoundingClientRect();

        page.inert = true;
        page.style.setProperty("--fallback-page-width", `${rect.width}px`);
        page.style.setProperty("--fallback-page-left", `${rect.left}px`);
      },

      onLeave(element: Element) {
        const page = element as HTMLElement;

        page.scrollTop = fallbackScroll;

        window.scrollTo({
          top: 0,
          behavior: "instant",
        });
      },

      onAfterLeave(element: Element) {
        const page = element as HTMLElement;

        page.inert = false;
        page.style.removeProperty("--fallback-page-width");
        page.style.removeProperty("--fallback-page-left");
      },

      onLeaveCancelled(element: Element) {
        const page = element as HTMLElement;

        page.inert = false;
        page.style.removeProperty("--fallback-page-width");
        page.style.removeProperty("--fallback-page-left");
      },
    } as const;
  }

  if (usePageFallback) {
    router.currentRoute.value.meta.viewTransition = false;
    router.currentRoute.value.meta.pageTransition = getFallbackTransition();
  }

  /* =========================
     HISTORY DIRECTION
     ========================= */

  function getHistoryPosition(): number | null {
    const position = window.history.state?.position;

    return typeof position === "number" ? position : null;
  }

  let previousPosition = getHistoryPosition();

  /* =========================
     CLICK POSITION
     ========================= */

  function clearPendingTouch() {
    pendingTouch = null;
  }

  function captureTouchPosition(event: PointerEvent) {
    clearPendingTouch();

    if (event.pointerType !== "touch" || !event.isPrimary) return;
    if (!(event.target instanceof Element)) return;

    const element = event.target.closest("a[href], button");

    if (!element) return;

    pendingTouch = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      element,
    };
  }

  function captureClick(event: MouseEvent) {
    const touch = pendingTouch;
    clearPendingTouch();

    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (!(event.target instanceof Element)) return;

    const element = event.target.closest("a[href], button");

    if (!element) return;

    let path: string | undefined;

    if (element instanceof HTMLAnchorElement) {
      const url = new URL(element.href, window.location.href);

      if (
        url.origin !== window.location.origin ||
        (element.target && element.target !== "_self") ||
        element.hasAttribute("download")
      ) {
        return;
      }

      if (url.pathname === window.location.pathname) return;

      path = url.pathname;
    }

    const rect = element.getBoundingClientRect();

    const validTouch =
      touch &&
      touch.element === element &&
      performance.now() - touch.time < 800 &&
      (event.detail > 0 ||
        ("pointerType" in event && event.pointerType === "touch"))
        ? touch
        : null;

    // Prefer actual touch coordinates, otherwise use click
    // coordinates or the element's center for keyboard navigation.
    const x =
      validTouch?.x ??
      (event.detail === 0 ? rect.left + rect.width / 2 : event.clientX);

    const y =
      validTouch?.y ??
      (event.detail === 0 ? rect.top + rect.height / 2 : event.clientY);

    pendingClick = {
      x,
      y,
      back: element.hasAttribute("data-page-back"),
      time: performance.now(),
      path,
    };
  }

  document.addEventListener("pointerdown", clearPendingTouch, true);
  document.addEventListener("pointerup", captureTouchPosition, true);
  document.addEventListener("pointercancel", clearPendingTouch, true);
  document.addEventListener("click", captureClick, true);
  /* =========================
     ROUTE NAVIGATION
     ========================= */

  const removeBeforeEach = router.beforeEach((to, from) => {
    const click = pendingClick;

    pendingClick = null;

    if (usePageFallback) {
      to.meta.viewTransition = false;
      to.meta.pageTransition = getFallbackTransition();
    }

    if (to.path === from.path) return;

    const currentPosition = getHistoryPosition();

    const historyBack =
      currentPosition !== null &&
      previousPosition !== null &&
      currentPosition < previousPosition;

    const validClick =
      click &&
      performance.now() - click.time < 1500 &&
      (!click.path || click.path === to.path) &&
      (!historyBack || click.back)
        ? click
        : null;

    origin = validClick
      ? {
          x: validClick.x,
          y: validClick.y,
          back: validClick.back || historyBack,
        }
      : {
          ...getCenter(),
          back: historyBack,
        };

    if (usePageFallback) {
      fallbackScroll = window.scrollY;

      root.dataset.pageFallback = origin.back ? "close" : "open";

      root.style.setProperty("--page-transition-x", `${origin.x}px`);
      root.style.setProperty("--page-transition-y", `${origin.y}px`);
    }
  });

  const removeAfterEach = router.afterEach((_to, _from, failure) => {
    if (!failure) {
      previousPosition = getHistoryPosition();
    }
  });

  /* =========================
     VIEW TRANSITION
     ========================= */

  const removeTransitionHook = nuxtApp.hook(
    "page:view-transition:start",
    (transition) => {
      if (usePageFallback) {
        transition.skipTransition();
        return;
      }

      activeTransition = transition;

      root.dataset.pageTransition = origin.back ? "close" : "open";

      root.style.setProperty("--page-transition-x", `${origin.x}px`);

      root.style.setProperty("--page-transition-y", `${origin.y}px`);

      function cleanup() {
        if (activeTransition !== transition) return;

        activeTransition = null;

        delete root.dataset.pageTransition;

        root.style.removeProperty("--page-transition-x");
        root.style.removeProperty("--page-transition-y");
      }

      transition.finished.then(cleanup, cleanup);
    },
  );

  /* =========================
     DEVELOPMENT CLEANUP
     ========================= */

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      document.removeEventListener("pointerdown", clearPendingTouch, true);
      document.removeEventListener("pointerup", captureTouchPosition, true);
      document.removeEventListener("pointercancel", clearPendingTouch, true);
      document.removeEventListener("click", captureClick, true);

      removeBeforeEach();
      removeAfterEach();
      removeTransitionHook();
    });
  }
});
