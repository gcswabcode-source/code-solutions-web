/* ============================================================
   Code Solutions Web — Site Interactions
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Sticky header state ---------- */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");

  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Active nav link on scroll ---------- */
  const sections = [...document.querySelectorAll("section[id]")];
  const navLinks = [...nav.querySelectorAll(".nav__link")];

  const updateActiveLink = () => {
    const pos = window.scrollY + header.offsetHeight + 90;
    let current = sections[0]?.id;
    for (const section of sections) {
      if (section.offsetTop <= pos) current = section.id;
    }
    navLinks.forEach((link) =>
      link.classList.toggle("active", link.getAttribute("href") === "#" + current)
    );
  };
  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();

  /* ---------- Scroll reveal animations ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll(".counter");
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(target * eased).toString();
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = el.dataset.target));
  }

  /* ---------- Live GitHub data ---------- */
  const GH_USER = "gcswabcode";
  const ghEls = {
    avatar: document.getElementById("ghAvatar"),
    name: document.getElementById("ghName"),
    bio: document.getElementById("ghBio"),
    reposCount: document.getElementById("ghRepos"),
    stars: document.getElementById("ghStars"),
    followers: document.getElementById("ghFollowers"),
    following: document.getElementById("ghFollowing"),
    grid: document.getElementById("ghReposGrid"),
    loading: document.getElementById("ghLoading"),
  };

  const LANG_COLORS = {
    JavaScript: "#f1e05a", TypeScript: "#3178c6", HTML: "#e34c26", CSS: "#563d7c",
    Python: "#3572A5", PHP: "#4F5D95", Java: "#b07219", "C++": "#f34b7d",
    C: "#555555", "Jupyter Notebook": "#DA5B0B", Shell: "#89e051", Ruby: "#701516",
  };

  const fetchGitHub = async () => {
    try {
      const headers = { Accept: "application/vnd.github+json" };
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GH_USER}`, { headers }),
        fetch(`https://api.github.com/users/${GH_USER}/repos?sort=updated&per_page=100`, { headers }),
      ]);
      if (!userRes.ok) throw new Error("profile-not-found");
      const user = await userRes.json();
      const repos = reposRes.ok ? await reposRes.json() : [];

      if (ghEls.avatar) { ghEls.avatar.src = user.avatar_url; ghEls.avatar.hidden = false; }
      if (ghEls.name) ghEls.name.textContent = user.name || user.login;
      if (ghEls.bio) ghEls.bio.textContent = user.bio || `Real projects and open-source code by ${user.login}.`;
      if (ghEls.reposCount) ghEls.reposCount.textContent = user.public_repos;
      if (ghEls.followers) ghEls.followers.textContent = user.followers;
      if (ghEls.following) ghEls.following.textContent = user.following;

      const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
      if (ghEls.stars) ghEls.stars.textContent = totalStars;

      const featured = [...repos]
        .filter((r) => !r.fork)
        .sort((a, b) =>
          b.stargazers_count - a.stargazers_count ||
          new Date(b.updated_at) - new Date(a.updated_at)
        )
        .slice(0, 6);
      const cards = (featured.length ? featured : repos.slice(0, 6)).map((repo) => {
        const color = LANG_COLORS[repo.language] || "#8b98ad";
        const updated = new Date(repo.updated_at).toLocaleDateString(undefined, {
          year: "numeric", month: "short", day: "numeric",
        });
        return `
          <article class="repo-card">
            <h4><span>${repo.name}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.7A5.2 5.2 0 0 0 20 4.8a4.9 4.9 0 0 0-.1-3.6s-1.1-.3-3.7 1.4a12.7 12.7 0 0 0-6.6 0C7 1 5.9 1.2 5.9 1.2A4.9 4.9 0 0 0 5.8 4.8 5.2 5.2 0 0 0 4.5 8.8c0 5.2 3.2 6.4 6.2 6.7a3.4 3.4 0 0 0-.9 2.6V22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </h4>
            <p>${repo.description ? repo.description.slice(0, 130) : "Open-source project on GitHub."}</p>
            <div class="repo-card__meta">
              <span><i class="lang-dot" style="background:${color}"></i>${repo.language || "Code"}</span>
              <span>★ ${repo.stargazers_count}</span>
              <span>Forks ${repo.forks_count}</span>
              <span>Updated ${updated}</span>
            </div>
            <a class="repo-card__link" href="${repo.html_url}" target="_blank" rel="noopener">View Repository
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </a>
          </article>`;
      }).join("");

      if (ghEls.loading) ghEls.loading.remove();
      if (ghEls.grid && cards) ghEls.grid.innerHTML = cards;
    } catch (err) {
      if (ghEls.bio) {
        ghEls.bio.textContent = "Live data will appear here as soon as the GitHub profile is online.";
      }
      if (ghEls.loading) {
        ghEls.loading.innerHTML =
          `Real GitHub data will appear here automatically. The profile ` +
          `<a href="https://github.com/${GH_USER}" target="_blank" rel="noopener">${GH_USER}</a> ` +
          `will show live repositories, stars and followers once it is created.`;
      }
    }
  };
  fetchGitHub();

  /* ---------- Contact form (demo submit) ---------- */
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = "Sending…";

    // Demo-only submit — connect to your backend or a service like
    // Formspree / EmailJS to receive real messages.
    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setTimeout(() => (success.hidden = true), 8000);
    }, 700);
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear().toString();
})();
