// Comments (giscus). Nothing is requested from giscus until the reader nears the section, and the
// widget follows the site's theme.
const ORIGIN = "https://giscus.app";
const box = document.querySelector(".giscus");
const system = matchMedia("(prefers-color-scheme: light)");

// GitHub sign-in returns here with ?giscus=<session>. Store it the way giscus's client.js does and
// clean the URL now: this script runs before facet.js, whose analytics report the page's URL.
const url = new URL(location.href);
const session = url.searchParams.get("giscus");
if (session) {
  url.searchParams.delete("giscus");
  history.replaceState(history.state, "", url);
  try {
    localStorage.setItem("giscus-session", JSON.stringify(session));
  } catch {}
}

function theme() {
  const chosen = document.documentElement.dataset.theme;
  const light = chosen === "light" || (chosen !== "dark" && system.matches);
  return light ? box.dataset.themeLight : box.dataset.themeDark;
}

function load() {
  let current = theme();
  let frame = null;
  const sync = () => {
    if (!frame || theme() === current) return;
    current = theme();
    frame.contentWindow.postMessage({ giscus: { setConfig: { theme: current } } }, ORIGIN);
  };
  // The link giscus writes into a new discussion: the canonical URL, not one with ?utm=...
  const back = document.createElement("meta");
  back.name = "giscus:backlink";
  back.content = document.querySelector("link[rel=canonical]").href;
  const script = document.createElement("script");
  Object.assign(script.dataset, box.dataset, { theme: current });
  script.src = `${ORIGIN}/client.js`;
  script.crossOrigin = "anonymous";
  script.addEventListener("load", () => {
    const added = box.querySelector("iframe");
    // A theme picked while the widget was loading is sent once it can listen.
    added?.addEventListener("load", () => {
      frame = added;
      sync();
    });
  });
  document.addEventListener("facet:theme", sync);
  system.addEventListener("change", sync);
  document.head.append(back, script);
}

if (box) {
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      load();
    },
    { rootMargin: "400px" },
  );
  near.observe(box);
}
