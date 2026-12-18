(function () {
  var root = document.documentElement;
  var themeToggle = document.querySelector(".theme-toggle");
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.querySelector(".site-nav");
  var yearEl = document.getElementById("year");

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("ciz-theme", theme);
    } catch (e) {
      /* ignore */
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
    setTheme(currentTheme());
  }

  var navBackdrop = document.querySelector(".nav-backdrop");

  function setNavOpen(open) {
    if (!siteNav || !navToggle) return;
    siteNav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (navBackdrop) {
      if (open) navBackdrop.removeAttribute("hidden");
      else navBackdrop.setAttribute("hidden", "");
    }
  }

  function closeNav() {
    setNavOpen(false);
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!siteNav.classList.contains("is-open"));
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    if (navBackdrop) {
      navBackdrop.addEventListener("click", closeNav);
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Photo slideshow — advances every 2 seconds */
  var slideshow = document.querySelector(".slideshow");
  if (slideshow) {
    var slides = Array.prototype.slice.call(slideshow.querySelectorAll(".slide"));
    var dotsWrap = slideshow.querySelector(".slide-dots");
    var prevBtn = slideshow.querySelector(".slide-prev");
    var nextBtn = slideshow.querySelector(".slide-next");
    var intervalMs = Number(slideshow.getAttribute("data-interval")) || 2000;
    var index = Math.max(
      0,
      slides.findIndex(function (slide) {
        return slide.classList.contains("is-active");
      })
    );
    var timer = null;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function goTo(nextIndex) {
      if (!slides.length) return;
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
      });
      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
          var active = i === index;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-selected", active ? "true" : "false");
        });
      }
    }

    function next() {
      goTo(index + 1);
    }

    function prev() {
      goTo(index - 1);
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      stop();
      if (reduceMotion || slides.length < 2) return;
      timer = setInterval(next, intervalMs);
    }

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slide-dot" + (i === index ? " is-active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", "Show photo " + (i + 1));
        dot.setAttribute("aria-selected", i === index ? "true" : "false");
        dot.addEventListener("click", function () {
          goTo(i);
          start();
        });
        dotsWrap.appendChild(dot);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        prev();
        start();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        next();
        start();
      });
    }

    slideshow.addEventListener("mouseenter", stop);
    slideshow.addEventListener("mouseleave", start);
    slideshow.addEventListener("focusin", stop);
    slideshow.addEventListener("focusout", function (event) {
      if (!slideshow.contains(event.relatedTarget)) start();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });

    goTo(index);
    start();
  }

  /* Get Involved form → WhatsApp message */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = (document.getElementById("name") || {}).value || "";
      var interest = (document.getElementById("interest") || {}).value || "";
      var message = (document.getElementById("message") || {}).value || "";
      var text =
        "Hello Climate Intuition Zimbabwe,%0A%0A" +
        "Name: " + encodeURIComponent(name.trim()) + "%0A" +
        "Interest: " + encodeURIComponent(interest) + "%0A" +
        "Message: " + encodeURIComponent(message.trim());
      window.open("https://wa.me/263772446682?text=" + text, "_blank", "noopener,noreferrer");
      var status = document.getElementById("form-status");
      if (status) status.textContent = "Opening WhatsApp…";
    });
  }
})();
