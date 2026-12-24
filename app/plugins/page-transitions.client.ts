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

  let pendingClick: NavigationClick | null = null;
  let activeTransition: ViewTransition | null = null;

  function getCenter(): TransitionOrigin {
    return {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      back: false,
    };
  }

  let origin = getCenter();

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

  function captureClick(event: MouseEvent) {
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

    // Keyboard navigation uses the element's center.
    const x = event.detail === 0 ? rect.left + rect.width / 2 : event.clientX;

    const y = event.detail === 0 ? rect.top + rect.height / 2 : event.clientY;

    pendingClick = {
      x,
      y,
      back: element.hasAttribute("data-page-back"),
      time: performance.now(),
      path,
    };
  }

  document.addEventListener("click", captureClick, true);

  /* =========================
     ROUTE NAVIGATION
     ========================= */

  const removeBeforeEach = router.beforeEach((to, from) => {
    const click = pendingClick;

    pendingClick = null;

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
      document.removeEventListener("click", captureClick, true);

      removeBeforeEach();
      removeAfterEach();
      removeTransitionHook();
    });
  }
});
