/* Worked Example images: each image under examples/img/ shows as a thumbnail in the page and
 * opens full size over a dimmed page on click (Enter or Space from the keyboard). Esc, a click
 * or the close button closes it. Without script, the image is simply shown at its thumbnail width. */
(function () {
  "use strict";
  var overlay = null, shown = null, opener = null;

  function close() {
    if (!overlay) { return; }
    overlay.hidden = true;
    document.body.classList.remove("zoom-open");
    if (opener) { opener.focus(); opener = null; }
  }

  function open(img) {
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "zoom-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "zoom-close";
      btn.setAttribute("aria-label", "Close the image");
      btn.textContent = "×";
      shown = document.createElement("img");
      shown.className = "zoom-full";
      overlay.appendChild(btn);
      overlay.appendChild(shown);
      overlay.addEventListener("click", close);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !overlay.hidden) { close(); }
      });
      document.body.appendChild(overlay);
    }
    shown.src = img.currentSrc || img.src;
    shown.alt = img.alt || "";
    overlay.setAttribute("aria-label", img.alt || "Image");
    overlay.hidden = false;
    document.body.classList.add("zoom-open");
    opener = img;
    overlay.querySelector(".zoom-close").focus();
  }

  function init() {
    document.querySelectorAll('.md-typeset img[src*="examples/img/"], .md-typeset img[src^="img/"], .md-typeset img[src^="../img/"]').forEach(function (img) {
      img.classList.add("zoom-thumb");
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("title", "Show full size");
      img.addEventListener("click", function () { open(img); });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
      });
    });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
