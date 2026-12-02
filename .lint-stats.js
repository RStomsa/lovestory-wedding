const fs = require("fs");
const data = JSON.parse(fs.readFileSync("eslint-report.json", "utf8"));
const byRule = {};
const byFile = {};
let errors = 0, warnings = 0;
for (const f of data) {
  for (const m of f.messages) {
    if (m.severity === 2) errors++; else if (m.severity === 1) warnings++;
    const rule = m.ruleId || "(parse)";
    byRule[rule] = byRule[rule] || { e: 0, w: 0 };
    if (m.severity === 2) byRule[rule].e++; else if (m.severity === 1) byRule[rule].w++;
    if (m.severity === 2) byFile[f.filePath] = (byFile[f.filePath] || 0) + 1;
  }
}
console.log(`TOTAL errors=${errors} warnings=${warnings}`);
console.log("\n== By rule ==");
Object.entries(byRule).sort((a,b)=>(b[1].e+b[1].w)-(a[1].e+a[1].w)).forEach(([r,c])=>console.log(`${c.e}e ${c.w}w  ${r}`));
console.log("\n== Top files (errors) ==");
Object.entries(byFile).sort((a,b)=>b[1]-a[1]).slice(0,20).forEach(([f,n])=>console.log(`${n}  ${f}`));
