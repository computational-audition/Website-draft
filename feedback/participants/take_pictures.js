/*
Takes the pictures of the pages that participants see. feedback/update.py --pictures runs it:

  node take_pictures.js <checkout> <checkout with the scripted participant> <output> [picture...]

Each demo runs with `psynet debug local --isolated`, three at a time. The scripted
participant is docs/scripts/demo_clips/participant.js in PsyNet, which also
records the clips of the demo catalog.
*/
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [checkout, pilot, output, ...only] = process.argv.slice(2);
const { Participant } = require(path.join(pilot, "docs/scripts/demo_clips/participant.js"));
const SIZE = { width: 1180, height: 760 };

/** A live demo starts once everybody has opened it. Until then, it says what it waits for. */
const everybodyIsThere = async (person) => {
  await person.wait(1500);
  await person.page.getByText(/^(Opening|Waiting for)/).first().waitFor({ state: "hidden", timeout: 30000 });
  await person.wait(500);
};

/** The page is there once one of these texts shows; the demos before the redesign say it differently. */
const either = (...texts) => async ({ page }) => {
  for (const text of texts) if (await page.getByText(text).first().isVisible().catch(() => false)) return true;
  return false;
};
const write = async (participant, text) => {
  await participant.type("#chatroom-chat-input", text);
  await participant.tap("#chatroom-send-btn");
  await participant.wait(500);
};

/** The demo behind each picture, where to stop and what to do there. participants.js names the pictures. */
const PICTURES = {
  rating: { demo: "pipelines/simple_rating", start: "Brightness" },
  question: { demo: "experiments/timeline", start: "Do you like chocolate?" },
  text: { demo: "features/volume_calibration", start: "Please listen to the following sound" },
  highlight: { demo: "experiments/timeline", settings: { highlight_color: "blue" }, start: either("nice to hear that you like chocolate", "sorry to hear that you don't like chocolate") },
  choices: { demo: "features/option_controls", start: ({ page }) => page.locator("#main-body input[type=radio], #main-body .psynet-option").first().isVisible().catch(() => false) },
  slider: { demo: "experiments/gibbs", start: either("Match the color to this word", "Adjust the slider to match") },
  recording: { demo: "experiments/static_audio", start: "Please imitate the spoken word", show: (one) => one.wait(2500) },
  chat: {
    demo: "experiments/chatroom_simple",
    people: 2,
    start: either("Talk with your partner about", "Discuss the following topic"),
    show: async (one, two) => {
      await write(one, "Hi! You go first");
      await write(two, "Hm, a hard one");
      await write(two, "Let me think for a moment");
      await write(one, "Sure, take your time!");
    },
  },
  throw: {
    demo: "experiments/rock_paper_scissors_live",
    people: 2,
    start: "choose your action",
    show: async (one, two) => {
      await one.tap("[data-action=paper]:enabled");
      await two.tap("[data-action=rock]:enabled");
      await one.wait(900);
    },
  },
  lake: {
    demo: "experiments/microsociety_live",
    people: 3,
    start: "#fish-lake",
    show: async (one) => {
      await everybodyIsThere(one);
      await one.tap(one.page.locator(".fish-spot").nth(2));
      await one.wait(1800);
    },
  },
  coins: {
    demo: "experiments/shared_canvas_live",
    people: 2,
    start: "#canvas",
    show: async (one) => {
      await everybodyIsThere(one);
      await one.page.keyboard.down("ArrowRight");
      await one.wait(700);
      await one.page.keyboard.up("ArrowRight");
      await one.wait(300);
    },
  },
  stag: { demo: "experiments/stag_hunt_live", people: 2, start: "#hunt-meadow", show: (one) => one.wait(2500) },
  end: { demo: "features/for_loop", start: "Thank you" },
};

const save = (page, name) => page.screenshot({ path: path.join(output, `${name}.png`), timeout: 15000 });

/** Start a demo, with other settings than in its config.txt if any, and return its address and a function that stops it. */
const serve = (demo, settings) =>
  new Promise((resolve, reject) => {
    const server = spawn("psynet", ["debug", "local", "--isolated", "--no-browsers"], {
      cwd: path.join(checkout, "demos", demo),
      detached: true,
      env: { ...process.env, ...settings, "chrome-path": "/nonexistent" },
    });
    const ended = new Promise((done) => server.once("exit", done));
    const stop = async () => {
      if (server.exitCode === null) process.kill(-server.pid, "SIGINT");
      await Promise.race([ended, new Promise((done) => setTimeout(done, 15000))]);
    };
    let log = "";
    const listen = (data) => {
      log += data;
      const [, url] = log.match(/Development server on (http:\S+)/) ?? [];
      if (url && log.includes("Experiment launch complete")) resolve({ url, stop });
    };
    server.stdout.on("data", listen);
    server.stderr.on("data", listen);
    server.once("error", reject);
    ended.then(() => reject(new Error(`The demo did not start:\n${log.slice(-600)}`)));
    setTimeout(() => stop().then(() => reject(new Error(`The demo took too long to start:\n${log.slice(-600)}`))), 90000).unref();
  });

/** The advert and the page with one message, which come before a demo. */
async function takeGateway(browser, url) {
  const context = await browser.newContext({ viewport: SIZE, deviceScaleFactor: 1.5 });
  const advert = await context.newPage();
  await advert.goto(`${url}/ad?recruiter=hotair&assignmentId=x&hitId=demo&workerId=x&mode=debug`);
  await advert.waitForTimeout(700);
  await save(advert, "advert");
  const opened = context.waitForEvent("page", { timeout: 5000 }).catch(() => null);
  await advert.click("#begin-button, button.btn-primary", { noWaitAfter: true });
  const page = (await opened) ?? advert;
  await page.setViewportSize(SIZE);
  await page.locator("#consent").waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  await save(page, "consent");
  await context.close();
}

async function take(name) {
  const { demo, settings, start, people = 1, show } = PICTURES[name];
  const { url, stop } = await serve(demo, settings);
  const browser = await chromium.launch({
    args: ["--force-device-scale-factor=1.5", "--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--enable-unsafe-swiftshader"],
  });
  try {
    if (name === "rating") await takeGateway(browser, url);
    const participants = [];
    for (let i = 0; i < people; i++) participants.push(await Participant.join(browser, url, i, SIZE, {}));
    await Promise.all(participants.map((participant) => participant.goTo(start, 60)));
    await participants[0].settle();
    await participants[0].wait(600);
    await show?.(...participants);
    await save(participants[0].page, name);
  } finally {
    await browser.close().catch(() => {});
    await stop();
  }
}

(async () => {
  const names = Object.keys(PICTURES).filter((name) => (!only.length || only.includes(name)) && fs.existsSync(path.join(checkout, "demos", PICTURES[name].demo)));
  let failed = 0;
  const work = async () => {
    for (let name = names.shift(); name; name = names.shift()) {
      try {
        await take(name);
        console.log(`  ${name}`);
      } catch (error) {
        failed += 1;
        console.log(`  ${name} FAILED: ${String(error.message).slice(0, 700)}`);
      }
    }
  };
  await Promise.all([work(), work(), work()]);
  process.exit(failed ? 1 : 0);
})();
