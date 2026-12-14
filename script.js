(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  function initReveal() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    var show = function (node) {
      node.classList.add("is-in");
      node.classList.add("is-shown");
    };
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach(show);
      return;
    }
    var seen = false;
    var viewH = window.innerHeight || document.documentElement.clientHeight;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        seen = true;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (node) {
      var rect = node.getBoundingClientRect();
      var inView = rect.bottom > 0 && rect.top < viewH;
      if (inView) show(node);
      else observer.observe(node);
    });
    // If the observer never calls back, keep every section readable.
    window.setTimeout(function () {
      if (!seen) nodes.forEach(show);
    }, 800);
  }

  function initNav() {
    var nav = document.querySelector(".nav");
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
    var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id], main footer[id]"));
    var onScroll = function () {
      if (!nav) return;
      nav.classList.toggle("is-solid", window.scrollY > 24);
      var marker = Math.max((nav.getBoundingClientRect().height || 0) + 32, window.innerHeight * 0.33);
      var currentId = "";
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= marker) currentId = section.id;
      });
      links.forEach(function (link) {
        var on = currentId !== "" && link.getAttribute("href") === "#" + currentId;
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var menuButton = document.querySelector("[data-menu-open]");
    var menu = document.querySelector("#menu");
    if (!menuButton || !menu || typeof menu.showModal !== "function") return;
    menuButton.addEventListener("click", function () {
      menu.showModal();
      menuButton.setAttribute("aria-expanded", "true");
    });
    menu.addEventListener("close", function () {
      menuButton.setAttribute("aria-expanded", "false");
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { menu.close(); });
    });
    var closeBtn = menu.querySelector("[data-menu-close]");
    if (closeBtn) closeBtn.addEventListener("click", function () { menu.close(); });
  }

  function initHeroFilm() {
    var video = document.querySelector("[data-hero-video]");
    if (!video) return;
    var connection = navigator.connection;
    var saveData = connection && connection.saveData === true;
    var wide = window.matchMedia("(min-width: 900px)").matches;
    if (reduceMotion || saveData || !wide) return;
    var source = video.getAttribute("data-src");
    if (!source) return;
    video.src = source;
    video.addEventListener("playing", function () { video.classList.add("is-on"); }, { once: true });
    video.play().catch(function () { /* Poster stays if autoplay is blocked. */ });
  }

  var applyFilter = function () {};

  function initFilters() {
    var list = document.querySelector(".journal-list");
    var posts = list ? Array.prototype.slice.call(list.querySelectorAll(".journal-post")) : [];
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var empty = document.querySelector(".journal-empty");
    var count = document.querySelector("[data-count]");
    var more = document.querySelector("[data-journal-more]");
    var preview = list ? parseInt(list.getAttribute("data-preview"), 10) || 6 : 6;
    var clipped = true;
    var current = "all";
    if (!buttons.length && !posts.length) return;

    applyFilter = function (filter) {
      current = filter || "all";
      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", String((button.getAttribute("data-filter") || "all") === current));
      });
      var matched = 0;
      posts.forEach(function (post) {
        var ok = current === "all" || post.getAttribute("data-pillar") === current;
        if (!ok) {
          post.hidden = true;
          post.classList.remove("is-extra");
          return;
        }
        matched += 1;
        var extra = clipped && matched > preview;
        post.classList.toggle("is-extra", extra);
        post.hidden = extra;
      });
      if (empty) empty.hidden = matched !== 0;
      if (count) count.textContent = matched === 1 ? "1 note" : matched + " notes";
      if (more) more.hidden = !clipped || matched <= preview;
    };

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        clipped = true;
        if (list) list.classList.add("is-clipped");
        applyFilter(button.getAttribute("data-filter") || "all");
      });
    });
    document.querySelectorAll("[data-pillar-link]").forEach(function (link) {
      link.addEventListener("click", function () {
        clipped = true;
        if (list) list.classList.add("is-clipped");
        applyFilter(link.getAttribute("data-pillar-link") || "all");
      });
    });
    if (more) {
      more.addEventListener("click", function () {
        clipped = false;
        if (list) list.classList.remove("is-clipped");
        applyFilter(current);
      });
    }
    if (list) list.classList.add("is-clipped");
    applyFilter("all");
  }

  function initStories() {
    var dialog = document.getElementById("story");
    var dataEl = document.getElementById("journal-data");
    if (!dialog || !dataEl || typeof dialog.showModal !== "function") return;
    var posts = [];
    try { posts = JSON.parse(dataEl.textContent || "[]"); } catch (e) { posts = []; }
    if (!posts.length) return;
    var bySlug = {};
    posts.forEach(function (post, index) {
      post.index = index;
      bySlug[post.slug] = post;
    });
    var title = document.getElementById("story-title");
    var kicker = dialog.querySelector(".story-kicker");
    var meta = dialog.querySelector(".story-meta");
    var excerpt = dialog.querySelector(".story-excerpt");
    var photo = dialog.querySelector(".story-photo");
    var body = dialog.querySelector(".story-body");
    var soon = dialog.querySelector(".story-soon");
    var scroller = dialog.querySelector(".story-scroll");
    var prev = dialog.querySelector("[data-story-prev]");
    var next = dialog.querySelector("[data-story-next]");
    var current = null;
    var opener = null;
    var pushed = false;

    function hashSlug() {
      var hash = location.hash || "";
      if (hash.indexOf("#post-") !== 0) return "";
      try { return decodeURIComponent(hash.slice(6)); } catch (e) { return hash.slice(6); }
    }

    function fill(post) {
      current = post;
      if (title) title.textContent = post.title || "";
      if (kicker) kicker.textContent = post.kicker || "";
      if (meta) {
        meta.textContent = post.meta || "";
        meta.hidden = !post.meta;
      }
      if (excerpt) {
        excerpt.textContent = post.excerpt || "";
        excerpt.hidden = !post.excerpt;
      }
      if (photo) {
        photo.src = post.image || "";
        photo.alt = post.alt || "";
      }
      if (body) {
        body.textContent = "";
        (post.body || []).forEach(function (paragraph) {
          var p = document.createElement("p");
          p.textContent = paragraph;
          body.appendChild(p);
        });
        body.hidden = !(post.body && post.body.length);
      }
      if (soon) soon.hidden = !!(post.body && post.body.length);
      if (prev) prev.disabled = post.index <= 0;
      if (next) next.disabled = post.index >= posts.length - 1;
      if (scroller) scroller.scrollTop = 0;
    }

    function focusReturn() {
      if (opener && !opener.hidden) {
        opener.focus();
        return;
      }
      var heading = document.getElementById("journal-title");
      if (heading) heading.focus();
    }

    function openStory(slug, fromHistory) {
      var post = bySlug[slug];
      if (!post) return;
      var card = document.getElementById("post-" + slug);
      if (card && (card.hidden || card.classList.contains("is-extra"))) {
        var more = document.querySelector("[data-journal-more]");
        if (more && !more.hidden) more.click();
      }
      opener = document.getElementById("post-" + slug) || opener;
      fill(post);
      var wasOpen = dialog.open;
      if (!wasOpen) dialog.showModal();
      document.documentElement.classList.add("is-story-open");
      if (fromHistory) return;
      var hash = "#post-" + slug;
      if (location.hash === hash) return;
      if (wasOpen) history.replaceState({ story: slug }, "", hash);
      else {
        history.pushState({ story: slug }, "", hash);
        pushed = true;
      }
    }

    function closeStory() {
      if (dialog.open) dialog.close();
    }

    function focusables() {
      return Array.prototype.slice.call(dialog.querySelectorAll("button, a[href], [tabindex]")).filter(function (el) {
        if (el.disabled) return false;
        if (el.closest("[hidden]")) return false;
        var style = window.getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden";
      });
    }
    dialog.addEventListener("keydown", function (event) {
      if (event.key !== "Tab") return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });

    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("is-story-open");
      if (hashSlug()) {
        if (pushed) {
          pushed = false;
          history.back();
        } else {
          history.replaceState(null, "", "#journal");
        }
      }
      focusReturn();
    });
    dialog.addEventListener("click", function (event) {
      if (!event.target.closest(".story-sheet")) closeStory();
    });
    var closeBtn = dialog.querySelector("[data-story-close]");
    if (closeBtn) closeBtn.addEventListener("click", closeStory);
    if (prev) prev.addEventListener("click", function () {
      if (current && current.index > 0) openStory(posts[current.index - 1].slug, false);
    });
    if (next) next.addEventListener("click", function () {
      if (current && current.index < posts.length - 1) openStory(posts[current.index + 1].slug, false);
    });
    document.querySelectorAll("[data-post]").forEach(function (card) {
      card.addEventListener("click", function () {
        openStory(card.getAttribute("data-post"), false);
      });
    });
    window.addEventListener("popstate", function () {
      var slug = hashSlug();
      if (slug && bySlug[slug]) openStory(slug, true);
      else if (dialog.open) {
        pushed = false;
        closeStory();
      }
    });
    var initial = hashSlug();
    if (initial) openStory(initial, true);
  }

  initReveal();
  initNav();
  initHeroFilm();
  initFilters();
  initStories();
})();
