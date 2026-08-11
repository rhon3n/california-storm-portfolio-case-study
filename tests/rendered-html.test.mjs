import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://portfolio.test/", {
      headers: { accept: "text/html", host: "portfolio.test" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the complete California Storm case study", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /California Storm WordPress experience rebuild/);
  assert.match(html, /A public site built around the information families need/);
  assert.match(html, /Simplify the path without breaking the systems behind it/);
  assert.match(html, /Start with content and data ownership/);
  assert.match(html, /Keep the useful systems\. Rebuild the experience around them\./);
  assert.match(html, /Clearer paths for teams, dates, and applications/);
  assert.match(html, /A documented system for safe changes/);
  assert.match(html, /A clearer product experience, built to be maintained/);
  assert.match(html, /View the redesigned experience/);
  assert.match(html, /Explore more work/);
  assert.match(html, /Continue exploring/);
  assert.match(html, /Before · legacy production/);
  assert.match(html, /After · redesigned system/);

  const closingIndex = html.indexOf("A clearer product experience, built to be maintained");
  const ctaIndex = html.indexOf("View the redesigned experience");
  assert.ok(closingIndex > -1 && closingIndex < ctaIndex, "Closing must precede calls to action");
  assert.match(html, /<button[^>]+disabled[^>]*>[^<]*<img[^>]+external-link\.svg/s);
});

test("emits request-aware social metadata and verified project facts", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /property="og:image" content="http:\/\/portfolio\.test\/og\.png"/);
  assert.match(html, /name="twitter:image" content="http:\/\/portfolio\.test\/og\.png"/);
  assert.match(html, /104 published pages inventoried/);
  assert.match(html, /Four purpose-built WordPress plugins/);
  assert.match(html, /17 branded templates/);
  assert.match(html, /76 retained player records/);
});

test("ships and renders every approved editorial SVG", async () => {
  const assets = [
    "hero/portfolio-operator-system.svg",
    "diagrams/operator-loop.svg",
    "projects/california-storm-system.svg",
    "projects/measure-coffee-system.svg",
    "projects/shader-studio-system.svg",
    "icons/arrow-up-right.svg",
    "icons/external-link.svg",
    "icons/system.svg",
    "icons/field-note.svg",
    "icons/code.svg",
    "icons/layers.svg",
  ];
  const response = await render();
  const html = await response.text();

  for (const asset of assets) {
    await access(`${root}/public/media/${asset}`);
    assert.match(html, new RegExp(`/media/${asset.replaceAll("/", "\\/")}`));
  }
});

test("all eleven approved product captures are present and referenced", async () => {
  const page = await readFile(`${root}/app/ComparisonGallery.tsx`, "utf8");
  const captures = [
    "after-form-mobile.jpg",
    "after-home-mobile.jpg",
    "before-home-mobile.jpg",
    "after-hall-desktop.jpg",
    "before-hall-desktop.jpg",
    "after-schedule-desktop.jpg",
    "before-schedule-desktop.jpg",
    "after-tryouts-desktop.jpg",
    "before-tryouts-desktop.jpg",
    "after-home-desktop.jpg",
    "before-home-desktop.jpg",
  ];

  for (const capture of captures) {
    await access(`${root}/public/comparisons/${capture}`);
    assert.match(page, new RegExp(capture.replace(".", "\\.")));
  }
});
