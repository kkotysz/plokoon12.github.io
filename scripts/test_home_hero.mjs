import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = (process.env.AUDIT_BASE_URL || "http://127.0.0.1:4001").replace(/\/$/, "");
const browser = await chromium.launch({ headless: true });
const failures = [];

async function runTest(name, test) {
  try {
    await test();
    console.log(`[hero] ${name}: OK`);
  } catch (error) {
    failures.push({ name, error });
    console.error(`[hero] ${name}: FAILED`);
  }
}

async function openHome(options = {}) {
  const context = await browser.newContext({
    javaScriptEnabled: options.javaScriptEnabled ?? true,
    viewport: options.viewport || { width: 360, height: 800 },
    reducedMotion: options.reducedMotion || "no-preference"
  });

  if (options.saveData) {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        configurable: true,
        value: { saveData: true }
      });
    });
  }

  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/`, { waitUntil: "load", timeout: 30_000 });
  assert.ok(response?.ok(), `Home returned HTTP ${response?.status() ?? "no response"}`);

  return { context, page, consoleErrors };
}

async function closeHome(context, consoleErrors) {
  await context.close();
  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join(" | ")}`);
}

await runTest("compact navigation keeps keyboard focus in the visible UI", async () => {
  const { context, page, consoleErrors } = await openHome({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce"
  });
  const toggle = page.getByRole("button", { name: "Menu" });
  const main = page.getByRole("main");
  const navigation = page.getByRole("navigation", { name: "Primary" });
  const isFocused = (locator) => locator.evaluate((element) => element === document.activeElement);

  try {
    await toggle.focus();
    await page.keyboard.press("Tab");
    assert.equal(await isFocused(navigation.getByRole("link", { name: "Personal" })), true);
    await page.keyboard.press("Tab");
    assert.equal(await isFocused(navigation.getByRole("link", { name: "Photography" })), true);
    await page.keyboard.press("Tab");
    assert.equal(await isFocused(page.getByRole("button", { name: "Dark theme" })), true);
    await page.keyboard.press("Tab");
    const projects = page.getByRole("link", { name: "View projects" });
    assert.equal(await isFocused(projects), true);
    await page.keyboard.press("Escape");
    assert.equal(await isFocused(projects), true, "Escape should leave focus alone when the menu is closed");

    await toggle.focus();
    await page.keyboard.press("Enter");
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    assert.equal(await page.locator("main").evaluate((element) => element.inert), true);
    await page.keyboard.press("Tab");
    assert.equal(await isFocused(navigation.getByRole("link", { name: "Home" })), true);
    await page.keyboard.press("Escape");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(await isFocused(toggle), true);

    await page.getByRole("link", { name: "Skip to content" }).focus();
    await page.keyboard.press("Enter");
    assert.equal(await isFocused(main), true);
  } finally {
    await closeHome(context, consoleErrors);
  }
});

await runTest("headline and navigation are available without JavaScript", async () => {
  const { context, page, consoleErrors } = await openHome({ javaScriptEnabled: false });

  try {
    const headline = page.getByRole("heading", { level: 1 });
    assert.equal(await headline.isVisible(), true);
    assert.equal(await headline.evaluate((element) => getComputedStyle(element).opacity), "1");
    const navigation = page.getByRole("navigation", { name: "Primary" });
    assert.equal(await navigation.getByRole("link", { name: "Projects" }).isVisible(), true);
  } finally {
    await closeHome(context, consoleErrors);
  }
});

await runTest("responsive sources and first viewport", async () => {
  const viewports = [
    { width: 360, height: 800, source: "home-telescope-960.mp4" },
    { width: 768, height: 1024, source: "home-telescope-960.mp4" },
    { width: 1440, height: 900, source: "home-telescope-1600.mp4" }
  ];

  for (const viewport of viewports) {
    const { context, page, consoleErrors } = await openHome({ viewport });

    try {
      await page.waitForFunction(() => {
        const video = document.querySelector("[data-hero-video]");
        return video && video.readyState >= HTMLMediaElement.HAVE_METADATA;
      }, null, { timeout: 15_000 });

      const state = await page.evaluate(() => {
        const scene = document.querySelector("[data-hero-timelapse]");
        const hero = document.querySelector(".home-hero");
        const backdrop = document.querySelector(".home-story__backdrop");
        const photography = document.querySelector(".photography-teaser");
        const video = document.querySelector("[data-hero-video]");
        const cue = document.querySelector(".hero-scroll");
        const links = Array.from(hero.querySelectorAll("a"));
        const projectLink = links[0];
        const projectLinkBox = projectLink?.getBoundingClientRect();
        const frameBox = backdrop.getBoundingClientRect();
        const headingBox = hero.querySelector("h1").getBoundingClientRect();

        return {
          sceneEnabled: scene.classList.contains("is-timelapse-enabled"),
          headingVisible: headingBox.top >= 0 && headingBox.bottom <= innerHeight,
          frameVisible: frameBox.top >= 0 && Math.min(frameBox.bottom, innerHeight) - frameBox.top > 100,
          backdropPosition: getComputedStyle(backdrop).position,
          backdropCoversHero: frameBox.width === innerWidth && frameBox.top < headingBox.top && frameBox.bottom > headingBox.bottom,
          photographyFollowsScene: photography.offsetTop >= scene.offsetTop + scene.offsetHeight,
          source: video.currentSrc,
          cueText: cue.innerText.replace(/\s+/g, " ").trim(),
          cueAvailable: cue.getBoundingClientRect().width > 0,
          links: links.map((link) => link.getAttribute("href")),
          projectLinkVisible: Boolean(projectLinkBox && projectLinkBox.top >= 0 && projectLinkBox.bottom <= innerHeight),
          overflow: document.documentElement.scrollWidth - innerWidth
        };
      });

      assert.equal(state.sceneEnabled, true);
      assert.equal(state.headingVisible, true);
      assert.equal(state.frameVisible, true);
      assert.equal(state.backdropPosition, "sticky");
      assert.equal(state.backdropCoversHero, true, "The film should fill the viewport width behind the masthead");
      assert.equal(state.photographyFollowsScene, true);
      assert.ok(state.source.includes(viewport.source), `Unexpected source: ${state.source}`);
      assert.match(state.cueText, /SCROLL TO MOVE THE TELESCOPE/i);
      assert.equal(state.cueAvailable, true);
      assert.deepEqual(state.links, ["/projects/"]);
      assert.equal(state.projectLinkVisible, true);
      assert.ok(state.overflow <= 0, `Horizontal overflow: ${state.overflow}px`);
    } finally {
      await closeHome(context, consoleErrors);
    }
  }
});

await runTest("working range presents one coherent engineering scope", async () => {
  const { context, page, consoleErrors } = await openHome();

  try {
    const state = await page.evaluate(() => {
      const section = document.querySelector("#evidence");
      return {
        index: section.querySelector(".section-index").textContent.trim(),
        heading: section.querySelector("h2").innerText.replace(/\s+/g, " ").trim(),
        labels: Array.from(section.querySelectorAll(".evidence-list strong"), (item) => item.textContent.trim()),
        text: section.textContent.replace(/\s+/g, " ").trim()
      };
    });

    assert.equal(state.index, "Working range");
    assert.equal(state.heading, "Engineering across the whole system.");
    assert.deepEqual(state.labels, [
      "Distributed operations",
      "End-to-end delivery",
      "Scientific computing",
      "Instrument control",
      "Field-tested"
    ]);
    assert.doesNotMatch(state.text, /4,000\+|Live system|international collaboration and pipeline integration/i);
  } finally {
    await closeHome(context, consoleErrors);
  }
});

await runTest("scroll scrubs the telescope while Working range crosses the frame", async () => {
  for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
    const { context, page, consoleErrors } = await openHome({ viewport });
    try {
      await page.waitForFunction(() => Number.isFinite(document.querySelector("[data-hero-video]").duration));
      const { headerHeight, chapterTop, nextSectionTop } = await page.evaluate(() => {
        const scene = document.querySelector("[data-hero-timelapse]");
        const header = document.querySelector("[data-site-header]");
        return {
          headerHeight: header.offsetHeight,
          chapterTop: scene.querySelector("#evidence").getBoundingClientRect().top + scrollY,
          nextSectionTop: document.querySelector(".featured-projects").getBoundingClientRect().top + scrollY
        };
      });
      await page.locator(".hero-scroll").click();
      await page.waitForFunction(() => location.hash === "#evidence");
      assert.equal(await page.locator("#evidence").evaluate((section) => section === document.activeElement), true);

      async function scrollAndReadFrame(position) {
        await page.evaluate(async (top) => {
          window.scrollTo({ top, behavior: "instant" });
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }, position);
        const handle = await page.waitForFunction(() => {
          const scene = document.querySelector("[data-hero-timelapse]");
          const video = scene.querySelector("[data-hero-video]");
          const progress = Number(scene.style.getPropertyValue("--story-progress"));
          const lastFrame = Math.round(video.duration * 12) - 1;
          if (video.seeking || Math.abs(video.currentTime - Math.round(progress * lastFrame) / 12) > 0.04) return false;
          return {
            time: video.currentTime,
            duration: video.duration,
            frameTop: scene.querySelector(".home-story__backdrop").getBoundingClientRect().top,
            frameBottom: scene.querySelector(".home-story__backdrop").getBoundingClientRect().bottom
          };
        });
        return handle.jsonValue();
      }

      const entering = await scrollAndReadFrame(chapterTop - headerHeight - 160);
      const reading = await scrollAndReadFrame(chapterTop - headerHeight + 140);
      assert.ok(Math.abs(entering.frameTop - headerHeight) <= 1, "The film stays pinned as Working range enters");
      assert.ok(reading.frameBottom > headerHeight + 160, "The film remains visible while reading Working range");
      assert.ok(reading.time - entering.time > 0.25, "The telescope keeps moving as Working range scrolls");
      assert.ok(entering.duration - reading.time > 0.25, "More frames remain while Working range is visible");
      assert.ok(Math.abs((await scrollAndReadFrame(chapterTop - headerHeight - 160)).time - entering.time) < 0.12);

      const nextSection = await scrollAndReadFrame(nextSectionTop - headerHeight);
      assert.ok(nextSection.frameBottom <= headerHeight + 1, "The film leaves before Selected projects");
      assert.ok(nextSection.duration - nextSection.time < 0.12, "The film reaches its last frame");
    } finally {
      await closeHome(context, consoleErrors);
    }
  }
});

await runTest("reduced motion keeps the static poster", async () => {
  const { context, page, consoleErrors } = await openHome({ reducedMotion: "reduce" });

  try {
    const state = await page.evaluate(() => {
      const scene = document.querySelector("[data-hero-timelapse]");
      const video = document.querySelector("[data-hero-video]");
      return {
        enabled: scene.classList.contains("is-timelapse-enabled"),
        posterVisible: document.querySelector(".home-hero__media img").naturalWidth > 0,
        source: video.currentSrc,
        videoDisplay: getComputedStyle(video).display,
        label: document.querySelector(".hero-scroll").innerText.replace(/\s+/g, " ").trim()
      };
    });

    assert.equal(state.enabled, false);
    assert.equal(state.posterVisible, true);
    assert.equal(state.source, "");
    assert.equal(state.videoDisplay, "none");
    assert.match(state.label, /CONTINUE TO WORKING RANGE/i);
  } finally {
    await closeHome(context, consoleErrors);
  }
});

await runTest("data saver keeps the static poster", async () => {
  const { context, page, consoleErrors } = await openHome({ saveData: true });

  try {
    const state = await page.evaluate(() => {
      const scene = document.querySelector("[data-hero-timelapse]");
      const video = document.querySelector("[data-hero-video]");
      return {
        enabled: scene.classList.contains("is-timelapse-enabled"),
        posterVisible: document.querySelector(".home-hero__media img").naturalWidth > 0,
        source: video.currentSrc,
        label: document.querySelector(".hero-scroll").innerText.replace(/\s+/g, " ").trim()
      };
    });

    assert.equal(state.enabled, false);
    assert.equal(state.posterVisible, true);
    assert.equal(state.source, "");
    assert.match(state.label, /CONTINUE TO WORKING RANGE/i);
  } finally {
    await closeHome(context, consoleErrors);
  }
});

await runTest("video failure falls back to the poster", async () => {
  const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.route("**/home-telescope-*.mp4*", (route) => route.abort());

  try {
    const response = await page.goto(`${baseUrl}/`, { waitUntil: "load", timeout: 30_000 });
    assert.ok(response?.ok());
    await page.waitForFunction(() => !document.querySelector("[data-hero-timelapse]").classList.contains("is-timelapse-enabled"), null, { timeout: 10_000 });

    const state = await page.evaluate(() => {
      const scene = document.querySelector("[data-hero-timelapse]");
      return {
        static: scene.classList.contains("is-timelapse-static"),
        posterVisible: document.querySelector(".home-hero__media img").naturalWidth > 0
      };
    });

    assert.equal(state.static, true);
    assert.equal(state.posterVisible, true);
  } finally {
    await context.close();
  }
});

await browser.close();

if (failures.length > 0) {
  console.error(`\n[hero] ${failures.length} failure(s):`);
  for (const failure of failures) {
    console.error(`- ${failure.name}: ${failure.error instanceof Error ? failure.error.stack : failure.error}`);
  }
  process.exit(1);
}

console.log("\n[hero] OK: scroll-driven home story, Photography handoff and static fallbacks verified");
