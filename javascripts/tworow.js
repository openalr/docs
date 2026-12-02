/* Two-row tables at phone width, as the alr-emit dashboard draws them (twoRowTable).
 * At 40rem or narrower, a content table of 4 or more columns keeps its first two columns
 * in the row. Every other cell is hidden there and repeated, as a "name: value" pair, in a
 * second row that the row's +/- button opens. One "Expand all" / "Collapse all" button sits
 * before the table. A wider screen keeps the full table. Without script, the table is whole. */
(function () {
  "use strict";
  var PHONE = "(max-width: 40rem)";
  var KEEP = 2;           // columns that stay in the row
  var MIN_COLUMNS = 4;    // narrower tables already fit
  var ROW_MORE = "Show more of this row";
  var ROW_FEWER = "Show less of this row";

  function text(node) { return (node.textContent || "").trim(); }

  function build(table, phone) {
    var headRow = table.tHead && table.tHead.rows[0];
    if (!headRow || headRow.cells.length < MIN_COLUMNS) { return; }
    var names = Array.prototype.map.call(headRow.cells, text);
    var more = [];
    for (var h = KEEP; h < headRow.cells.length; h++) { more.push(headRow.cells[h]); }
    var entries = [];
    Array.prototype.forEach.call(table.tBodies, function (body) {
      Array.prototype.slice.call(body.rows).forEach(function (tr) {
        var dl = document.createElement("dl");
        dl.className = "tworow-detail";
        for (var i = KEEP; i < tr.cells.length; i++) {
          var dt = document.createElement("dt");
          dt.textContent = names[i] || "";
          var dd = document.createElement("dd");
          dd.innerHTML = tr.cells[i].innerHTML;   // keeps links and code
          dl.appendChild(dt);
          dl.appendChild(dd);
          more.push(tr.cells[i]);
        }
        var detail = document.createElement("tr");
        detail.className = "tworow-detailrow";
        var holder = document.createElement("td");
        holder.colSpan = KEEP;
        holder.appendChild(dl);
        detail.appendChild(holder);
        tr.parentNode.insertBefore(detail, tr.nextSibling);
        var button = document.createElement("button");
        button.type = "button";
        button.className = "tworow-expander";
        var label = document.createElement("span");
        label.className = "tworow-label";
        while (tr.cells[0].firstChild) { label.appendChild(tr.cells[0].firstChild); }
        tr.cells[0].appendChild(button);
        tr.cells[0].appendChild(label);
        var entry = { button: button, detail: detail, open: false };
        button.addEventListener("click", function () { setOpen(entry, !entry.open); });
        entries.push(entry);
      });
    });
    var all = document.createElement("button");
    all.type = "button";
    all.className = "tworow-expandall";
    all.textContent = "Expand all";
    var wrap = table.closest(".md-typeset__table") || table;
    wrap.parentNode.insertBefore(all, wrap);
    all.addEventListener("click", function () {
      var on = all.textContent === "Expand all";
      entries.forEach(function (e) { setOpen(e, on); });
      all.textContent = on ? "Collapse all" : "Expand all";
    });

    function setOpen(entry, on) {
      entry.open = on;
      entry.detail.hidden = !on || !phone.matches;
      entry.button.textContent = on ? "−" : "+";
      entry.button.setAttribute("aria-expanded", on ? "true" : "false");
      entry.button.setAttribute("aria-label", on ? ROW_FEWER : ROW_MORE);
    }
    function layout() {
      var on = phone.matches;
      table.classList.toggle("tworow-on", on);
      more.forEach(function (c) { c.hidden = on; });
      entries.forEach(function (e) { e.button.hidden = !on; setOpen(e, e.open); });
      all.hidden = !on;
    }
    layout();
    try { phone.addEventListener("change", layout); }
    catch (old) { phone.addListener(layout); }
  }

  function init() {
    if (!window.matchMedia) { return; }
    var phone = window.matchMedia(PHONE);
    document.querySelectorAll(".md-typeset table:not([class])").forEach(function (t) {
      build(t, phone);
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
