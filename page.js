(function () {
  var form = document.getElementById("form");
  var status = document.getElementById("status");
  var fields = ["name", "email", "need"];

  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () { form.elements.service.value = link.dataset.service; });
  });

  // Links from other pages name the service: index.html?service=Software%20support#request
  var asked = new URLSearchParams(location.search).get("service");
  if (asked && Array.from(form.elements.service.options).some(function (o) { return o.value === asked; })) form.elements.service.value = asked;

  if (SITE_CONFIG.email) {
    var direct = document.getElementById("direct");
    direct.textContent = "Or write to us directly: " + SITE_CONFIG.email;
    direct.hidden = false;
  }

  function showErrors(errors) {
    fields.forEach(function (f) {
      document.getElementById(f + "-error").textContent = errors[f] || "";
      form.elements[f].setAttribute("aria-invalid", errors[f] ? "true" : "false");
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = {};
    fields.concat("service").forEach(function (f) { data[f] = form.elements[f].value; });
    var errors = LeonhardRequest.validate(data);
    showErrors(errors);
    status.textContent = "";
    var first = fields.find(function (f) { return errors[f]; });
    if (first) { form.elements[first].focus(); return; }

    var link = LeonhardRequest.emailLink(SITE_CONFIG.email, data);
    if (!link) {
      status.textContent = "Nothing was sent: our email address hasn’t been added to this site yet.";
      return;
    }
    status.textContent = "Your email app should open with the request filled in. Press send there to finish.";
    window.location.href = link;
  });
})();
