// Run with `npm test` (Node's built-in runner; Node 22.18+ strips TypeScript types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { isCaseStudy, parseCaseStudy, splitLabel, parseStat, normalizeLabel } from "../src/lib/caseStudy.ts";

let n = 0;
const run = (text, bold = false) => ({ plain_text: text, annotations: { bold }, text: { content: text } });
const para = (...rich) => ({ id: `b${++n}`, type: "paragraph", paragraph: { rich_text: rich } });
const li = (...rich) => ({ id: `b${++n}`, type: "bulleted_list_item", bulleted_list_item: { rich_text: rich } });
const img = () => ({ id: `b${++n}`, type: "image", image: { type: "external", external: { url: "x" }, caption: [] } });
const text = (block) => block[block.type].rich_text.map((r) => r.plain_text).join("");

test("normalizeLabel ignores case, curly quotes and a trailing colon", () => {
  assert.equal(normalizeLabel("  What I’d Test: "), "what i'd test");
  assert.equal(normalizeLabel("In short."), "in short");
});

test("isCaseStudy only when an 'In short' H2 exists", () => {
  assert.equal(isCaseStudy([{ label: "In Short", blocks: [] }]), true);
  assert.equal(isCaseStudy([{ label: "What this experiment is about", blocks: [] }]), false);
  assert.equal(isCaseStudy([]), false);
});

test("splitLabel handles the colon inside or after the bold run", () => {
  assert.deepEqual(text({ type: "paragraph", paragraph: { rich_text: splitLabel(para(run("Problem:", true), run(" Too few trials."))).rest } }), "Too few trials.");
  const after = splitLabel(para(run("My role", true), run(": PM for subscriptions")));
  assert.equal(after.label, "My role");
  assert.equal(after.rest[0].plain_text, "PM for subscriptions");
  assert.equal(splitLabel(para(run("Just bold text", true))), null);
  assert.equal(splitLabel(para(run("Problem: not bold"))), null);
});

test("parseStat needs a bold run containing a digit", () => {
  assert.deepEqual(parseStat(li(run("28% → 35%", true), run(" subscription penetration"))), { figure: "28% → 35%", label: "subscription penetration" });
  assert.equal(parseStat(li(run("Faster", true), run(" onboarding"))), null);
  assert.equal(parseStat(li(run("3 markets"))), null);
});

test("full case study is grouped without changing any words", () => {
  const sections = [
    { label: "In short", blocks: [
      para(run("Problem:", true), run(" P text")),
      para(run("My role:", true), run(" R text")),
      para(run("Key decisions:", true)),
      li(run("Decision one")),
      li(run("Decision two")),
      para(run("Result:", true), run(" Up 7 points")),
    ] },
    { label: "Trust beat price", blocks: [para(run("Story")), img()] },
    { label: "Impact", blocks: [
      li(run("35%", true), run(" penetration")), li(run("2", true), run(" features")),
      li(run("10x", true), run(" a")), li(run("4", true), run(" overflow")),
      para(run("Measured across partners.")),
    ] },
    { label: "What I learned", blocks: [li(run("Friction can help"))] },
    { label: "About this case", blocks: [para(run("Basketly is an alias."))] },
    { label: "Empty one", blocks: [] },
  ];
  const s = parseCaseStudy([], sections);
  assert.deepEqual(s.inShort.items.map((i) => i.label), ["Problem", "My role", "Key decisions"]);
  assert.equal(s.inShort.items[2].blocks.length, 2); // bullets attach to the label above
  assert.equal(text(s.inShort.items[0].blocks[0]), "P text");
  assert.equal(s.result.kind, "result");
  assert.equal(text(s.result.blocks[0]), "Up 7 points");
  assert.deepEqual(s.sections.map((x) => x.label), ["Trust beat price"]); // empty section dropped
  assert.equal(s.impact.stats.length, 3); // max three figures
  assert.equal(s.impact.note.length, 2); // the 4th stat falls through to the note
  assert.equal(s.learned.blocks.length, 1);
  assert.equal(s.about.label, "About this case");
  assert.equal(s.inShort.label, "In short");
});

test("concept projects use What I'd test and an Impact with no figures", () => {
  const s = parseCaseStudy([], [
    { label: "In short", blocks: [para(run("Problem:", true), run(" X")), para(run("What I’d test:", true), run(" A pilot"))] },
    { label: "Impact", blocks: [para(run("A two-week test with 50 users."))] },
  ]);
  assert.equal(s.result.kind, "test");
  assert.equal(s.result.label, "What I’d test");
  assert.equal(s.impact.stats.length, 0);
  assert.equal(s.impact.note.length, 1);
});

test("missing blocks stay null, so nothing renders", () => {
  const s = parseCaseStudy([], [{ label: "In short", blocks: [] }, { label: "Impact", blocks: [] }]);
  assert.equal(s.inShort, null);
  assert.equal(s.result, null);
  assert.equal(s.impact, null);
  assert.equal(s.learned, null);
  assert.equal(s.about, null);
});

test("Result can also be its own H2", () => {
  const s = parseCaseStudy([], [{ label: "In short", blocks: [para(run("Problem:", true), run(" X"))] }, { label: "Result", blocks: [para(run("Y"))] }]);
  assert.equal(s.result.kind, "result");
  assert.equal(text(s.result.blocks[0]), "Y");
});
