import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const live = process.argv.includes("--live");
const origin = "https://omt-assist.org";
const contact = "https://github.com/OMT-Global/omt-assist.org/security/advisories/new";

async function read(path) {
  if (!live) return readFile(path === "/" ? "out/index.html" : "out" + path, "utf8");
  const response = await fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000)
  });
  assert.equal(response.status, 200, path + " must return 200");
  return response.text();
}

const home = await read("/");
assert.match(home, /<link rel="canonical" href="https:\/\/omt-assist\.org\/"\s*\/?>/);
const sitemap = await read("/sitemap.xml");
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]), [origin + "/"]);
assert.ok((await read("/robots.txt")).includes("Sitemap: " + origin + "/sitemap.xml"));

const security = await read("/.well-known/security.txt");
assert.ok(security.split("\n").includes("Contact: " + contact), "Check the private reporting URL");
const expiry = Date.parse(security.match(/^Expires: (.+)$/m)?.[1]);
assert.ok(expiry > Date.now() + 30 * 86400000, "Review the contact and renew security.txt within 30 days");

const profile = JSON.parse(await read("/profile.json"));
assert.deepEqual(JSON.parse(await read("/agent-profile.json")), profile);
assert.equal(profile.schemaVersion, 1);
assert.deepEqual(profile.access.publicActions, []);
assert.ok(Array.isArray(JSON.parse(await read("/projects.json")).projects));
assert.deepEqual(JSON.parse(await read("/resume.json")).experience, []);

if (live) {
  const path = "/agent-profile.json?source=site-check";
  const redirect = await fetch("https://www.omt-assist.org" + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000)
  });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get("location"), origin + path);
}
console.log(live ? "Public website checks passed" : "Static export checks passed");
