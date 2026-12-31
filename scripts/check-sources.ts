import { NATIONAL, TRANSPOSITION_NOTICE, YOUR_EUROPE_GUARANTEES } from "../src/lib/engine/national";
import { SOURCES } from "../src/lib/engine/rules";
import { classifySource, landedOnFrontPage } from "./source-status";

// Every official link the site shows: the rule sources and the national pages.
const targets = new Map<string, string>();
for (const [id, source] of Object.entries(SOURCES)) targets.set(source.url, id);
for (const n of NATIONAL) {
  if (n.url && !targets.has(n.url)) targets.set(n.url, `national-${n.code}`);
  if (n.repair?.url && !targets.has(n.repair.url))
    targets.set(n.repair.url, `national-${n.code}-repair`);
}
for (const [url, id] of [
  [TRANSPOSITION_NOTICE.url, "notice"],
  [YOUR_EUROPE_GUARANTEES, "yourEurope"],
] as const) {
  if (!targets.has(url)) targets.set(url, id);
}

async function request(url: string) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(20000),
      redirect: "follow",
      headers: {
        "user-agent": "source-availability-check/1.0",
        accept: "text/html,application/pdf,*/*",
      },
    });
    await response.body?.cancel();
    return { status: response.status, final: response.url };
  } catch (error) {
    const e = error as { code?: string; cause?: { code?: string } };
    return { errorCode: e.cause?.code ?? e.code ?? "unavailable" };
  }
}

async function check([url, id]: [string, string]) {
  let result: { status?: number; final?: string; errorCode?: string } = await request(url);
  if (classifySource(result) !== "ok") {
    await new Promise((done) => setTimeout(done, 3000));
    result = await request(url);
  }
  let state = classifySource(result);
  if (state === "ok" && result.final && landedOnFrontPage(url, result.final))
    state = "check-by-hand";
  return {
    id,
    requested: url,
    ...result,
    state,
    checkedAt: new Date().toISOString(),
    legalApproval: false,
  };
}

const queue = [...targets];
const results: Awaited<ReturnType<typeof check>>[] = [];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) results.push(await check(next));
  }),
);
results.sort((a, b) => a.id.localeCompare(b.id));

const ids = (state: string) => results.filter((r) => r.state === state).map((r) => r.id);
console.log(
  JSON.stringify(
    {
      warning: "Availability evidence only. Human legal review required; no rules changed.",
      gone: ids("gone"),
      checkByHand: ids("check-by-hand"),
      results,
    },
    null,
    2,
  ),
);
console.error(
  `${results.length} links: ${ids("ok").length} ok, ${ids("check-by-hand").length} to check by hand, ${ids("gone").length} gone`,
);
// Fail only when a page no longer exists, so that a red run always means there is something to fix.
if (ids("gone").length) process.exitCode = 1;
