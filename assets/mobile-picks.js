// Mobile games: Home and Games show 5 at random (re-drawn every visit); /mobile shows them all.
// The list (data/mobile-games.json) is written by the Wonderland Framework's site publisher.
(function () {
  var box = document.getElementById("mobile-picks");
  if (!box) return;
  var all = box.hasAttribute("data-all");
  var esc = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  fetch("/data/mobile-games.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : []; }).then(function (games) {
    games = (games || []).filter(function (g) { return g && g.slug && g.name; });
    var section = box.closest("[data-mobile-section]");
    if (!games.length) { if (section) section.hidden = true; return; }
    for (var i = games.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = games[i]; games[i] = games[j]; games[j] = t; }
    if (!all) games = games.slice(0, 5);
    box.innerHTML = games.map(function (g) {
      var stores = (g.appStore ? '<a class="btn ghost small" href="' + esc(g.appStore) + '" target="_blank" rel="noopener">App Store</a>' : "") +
                   (g.playStore ? '<a class="btn ghost small" href="' + esc(g.playStore) + '" target="_blank" rel="noopener">Google Play</a>' : "");
      return '<article class="card reveal in" id="m-' + esc(g.slug) + '">' +
        '<div class="art"><img class="item logo-art" src="' + esc(g.icon || "/assets/logos/march-hare.webp") + '" alt="' + esc(g.name) + ' icon" loading="lazy"></div>' +
        '<div class="card-body"><div class="meta"><span class="chip">Mobile</span>' + (g.genre ? '<span class="chip">' + esc(g.genre) + "</span>" : "") + "</div>" +
        '<h3><a class="card-link" href="/' + esc(g.slug) + '/">' + esc(g.name) + "</a></h3><p>" + esc(g.blurb) + "</p>" +
        '<div class="card-actions"><a class="btn" href="/' + esc(g.slug) + '/">Explore →</a>' + stores + "</div></div></article>";
    }).join("");
  }).catch(function () { var s = box.closest("[data-mobile-section]"); if (s) s.hidden = true; });
})();
