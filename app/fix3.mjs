import fs from "fs";
const file = ["app/Sunrise.tsx", "src/app/Sunrise.tsx"].find((f) => fs.existsSync(f));
let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
fs.writeFileSync(file + ".backup3", s);
const edits = [
  [/const STOPS = \[[^\]]*\];/, "const STOPS = [0.18, 0.38, 0.58, 0.78, 0.91, 1];"],
  [/\s*<JourneyPath \/>/, ""],
  [/\s*<FlowerTypes walk=[^\n]*\/>/, ""],
  [/^\s*<Scatter count=[^\n]*\/>\n/gm, ""],
  [/\s*<directionalLight [^\n]*\/>/, ""],
  [/\s*<instancedMesh\s+ref=\{flowerRef\}[\s\S]*?<\/instancedMesh>/, ""],
  [/ vertexColors/g, ""],
  [/\[0, -1\.75, -58\]/, "[-12, -1.9, -58]"],
  [/\[40, 40, 40, 40\]/, "[14, 40, 20, 40]"],
  [/walk\.current\.lit = 6;(\s*)walk\.current\.p = 1;(\s*)setLit\(6\);/, "walk.current.lit = 5;$2setLit(5);"],
  [/lit < 5 &&/g, "lit < 6 &&"],
  [/lit >= 5/g, "lit >= 6"],
  [/LINES\[Math\.min\(lit - 1, 4\)\]/, "LINES[lit >= 6 ? 4 : Math.min(lit - 1, 3)]"],
  [/<Canvas dpr/, "<Canvas shadows dpr"],
  [/#16263a/, "#2f5d3a"],
];
let count = 0;
for (const [find, to] of edits) {
  const next = s.replace(find, to);
  if (next !== s) count++;
  s = next;
}
fs.writeFileSync(file, s);
console.log(`Applied ${count} of ${edits.length} fixes.`);