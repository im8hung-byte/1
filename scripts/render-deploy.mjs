#!/usr/bin/env node
/**
 * Trigger a Render deploy only when this process is started on purpose.
 * It does not choose a commit, clear the cache, or change auto-deploy.
 * Those happen only when the matching flag is present.
 *
 * Required env: RENDER_API_KEY, RENDER_SERVICE_ID
 * Required flag: --confirm
 * Optional, only when explicitly requested: --commit <sha>  --clear-cache
 */

const args = process.argv.slice(2);

if (!args.includes("--confirm")) {
  console.error("Refusing. A deploy starts only with --confirm, and only when you have said to deploy.");
  process.exit(2);
}

const key = process.env.RENDER_API_KEY?.trim();
const serviceId = process.env.RENDER_SERVICE_ID?.trim();
if (!key || !serviceId) {
  console.error("Refusing. RENDER_API_KEY and RENDER_SERVICE_ID are not set. Nothing was sent.");
  process.exit(2);
}

const body = {};
const commitAt = args.indexOf("--commit");
if (commitAt !== -1) {
  const sha = args[commitAt + 1];
  if (!sha || sha.startsWith("--")) {
    console.error("Refusing. --commit needs the sha you named.");
    process.exit(2);
  }
  body.commitId = sha;
}
body.clearCache = args.includes("--clear-cache") ? "clear" : "do_not_clear";

const response = await fetch(`https://api.render.com/v1/services/${encodeURIComponent(serviceId)}/deploys`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const text = await response.text();
if (!response.ok) {
  console.error(`Render answered ${response.status}. No deploy was confirmed.`);
  console.error(text.slice(0, 500));
  process.exit(1);
}
console.log(text);
