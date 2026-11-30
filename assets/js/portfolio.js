(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i * 60, 240) + "ms";
      observer.observe(el);
    });
  }

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var clockEl = document.getElementById("clock");
  if (clockEl) {
    var clockFormat;
    try {
      clockFormat = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      });
    } catch (e) {
      clockFormat = null;
    }

    function renderClock() {
      var now = new Date();
      var label;
      if (clockFormat) {
        label = clockFormat.format(now);
      } else {
        label = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      }
      clockEl.textContent = label;
      clockEl.setAttribute("datetime", now.toISOString());
    }

    renderClock();
    setInterval(renderClock, 15000);
  }

  function legacyCopy(value) {
    var field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  function selectAddress(button) {
    var card = button.closest(".coin") || button.parentNode;
    var target = card ? card.querySelector(".addr") : null;
    if (!target || !window.getSelection) {
      return;
    }
    var range = document.createRange();
    range.selectNodeContents(target);
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    var label = button.querySelector(".copy-label");
    var original = label ? label.textContent : "";
    var timer = null;

    function flash(ok) {
      button.classList.toggle("done", ok);
      if (!ok) {
        selectAddress(button);
      }
      if (label) {
        label.textContent = ok ? "Copied" : "Ctrl+C";
      }
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(function () {
        button.classList.remove("done");
        if (label) {
          label.textContent = original;
        }
      }, 1800);
    }

    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      if (!value) {
        return;
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(function () {
          flash(true);
        }, function () {
          flash(legacyCopy(value));
        });
      } else {
        flash(legacyCopy(value));
      }
    });
  });
})();
