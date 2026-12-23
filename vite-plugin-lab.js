// Two build-time jobs for the home page:
//
// 1. Finds the pages in public/ that have link-preview (og:) tags and hands them to
//    Home.jsx as "virtual:public-pages", so the home page never needs a manual list.
//      - A page with no og:image is not listed.
//      - <meta name="lab-listing" content="hidden"> keeps a page off the list.
//      - <meta property="article:published_time" content="YYYY-MM-DD"> sets the order,
//        newest first. Pages without it come last.
//    Hidden pages are left out of the bundle entirely, not just out of view.
//
// 2. Writes dist/experiments/<name>/index.html for each simulation, a copy of the app's
//    page with that simulation's own preview tags. WhatsApp does not run JavaScript, so
//    the tags have to be in the HTML that is served.
import fs from "node:fs";
import path from "node:path";
import { experiments } from "./src/experiments/list.js";

const SITE = "https://interactive-lab.vercel.app";
const ID = "virtual:public-pages";

const ENTITIES = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&" };
const decode = (s) => s.replace(/&(lt|gt|quot|#39|amp);/g, (e) => ENTITIES[e]);
const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function readMeta(html) {
  const meta = {};
  const visible = html.replace(/<!--[\s\S]*?-->/g, "");
  for (const [tag] of visible.matchAll(/<meta\b[^>]*>/gi)) {
    const key = tag.match(/\b(?:name|property)="([^"]*)"/i);
    const value = tag.match(/\bcontent="([^"]*)"/i);
    if (key && value) meta[key[1].toLowerCase()] = decode(value[1]);
  }
  return meta;
}

export function findPages(publicDir) {
  return fs
    .readdirSync(publicDir, { recursive: true })
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => ({ file: f, meta: readMeta(fs.readFileSync(path.join(publicDir, f), "utf8")) }))
    .filter(({ meta }) => meta["og:image"] && meta["og:title"] && meta["lab-listing"] !== "hidden")
    .map(({ file, meta }) => ({
      title: meta["og:title"],
      description: meta["og:description"] ?? meta.description ?? "",
      image: meta["og:image"].replace(SITE, ""),
      link: "/" + file.replace(/(^|\/)index\.html$/, "$1"),
      date: meta["article:published_time"] ?? "",
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

function previewTags({ title, description, link, image }) {
  const t = escape(title);
  const d = escape(description);
  return `<!-- preview:start -->
    <meta name="description" content="${d}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Interactive Lab" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:image" content="${SITE}${image}" />
    <meta property="og:image:alt" content="${t}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:url" content="${SITE}${link}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${SITE}${image}" />
    <!-- preview:end -->`;
}

export default function lab() {
  let config;
  return {
    name: "lab",
    configResolved(c) {
      config = c;
    },
    resolveId: (id) => (id === ID ? "\0" + ID : null),
    load(id) {
      if (id === "\0" + ID) return `export default ${JSON.stringify(findPages(config.publicDir))}`;
    },
    // The dev server, unlike Vercel, does not serve public/foo/index.html at /foo/
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [url, query] = req.url.split("?");
        if (url !== "/" && url.endsWith("/") && fs.existsSync(path.join(config.publicDir, url, "index.html"))) {
          req.url = url + "index.html" + (query ? "?" + query : "");
        }
        next();
      });
    },
    writeBundle({ dir }) {
      const home = fs.readFileSync(path.join(dir, "index.html"), "utf8");
      const block = /<!-- preview:start -->[\s\S]*<!-- preview:end -->/;
      if (!block.test(home)) throw new Error("index.html has lost its preview:start / preview:end comments");
      for (const exp of experiments) {
        const html = home
          .replace(block, () => previewTags(exp))
          .replace(/<title>[^<]*/, () => `<title>${escape(exp.title)} — Interactive Lab`);
        const out = path.join(dir, exp.link);
        fs.mkdirSync(out, { recursive: true });
        fs.writeFileSync(path.join(out, "index.html"), html);
      }
    },
  };
}
