// Form logic only: no page access, so it can be tested with Node.
var LeonhardRequest = (function () {
  function clean(v) { return String(v == null ? "" : v).trim(); }

  function validate(d) {
    var errors = {};
    var email = clean(d.email);
    if (!clean(d.name)) errors.name = "Enter your name.";
    if (!email) errors.email = "Enter your email so we can reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Check this. It should look like name@example.com.";
    if (!clean(d.need)) errors.need = "Tell us what you need, even in one line.";
    return errors;
  }

  function buildMessage(d) {
    return [
      "Hello Leonhard Solutions, I would like to request a service.",
      "",
      "Name: " + clean(d.name),
      "Email: " + clean(d.email),
      "Service: " + (clean(d.service) || "Something else"),
      "",
      "What I need:",
      clean(d.need)
    ].join("\n");
  }

  function emailLink(address, d) {
    address = clean(address);
    if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(address)) return null;
    return "mailto:" + address +
      "?subject=" + encodeURIComponent("Service request from " + clean(d.name)) +
      "&body=" + encodeURIComponent(buildMessage(d).replace(/\r?\n/g, "\r\n"));
  }

  return { validate: validate, buildMessage: buildMessage, emailLink: emailLink };
})();
if (typeof module !== "undefined") module.exports = LeonhardRequest;
