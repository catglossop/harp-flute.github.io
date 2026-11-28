// Route comparison selectors. Data comes from route_videos.js (window.ROUTE_VIDEOS).
(function () {
  function prettyRoute(route) {
    var m = route.match(/^(generalization-)?(.*)-(\d+)$/);
    if (!m) return route;
    var name = m[2].replace(/-/g, " ");
    name = name.charAt(0).toUpperCase() + name.slice(1);
    return name + " (" + m[3] + ")";
  }

  function benchmark(route) {
    return route.indexOf("generalization-") === 0 ? "Fail2Drive" : "Bench2Drive";
  }

  function fillSelect(select, rows) {
    var groups = {};
    rows.forEach(function (row, i) {
      var b = benchmark(row.route);
      if (!groups[b]) {
        groups[b] = document.createElement("optgroup");
        groups[b].label = b;
      }
      var opt = document.createElement("option");
      opt.value = i;
      opt.textContent = prettyRoute(row.route);
      groups[b].appendChild(opt);
    });
    ["Bench2Drive", "Fail2Drive"].forEach(function (b) {
      if (groups[b]) select.appendChild(groups[b]);
    });
  }

  // Render LaTeX into el with KaTeX if it loaded; otherwise keep the plain-text fallback.
  function renderTex(el, tex) {
    if (window.katex && tex) katex.render(tex, el, { throwOnError: false });
  }

  function videoCell(cell, clip) {
    var col = document.createElement("div");
    col.className = "column route-video";
    var head = document.createElement("div");
    head.className = "route-video-header";
    var name = document.createElement("span");
    name.className = "route-video-label";
    name.textContent = cell.label;
    renderTex(name, cell.tex);
    head.appendChild(name);
    if (clip) {
      var ds = document.createElement("span");
      ds.className = "tag ds-tag " + (clip.ds >= 100 ? "is-success" : clip.ds >= 60 ? "is-warning" : "is-danger");
      ds.textContent = "DS " + clip.ds.toFixed(1);
      head.appendChild(ds);
    }
    col.appendChild(head);
    if (clip) {
      var v = document.createElement("video");
      v.src = clip.src;
      v.controls = v.muted = v.autoplay = v.loop = v.playsInline = true;
      v.preload = "metadata";
      col.appendChild(v);
    } else {
      var p = document.createElement("div");
      p.className = "placeholder placeholder-video";
      p.textContent = "No video for this route";
      col.appendChild(p);
    }
    return col;
  }

  function setup(selectId, targetId, rows, cells, defaultRoute) {
    var select = document.getElementById(selectId);
    var target = document.getElementById(targetId);
    if (!select || !target) return;
    fillSelect(select, rows);
    function render() {
      var row = rows[select.value];
      target.innerHTML = "";
      cells.forEach(function (c) { target.appendChild(videoCell(c, row[c.key])); });
    }
    select.addEventListener("change", render);
    var defaultIdx = rows.findIndex(function (r) { return r.route === defaultRoute; });
    select.value = defaultIdx >= 0 ? defaultIdx : select.querySelector("option").value;
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".tex[data-tex]").forEach(function (el) {
      renderTex(el, el.getAttribute("data-tex"));
    });
    var data = window.ROUTE_VIDEOS;
    if (!data) return;
    setup("base-harp-select", "base-harp-videos", data.baseVsHarp, [
      { key: "base", label: "Base (mixed)" },
      { key: "harp", label: "HARP + FLUTE (mixed)" },
    ], "generalization-wall-1097");
    setup("policy-select", "policy-videos", data.policies, [
      { key: "pi05", label: "π0.5", tex: "\\pi^{\\text{AD}}_{0.5}" },
      { key: "steervla", label: "SteerVLA" },
      { key: "mixed", label: "Mixed" },
    ]);
  });
})();
