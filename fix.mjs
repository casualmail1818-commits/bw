import fs from "fs";
const file = ["app/Sunrise.tsx", "src/app/Sunrise.tsx"].find((f) => fs.existsSync(f));
if (!file) throw new Error("Sunrise.tsx not found. Run this from the project root.");
let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
if (s.includes("<Scenery />")) throw new Error("Already applied.");
const old = s, missed = [];
const swap = (re, to) => { const next = s.replace(re, to); if (next === s) missed.push(String(re)); s = next; };

swap(/(import Girl[^\n]*\n)/, '$1import Scenery from "./Scenery";\n');
swap(/const STOPS = \[[^\]]*\];/, "const STOPS = [0.18, 0.38, 0.58, 0.78, 0.91, 1];");
swap(/<JourneyPath \/>/, "<Scenery />");
swap(/\s*<FlowerTypes walk=[^\n]*\/>/, "");
swap(/^\s*<Scatter count=[^\n]*\/>\n/gm, "");
swap(/\s*<directionalLight [^\n]*\/>/, "");
swap(/\s*<instancedMesh\s+ref=\{flowerRef\}[\s\S]*?<\/instancedMesh>/, "");
swap(/ vertexColors/g, "");
swap(/<mesh rotation-x=\{Math\.PI \/ 2\}>(\s*<torusGeometry args=\{\[3\.1)/, "<mesh>$1");
swap(/\[0, -1\.75, -58\]/, "[-12, -1.9, -58]");
swap(/\[40, 40, 40, 40\]/, "[14, 40, 20, 40]");
swap(/\[0, -1\.66, -58\]/, "[-12, -1.85, -58]");
swap(/\s*rippleRef\.current\.position\.z = [^\n]*;/, "");
swap(/walk\.current\.lit = 6;(\s*)walk\.current\.p = 1;(\s*)setLit\(6\);/, "walk.current.lit = 5;$2setLit(5);");
swap(/lit < 5 &&/g, "lit < 6 &&");
swap(/lit >= 5/g, "lit >= 6");
swap(/LINES\[Math\.min\(lit - 1, 4\)\]/, "LINES[lit >= 6 ? 4 : Math.min(lit - 1, 3)]");
swap(/mdcatStep=\{mdcatStep\}/, "mdcatStep={waiting && lit === 4 ? mdcatStep : -1}");
swap(/active=\{walk\.current\.lit === 4\}/, "active={mdcatStep >= 0}");
swap(/deskRef\.current\.position\.set\([^)]*\)/, "deskRef.current.position.set(cameraX, -0.9, cameraZ - 5.2)");
swap(/<Canvas dpr/, "<Canvas shadows dpr");
swap(/position=\{\[0, -2, -110\]\}>/, "position={[0, -2.02, -110]} receiveShadow>");
swap(/#16263a/, "#2f5d3a");
swap(/(sky\.copy\(palette\.primary\)\.lerp\(palette\.secondary, 0\.34\));/,
  '$1.lerp(new THREE.Color("#0c1433"), 0.5 * (1 - THREE.MathUtils.smoothstep(w.p, 0.75, 1)));');

if (missed.length) {
  console.log("Nothing changed. These did not match:\n" + missed.join("\n"));
} else {
  fs.writeFileSync(file + ".backup", old);
  fs.writeFileSync(file, s);
  console.log("Done. Backup saved as " + file + ".backup");
}