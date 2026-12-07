import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";

const root = path.resolve("out");
const review = path.resolve(".impeccable/review");
fs.mkdirSync(review, { recursive: true });

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  let file = path.join(root, url);
  if (url.endsWith("/")) file = path.join(file, "index.html");
  if (!fs.existsSync(file) && !path.extname(file)) file += ".html";
  if (!fs.existsSync(file)) {
    console.log("MISSING", url, "->", path.relative(root, file));
    file = path.join(root, "404.html");
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));

const browser = await puppeteer.launch({
  headless: true,
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const targets = [
  { name: "desktop", width: 1440, height: 900, route: "/", file: "desktop.png" },
  { name: "desktop-dark", width: 1440, height: 900, route: "/", file: "desktop-dark.png" },
  { name: "mobile", width: 390, height: 844, route: "/", file: "mobile.png" },
  { name: "blog", width: 1440, height: 900, route: "/blog/", file: "blog.png" },
  { name: "post", width: 1440, height: 900, route: "/blog/learning-new-tech/", file: "post.png" },
  { name: "notfound", width: 1024, height: 768, route: "/missing/", file: "notfound.png" },
];

const problems = [];
for (const target of targets) {
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    if (request.url().includes("/_vercel/")) request.abort();
    else request.continue();
  });
  await page.setViewport({ width: target.width, height: target.height, deviceScaleFactor: 1 });
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`${target.name}: console ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`${target.name}: pageerror ${err.message} ${err.stack || ""}`));
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${target.name}: HTTP ${response.status()} ${response.url()}`);
  });
  if (target.name === "desktop-dark") {
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  }
  await page.goto(`http://127.0.0.1:4173${target.route}`, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  if (target.name === "desktop-dark") {
    const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    if (!isDark) {
      await page.click(".ref-theme");
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  await page.screenshot({ path: path.join(review, target.file), fullPage: true });
  if (target.name === "desktop") {
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
    }));
    problems.push(`desktop metrics ${JSON.stringify(overflow)}`);
    const flip = await page.$(".ref-foot button.ref-flip");
    if (flip) {
      await flip.click();
      await new Promise((r) => setTimeout(r, 900));
      const flippedState = await page.evaluate(() => document.querySelector(".ref-card")?.getAttribute("data-flipped"));
      problems.push(`flip state ${flippedState}`);
      await page.screenshot({ path: path.join(review, "desktop-flipped.png"), fullPage: true });
    }
  }
  if (target.name === "mobile") {
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    problems.push(`mobile metrics ${JSON.stringify(overflow)}`);
  }
  await page.close();
}

await browser.close();
server.close();
console.log(problems.join("\n"));
