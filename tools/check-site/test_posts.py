from conftest import site_paths

CLIPBOARD = ["clipboard-read", "clipboard-write"]


def test_post_layouts_and_share(site_url, page_factory):
    """A post with a TOC gets the docs layout and the dated header, and Share falls back to copying
    the link; the TOC follows the scroll; toc = false gets the reading layout."""
    page = page_factory()
    page.context.grant_permissions(CLIPBOARD)
    page.add_init_script("delete navigator.share")
    page.goto(f"{site_url}/blog/shell-upgrade/")
    assert page.locator(".f-docs .f-toc a").count() >= 2
    assert page.locator(".f-docs article h1").inner_text()
    # The scroll spy marks the section in view (it only follows same-page "#id" links).
    last = page.locator(".f-docs .f-toc a").last.get_attribute("href")
    page.evaluate("id => document.getElementById(id).scrollIntoView()", last.removeprefix("#"))
    page.wait_for_function("h => document.querySelector('.f-toc a[aria-current]')?.getAttribute('href') === h", arg=last)
    meta = page.locator(".site-post-meta").inner_text()
    assert "min read" in meta and "2025" in meta
    page.click(".site-share")
    assert page.evaluate("navigator.clipboard.readText()").endswith("/blog/shell-upgrade/")
    page.goto(f"{site_url}/misc/")
    assert page.locator("main.f-reading").count() == 1


def test_copy_button_copies_without_line_numbers(site_url, page_factory):
    page = page_factory()
    page.context.grant_permissions(CLIPBOARD)
    page.goto(f"{site_url}/notebook/binary/memory-registers/")
    page.locator("pre .f-code-copy").first.click()
    lines = page.evaluate("navigator.clipboard.readText()").splitlines()
    assert lines[0] == "pwndbg> info proc mappings"
    assert lines[1] == "process 67443"
    # That block keeps Zola's own numbers and, marked wrap=false, scrolls instead of wrapping.
    first = "document.querySelector('.f-prose pre code')"
    assert page.evaluate(f"getComputedStyle({first}).whiteSpace") == "pre"
    assert page.evaluate(f"getComputedStyle({first}.firstElementChild, '::before').content") == "none"
    # Elsewhere the site defaults apply (config [extra.features]): facet numbers and wraps.
    page.goto(f"{site_url}/blog/shell-upgrade/")
    code = page.locator(".f-prose pre code").first
    assert code.evaluate("c => getComputedStyle(c).whiteSpace") == "pre-wrap"
    assert code.evaluate("c => getComputedStyle(c.firstElementChild, '::before').content") == "counter(f-code-ln)"


def test_backlinks_list_pages_linking_here(public_dir):
    # whole-program-bitcode links to the rllvm posts; at least one post shows a backlinks list.
    pages = [public_dir / p.lstrip("/") / "index.html" for p in site_paths() if not p.endswith(".html")]
    hits = [f for f in pages if f.is_file() and "site-backlinks" in f.read_text()]
    assert hits
    # Zola counts in-page anchor links (`#id`) as links to the page itself; those are not backlinks.
    for f in hits:
        aside = f.read_text().split('<aside class="site-backlinks">', 1)[1].split("</aside>", 1)[0]
        own = "/" + str(f.parent.relative_to(public_dir)) + "/"
        assert f'{own}"' not in aside, f"{own} lists itself"


def test_animated_figures_draw_and_respond(site_url, page_factory):
    """A post's own script (front matter `scripts`) draws every figure of the HTTP/3 post, even with
    reduced motion, and its controls change what the figures show."""
    page = page_factory(reduced_motion=True)
    page.goto(f"{site_url}/blog/http3-illustrated/")
    figs = "[...document.querySelectorAll('.h3-fig svg')]"
    assert page.evaluate(f"{figs}.length") == 10
    page.wait_for_function(f"{figs}.every(s => s.childElementCount > 0)")
    race = "document.querySelector('#h3-race svg').innerHTML"
    before = page.evaluate(race)
    page.locator("#h3-race label", has_text="No loss").click()
    assert page.evaluate(race) != before
    # Two round trips before the first request over TCP and TLS 1.3, at the chosen round trip.
    page.fill("#h3-rtt", "300")
    page.dispatch_event("#h3-rtt", "input")
    assert "600 ms" in page.evaluate("document.querySelector('#h3-shake svg').textContent")
    play = page.locator("#h3-walk .f-btn")
    label = play.inner_text()
    play.click()
    assert play.inner_text() != label
