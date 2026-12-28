import fs from "fs";
const dir = fs.existsSync("app/Sunrise.tsx") ? "app" : "src/app";
const read = (f) => fs.readFileSync(`${dir}/${f}`, "utf8").replace(/\r\n/g, "\n");
let sunrise = read("Sunrise.tsx"), girl = read("Girl.tsx");
if (!sunrise.includes("<Scenery />")) throw new Error("Run node fix.mjs first.");
const missed = [];
const swap = (s, re, to) => { if (!re.test(s)) missed.push(String(re)); return s.replace(re, to); };

sunrise = swap(sunrise, /const LINES = \[[\s\S]*?\];/, `const LINES = [
  "Little steps at home, surrounded by love.",
  "School days, new friends and endless questions.",
  "Growing up, one page and one dream at a time.",
  "One dream led to another, and courage came along.",
  "Twenty-one, and like the moon, shining your own way. Happy Birthday, Momna.",
];`);
sunrise = swap(sunrise, /const MDCAT_MOMENTS = \[[\s\S]*?\] as const;/, `const MDCAT_MOMENTS = [
  "A new city, and a dream of becoming a doctor.",
  "Some days hurt, and that's okay.",
  "Then a new dream began: Chartered Accountancy.",
] as const;`);

// the buildings now carry the names, so hide the floating signs
girl = swap(girl, /sign\.visible = [^;]+;/, "sign.visible = false;");

if (!girl.includes("// clapping")) {
  girl = swap(girl, /armR\.current!\.rotation\.x = swing \* 0\.8;/, `armR.current!.rotation.x = swing * 0.8;
    armL.current!.rotation.z = -0.3;
    armR.current!.rotation.z = 0.3;
    head.current!.rotation.x = 0;
    if (!moving) {
      const wave = Math.sin(t * 5);
      if (age < 3.5) { // clapping
        armL.current!.rotation.x = armR.current!.rotation.x = -1.3;
        armL.current!.rotation.z = 0.1 + wave * 0.25;
        armR.current!.rotation.z = -0.1 - wave * 0.25;
      } else if (age < 7) { // jumping
        g.position.y += Math.abs(wave) * 0.25;
        armL.current!.rotation.z = -2.4;
        armR.current!.rotation.z = 2.4;
      } else if (age < 10) { // drawing
        armR.current!.rotation.x = -1.5 + wave * 0.2;
      } else if (age < 12.5) { // kite
        armR.current!.rotation.z = 2.5 + wave * 0.1;
      } else if (age < 15 || (age >= 19 && age < 20.5)) { // reading
        armL.current!.rotation.x = armR.current!.rotation.x = -1;
        head.current!.rotation.x = 0.25;
      } else if (age < 19) { // waving goodbye
        armR.current!.rotation.z = 2.5 + wave * 0.35;
      } else { // celebrating
        armL.current!.rotation.z = -2.5 - wave * 0.2;
        armR.current!.rotation.z = 2.5 + wave * 0.2;
      }
    }`);
}

if (missed.length) console.log("Nothing changed. These did not match:\n" + missed.join("\n"));
else {
  for (const [name, text] of [["Sunrise.tsx", sunrise], ["Girl.tsx", girl]]) {
    fs.copyFileSync(`${dir}/${name}`, `${dir}/${name}.backup2`);
    fs.writeFileSync(`${dir}/${name}`, text);
  }
  console.log("Done.");
}