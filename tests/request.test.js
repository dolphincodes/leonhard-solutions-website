const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("../request.js");
const ok = { name: "Anu", email: "anu@example.com", service: "Websites", need: "Shop & stock #1\nബിൽ വേണം" };

test("accepts a complete request", () => {
  assert.deepEqual(R.validate(ok), {});
});
test("rejects blank and spaces-only fields", () => {
  assert.deepEqual(Object.keys(R.validate({ name: " ", email: "", need: "\n " })), ["name", "email", "need"]);
});
test("rejects a bad email, including a phone number", () => {
  for (const email of ["9000000000", "anu@", "anu@example", "a b@example.com"]) assert.ok(R.validate({ ...ok, email }).email, email);
});
test("email link keeps the whole message", () => {
  const u = new URL(R.emailLink("hello@example.com", ok));
  assert.equal(u.pathname, "hello@example.com");
  assert.equal(u.searchParams.get("body").replace(/\r\n/g, "\n"), R.buildMessage(ok));
});
test("no link when our address is missing or wrong", () => {
  for (const a of ["", "hello", "hello@example"]) assert.equal(R.emailLink(a, ok), null);
});
test("service falls back to something else", () => {
  assert.match(R.buildMessage({ ...ok, service: "" }), /Service: Something else/);
});
