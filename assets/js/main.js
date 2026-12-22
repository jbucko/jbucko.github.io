// Page behaviour: nav state, scroll reveals, publication list and filter.
(function () {
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal elements as they enter the viewport.
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Highlight the nav link of the section in view.
  const links = [...document.querySelectorAll(".nav ul a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
  const so = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => s && so.observe(s));

  // Publications (data in assets/js/pubs.js).
  const list = document.getElementById("pub-list");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function render(filter) {
    const items = window.PUBS.filter((p) => filter === "all" || p.type === filter || (filter === "first" && p.first));
    list.innerHTML = items.map((p) => {
      const authors = esc(p.authors).replace(/J\. Bucko/g, "<b>J. Bucko</b>");
      const link = p.arxiv ? `https://arxiv.org/abs/${p.arxiv}` : p.url || null;
      const title = link ? `<a href="${link}">${esc(p.title)}</a>` : esc(p.title);
      const venue = p.venue + (p.arxiv && p.type === "journal" ? ` · arXiv:${p.arxiv}` : "");
      return `<li><span class="yr">${p.year}</span><div><div class="t">${title}${p.first ? '<span class="first">first author</span>' : ""}</div>
              <div class="a">${authors}</div><div class="v">${esc(venue)}</div></div></li>`;
    }).join("");
  }
  document.querySelectorAll(".pub-filter button").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".pub-filter button").forEach((x) => x.classList.toggle("on", x === b));
      render(b.dataset.f);
    })
  );
  render("all");

  // Respect reduced-motion: pause looping videos and show their poster frame.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("video[autoplay]").forEach((v) => { v.removeAttribute("autoplay"); v.pause(); });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
