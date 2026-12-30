// The artwork at the top: many separate threads twisting into one band.
(function () {
  var canvas = document.getElementById("threads"), ctx = canvas.getContext("2d");
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W, H, colour, visible = true, last = 0;

  function resize() {
    var r = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * r; canvas.height = H * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    colour = ctx.createLinearGradient(0, H, W, 0);
    [[0, "#a8d3ea00"], [0.22, "#8fc4e2"], [0.45, "#2a4494"], [0.68, "#6f7fc4"], [0.86, "#ec7d5b"], [1, "#f7bfa8"]]
      .forEach(function (s) { colour.addColorStop(s[0], s[1]); });
    draw(still ? 4000 : performance.now());
  }

  function draw(ms) {
    var t = ms / 9000, n = 64;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = colour; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.62;
    for (var i = 0; i < n; i++) {
      var k = i / (n - 1) - 0.5;
      ctx.beginPath();
      for (var s = 0; s <= 70; s++) {
        var u = s / 70;
        var mid = H * (0.98 - 0.86 * u) + Math.sin(u * 5 + t * 2) * H * 0.09;
        var twist = Math.cos(u * 5.4 - t * 2 + k * 1.1);
        var y = mid + k * H * (0.62 - 0.22 * u) * twist;
        var x = W * (u * 1.12 - 0.04) + k * W * 0.2 * Math.sin(u * 5.4 - t * 2);
        if (s) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  }

  function loop(ms) {
    if (visible && ms - last > 32) { draw(ms); last = ms; }
    requestAnimationFrame(loop);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  if (!still) requestAnimationFrame(loop);
})();
