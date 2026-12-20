import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skills = readdirSync(resolve(root, "skills"), { withFileTypes: true })
  .filter(entry => entry.isDirectory() && !entry.name.startsWith("."))
  .map(entry => entry.name)
  .sort();
assert.ok(skills.length > 0, "no skills found in skills/");
// Links a reader can see: drop HTML comments, fenced code and inline code, then keep
// [text](target) links that are not images.
const readmeLinks = new Set(
  [...readFileSync(resolve(root, "README.md"), "utf8")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, "")
    .replace(/`[^`\n]*`/g, "")
    .matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)].map(match => match[1]),
);
for (const name of skills) {
  const folder = resolve(root, "skills", name);
  const text = readFileSync(resolve(folder, "SKILL.md"), "utf8");
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(frontmatter, `${name}: missing frontmatter`);
  assert.match(frontmatter[1], new RegExp(`^name: ${name}$`, "m"));
  const description = frontmatter[1].match(/^description: "([^"\n]+)"$/m);
  assert.ok(description, `${name}: description must be one double-quoted line`);
  assert.ok(description[1].length <= 1024, `${name}: description is over 1024 characters`);
  assert.match(description[1], /\bUse when\b/, `${name}: description must say when to use the skill ("Use when ...")`);
  assert.ok(statSync(resolve(folder, "agents/openai.yaml")).isFile(), `${name}: missing agents/openai.yaml`);
  assert.ok(readmeLinks.has(`skills/${name}/SKILL.md`), `${name}: README.md has no visible link to skills/${name}/SKILL.md`);
}
const motion = name => readFileSync(resolve(root, "skills", name, "assets/js/motion.js"), "utf8");
assert.equal(motion("hairline-ui"), motion("hairline-motion"), "shared motion helpers drifted");
for (const file of ["loop-motion.css", "js/orbit.js", "js/choreo.js", "js/strip.js"]) {
  const original = readFileSync(resolve(root, "skills/stitch-loop-motion/assets", file), "utf8");
  const copy = readFileSync(resolve(root, "skills/stitch-loop-style/assets/motion", file), "utf8");
  assert.equal(copy, original, `stitch-loop-style/assets/motion/${file} drifted from stitch-loop-motion`);
}

function checkLinks(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const path = resolve(folder, entry.name);
    if (entry.isDirectory()) checkLinks(path);
    else if (entry.name.endsWith(".md")) {
      const text = readFileSync(path, "utf8");
      for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
        const target = match[1].split("#")[0];
        if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
        assert.ok(statSync(resolve(folder, decodeURIComponent(target))).isFile(), `${path}: broken link ${target}`);
      }
    }
  }
}
checkLinks(root);
console.log(`All ${skills.length} skill packages, README entries, local Markdown links, and shared motion helpers pass.`);
