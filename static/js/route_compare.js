// Route comparison selectors. Data comes from route_videos.js (window.ROUTE_VIDEOS).
(function () {
  // What the vehicle has to do on each route (shown in the route pickers).
  // Routes missing here fall back to a cleaned-up version of the route name.
  var ROUTE_LABELS = {
    // Bench2Drive
    "enter-actor-flow-004": "Merge into a dense flow of traffic",
    "hazard-at-side-lane-002": "Pass cyclists riding in the side lane",
    "merger-into-slow-traffic-v2-005": "Merge into slow-moving traffic",
    "non-signalized-junction-right-turn-003": "Turn right at a stop sign, yielding to cross traffic",
    "pedestrian-crossing-004": "Stop for pedestrians crossing the road",
    "signalized-junction-left-turn-001": "Turn left at a traffic light, yielding to oncoming traffic",
    "signalized-junction-right-turn-004": "Turn right at a traffic light",
    "vehicle-turning-route-pedestrian-003": "Turn and wait for a pedestrian to cross",
    // Fail2Drive
    "generalization-custom-obstacles-1024": "Avoid an unusual obstacle",
    "generalization-fully-blocked-1032": "Stop for the fire truck blocking the road",
    "generalization-hard-brake-1036": "Brake for a suddenly stopping car",
    "generalization-image-on-object-1041": "Ignore the pedestrian image on the roadside object",
    "generalization-obscured-stop-1046": "Stop at an obscured stop sign",
    "generalization-pedestrian-other-blocker-1072": "Stop for a pedestrian stepping out from behind an obstacle",
    "generalization-pedestrians-on-road-1085": "Avoid pedestrians walking on the road",
    "generalization-right-of-way-1056": "Yield the right of way at an intersection",
    "generalization-wall-1097": "Stop for the trick wall",
  };

  function prettyRoute(route) {
    if (ROUTE_LABELS[route]) return ROUTE_LABELS[route];
    var m = route.match(/^(generalization-)?(.*)-(\d+)$/);
    if (!m) return route;
    var name = m[2].replace(/-/g, " ");
    name = name.charAt(0).toUpperCase() + name.slice(1);
    return name;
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
    setup("baseline-select", "baseline-videos", data.baselines || [], [
      { key: "residual", label: "Residual RL (mixed)" },
      { key: "yay", label: "YAY Robot (mixed)" },
      { key: "harp", label: "HARP + FLUTE (mixed)" },
    ], "generalization-wall-1097");
    setup("policy-select", "policy-videos", data.policies, [
      { key: "pi05", label: "π0.5", tex: "\\pi^{\\text{AD}}_{0.5}" },
      { key: "steervla", label: "SteerVLA" },
      { key: "mixed", label: "Mixed" },
    ]);
  });
})();
