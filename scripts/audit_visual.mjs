import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.AUDIT_BASE_URL || "http://127.0.0.1:4001";
const origin = new URL(baseUrl).origin;
const output = path.resolve(process.argv[2] || "test-results/visual");
const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];
const pages = [
  { name: "home", route: "/", sections: { evidence: "#evidence", projects: ".project-row", capabilities: ".competency-section", photography: ".photography-teaser" } },
  { name: "projects", route: "/projects/", sections: { index: ".project-index" } },
  ...["bhtom", "alps", "scientific-data-processing", "telescope-software-automation"].map((name) => ({
    name, route: `/projects/${name}/`, sections: { scale: ".case-metrics", system: ".system-section" }
  })),
  { name: "experience", route: "/experience/", sections: { record: ".experience-list" } },
  { name: "about", route: "/about/", sections: { profile: ".about-profile", record: ".professional-record" } },
  { name: "cv", route: "/cv/", sections: { document: ".cv-feature" } },
  { name: "contact", route: "/contact/", sections: { details: ".contact-panel" } },
  { name: "personal", route: "/personal/", sections: { photography: ".personal-feature" } },
  { name: "gallery", route: "/gallery/?sort=date-desc&theme=classic" },
  { name: "photo", route: "/gallery/photo/2022-03-23_03-38-50/" },
  ...["teaching", "am1", "am2", "mmwa", "bash", "fortran", "python", "posts", "slowo-analyzer"].map((name) => ({
    name, route: `/${name}/`
  })),
  { name: "404", route: "/404.html" }
];

async function capture(page, name, viewport, result) {
  const invalidImages = await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.images].filter((image) => {
      const rect = image.getBoundingClientRect();
      return rect.width && rect.height && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight;
    });
    const failures = await Promise.all(images.map((image) => image.decode().then(
      () => null,
      () => image.currentSrc || image.src
    )));
    return failures.filter(Boolean);
  });
  result.errors.push(...invalidImages.map((src) => `Image could not be decoded: ${src}`));
  await page.screenshot({ path: path.join(output, `${name}-${viewport.width}.png`), animations: "disabled" });
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const report = [];

try {
  await Promise.all(viewports.map(async (viewport) => {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
    try {
      for (const { name, route, sections = {} } of pages) {
        const page = await context.newPage();
        const result = { route, width: viewport.width, errors: [] };
        report.push(result);
        page.on("pageerror", (error) => result.errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") result.errors.push(message.text());
        });
        page.on("response", (response) => {
          const url = new URL(response.url());
          if (response.status() >= 400 && url.origin === origin) result.errors.push(`HTTP ${response.status()} ${url.pathname}`);
        });

        try {
          const response = await page.goto(new URL(route, baseUrl).href, { waitUntil: "load" });
          if (!response?.ok()) throw new Error(`Navigation returned HTTP ${response?.status()}`);
          if (name === "gallery") await page.locator(".timeline-chip").first().waitFor();
          await capture(page, name, viewport, result);
          const geometry = await page.evaluate(() => {
            const heading = document.querySelector(".page-intro h1, .home-hero h1");
            const heroBottom = heading?.getBoundingClientRect().bottom;
            const clippedHeadlines = [...document.querySelectorAll("main h1, main h2")].filter((title) => {
              const range = document.createRange();
              range.selectNodeContents(title);
              const rect = range.getBoundingClientRect();
              return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1);
            }).map((title) => title.textContent.trim());
            return {
              overflow: document.documentElement.scrollWidth - innerWidth,
              clippedHeadlines,
              heroHeadingBelowFold: heroBottom !== undefined && heroBottom > innerHeight + 1
            };
          });
          Object.assign(result, geometry);

          if (viewport.width === 390 || viewport.width === 1440) {
            for (const [label, selector] of Object.entries(sections)) {
              await page.locator(selector).first().evaluate((section) => {
                const header = document.querySelector(".site-header");
                const offset = header && getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
                scrollTo(0, section.getBoundingClientRect().top + scrollY - offset);
              });
              await capture(page, `${name}-${label}`, viewport, result);
            }
          }
        } catch (error) {
          result.errors.push(error.message);
        } finally {
          await page.close();
        }
      }
    } finally {
      await context.close();
    }
  }));
} finally {
  await browser.close();
  report.sort((left, right) => left.width - right.width || left.route.localeCompare(right.route));
  await writeFile(path.join(output, "report.json"), JSON.stringify(report, null, 2) + "\n");
}

const failures = report.filter(({ overflow, clippedHeadlines, heroHeadingBelowFold, errors }) =>
  overflow > 1 || clippedHeadlines?.length || heroHeadingBelowFold || errors.length
);
for (const failure of failures) console.error(failure);
console.log(`[visual] ${report.length} page/viewport pairs, ${failures.length} with issues. Output: ${output}`);
if (failures.length) process.exitCode = 1;
