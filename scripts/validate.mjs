import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const missing = [];
const pages = fs.readdirSync(root).filter((file) => file.endsWith(".html"));

for (const page of pages) {
  const source = fs.readFileSync(path.join(root, page), "utf8");
  for (const match of source.matchAll(/(?:src|href)="([^"]+)"/g)) {
    let reference = match[1];
    if (/^(?:https?:|mailto:|tel:|#|\/|javascript:)/.test(reference)) continue;
    reference = reference.split(/[?#]/)[0];
    if (reference && !fs.existsSync(path.resolve(root, path.dirname(page), reference))) {
      missing.push(`${page}: ${reference}`);
    }
  }
}

for (const stylesheet of ["assets/css/site.css", "assets/css/products.css", "assets/css/onboard.css"]) {
  const source = fs.readFileSync(path.join(root, stylesheet), "utf8");
  for (const match of source.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    const reference = match[1];
    if (reference.startsWith("data:")) continue;
    if (!fs.existsSync(path.resolve(root, path.dirname(stylesheet), reference))) {
      missing.push(`${stylesheet}: ${reference}`);
    }
  }
}

JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));

if (missing.length) {
  console.error(`Missing local assets:\n${missing.join("\n")}`);
  process.exit(1);
}

console.log(`Validated ${pages.length} HTML pages, shared assets, and vercel.json.`);
