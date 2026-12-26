import re

POST = "/blog/shell-upgrade/"
# Stands in for giscus's client.js: it notes its data-* attributes and adds the widget's iframe.
CLIENT = """
window.giscusOptions = { ...document.currentScript.dataset };
giscusOptions.backlink = document.querySelector("meta[name='giscus:backlink']").content;
const frame = document.createElement("iframe");
frame.className = "giscus-frame";
frame.src = "https://giscus.app/widget";
document.querySelector(".giscus").replaceChildren(frame);
const css = document.createElement("style");
css.textContent = ".giscus-frame { color-scheme: light dark; }";  // as giscus's default.css
document.head.prepend(css);
"""
WIDGET = "<script>window.got = []; addEventListener('message', (e) => got.push(e.data));</script>"


def stub_giscus(page):
    seen = []

    def answer(route):
        seen.append(route.request.url)
        script = route.request.url.endswith("client.js")
        route.fulfill(body=CLIENT if script else WIDGET, content_type="text/javascript" if script else "text/html")

    page.route("https://giscus.app/**", answer)
    return seen


def test_comments_load_near_the_end_and_follow_the_theme(site_url, page_factory):
    page = page_factory(theme="dark")
    seen = stub_giscus(page)
    page.goto(f"{site_url}{POST}", wait_until="networkidle")
    assert seen == []  # a reader who stays at the top never contacts giscus
    page.locator(".site-comments").scroll_into_view_if_needed()
    page.wait_for_function("window.giscusOptions")
    options = page.evaluate("giscusOptions")
    assert options["repo"] == "h1994st/h1994st.github.io"
    assert options["term"] == POST.removeprefix("/") and options["mapping"] == "specific"
    assert options["strict"] == "1"
    assert options["backlink"] == f"https://shengtuo.me{POST}"
    assert options["theme"].endswith("/css/giscus/dark.css")
    page.click("[data-f-theme-toggle]")  # dark -> light
    page.wait_for_selector(".giscus-frame")
    widget = page.query_selector(".giscus-frame").content_frame()
    widget.wait_for_function("got.length")
    assert widget.evaluate("got.at(-1).giscus.setConfig.theme").endswith("/css/giscus/light.css")
    # A frame whose scheme differs from its content's gets an opaque black or white background.
    scheme = page.eval_on_selector(".giscus-frame", "f => getComputedStyle(f).colorScheme")
    assert scheme == "light"
    assert page.errors == []


def test_only_posts_have_comments(public_dir):
    assert "site-comments" in (public_dir / "blog/htb/cap/index.html").read_text()
    for path in ("misc", "blog", "notebook/binary/memory-registers", "resume"):
        assert "site-comments" not in (public_dir / path / "index.html").read_text(), path


def test_sign_in_token_leaves_the_url_before_analytics(site_url, page_factory):
    """GitHub sign-in returns to the post with ?giscus=<token>; analytics reports the page's URL."""
    page = page_factory()
    stub_giscus(page)
    page.add_init_script(
        "window.dataLayer = []; dataLayer.push = function (a) { (window.urls ??= []).push(location.href); }"
    )
    page.goto(f"{site_url}{POST}?utm=x&giscus=tok%2Ben#comments")
    page.wait_for_function("window.urls?.length")
    assert all("giscus" not in u for u in page.evaluate("urls"))
    assert page.url == f"{site_url}{POST}?utm=x#comments"
    # The key and format giscus's client.js reads the session from.
    assert page.evaluate("JSON.parse(localStorage.getItem('giscus-session'))") == "tok+en"


def test_giscus_themes_copy_facets_tokens(public_dir, site_url, page_factory):
    """The widget's iframe cannot read the page's tokens, so its theme files hold copies."""
    page = page_factory()
    page.goto(f"{site_url}{POST}")
    for theme in ("dark", "light"):
        css = (public_dir / f"css/giscus/{theme}.css").read_text()
        copies = dict(re.findall(r"(--f-[\w-]+):\s*([^;]+);", css))
        page.evaluate(f"document.documentElement.dataset.theme = '{theme}'")
        want = page.evaluate(
            "names => Object.fromEntries(names.map(n => [n, getComputedStyle(document.documentElement).getPropertyValue(n).trim()]))",
            list(copies),
        )
        assert copies and copies == want, theme
        used = set(re.findall(r"var\((--f-[\w-]+)", (public_dir / "css/giscus/base.css").read_text()))
        assert used <= set(copies), theme
