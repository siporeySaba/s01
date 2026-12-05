// שימוש: npm i qrcode (בתיקייה זו) ואז node make.mjs activities/pachHashemen.pdf
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import QRCode from "qrcode";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const SITE = path.resolve(HERE, "../..");
const { CARDS, CHECK, DROP_OF } = JSON.parse(fs.readFileSync(path.join(HERE, "data.json"), "utf8"));
const URL_GAME = "https://siporeysaba.com/pach-hashemen.html";
const logo = pathToFileURL(SITE + "/img/logo-white.png").href;
const qrSvg = await QRCode.toString(URL_GAME, { type: "svg", margin: 0, color: { dark: "#0f1a33", light: "#ffffff" } });

const esc = (s) => s;
const drop = `<svg class="dr" viewBox="0 0 46 60"><path d="M23 4 C23 4 6 26 6 38 a17 17 0 0 0 34 0 C40 26 23 4 23 4 Z"/></svg>`;

function cardHtml(c) {
  let h = `<div class="cn">כרטיסייה מספר ${c.n}</div><h3>${c.star ? "⭐" : drop}${c.t}</h3>`;
  h += c.p.map((x) => `<p>${x}</p>`).join("");
  h += `<div class="task"><b>${c.n === 9 ? "המשימה האחרונה" : "המשימה"}</b>${c.task}</div>`;
  if (c.r) {
    const r = c.r;
    h += `<div class="riddle"><b>חידה ${c.n}</b>`;
    if (r.free) h += `<div>${r.free}</div><div class="ans">התשובה: ${r.ans}</div>`;
    else h += `<div>א. ${r.a}</div><div>ב. ${r.b}</div><div class="ans">${r.ans || "התשובה: א " + r.op + " ב"}</div>`;
    h += `<div class="chk">${drop}בדקו בדף הבדיקה. יצא ✓? כתבו את האות בטיפה <b>${DROP_OF[c.n - 1]}</b>.</div></div>`;
  }
  if (c.after) h += c.after.map((x) => `<p>${x}</p>`).join("");
  if (c.next) h += `<div class="next">📍 הפתק הבא נמצא ${c.next}.<span>המקום לא מתאים? כתבו כאן מקום אחר: ____________</span></div>`;
  h += `<div class="cf">© סיפורי סבא · מותר להדפיס, לפרסם ולהפיץ</div>`;
  return `<div class="card">${h}</div>`;
}

const cover = `<div class="card cover"><img src="${logo}" class="lg"><h1>מבצע פך השמן</h1><div class="sub">חדר בריחה ביתי לחנוכה</div>
<div class="drops">${Array(8).fill(drop).join("")}</div>
<p>לילדים בגילאי 6–14 · הקטנים משחקים יחד עם הגדולים<br>כשעה של משחק, חידות, משימות וסיפור</p><hr>
<p class="sm">© כל הזכויות לסיפורי סבא<br><b>מותר ואף מומלץ להדפיס, לפרסם ולהפיץ!</b></p></div>`;

const hide = ["מתחת לכרית בסלון","ליד החנוכייה","בארון הנעליים","בקופסת המשחקים","ליד דלת הכניסה","בחדר הילדים, מתחת לכרית","במטבח, ליד המקרר","ליד החלון","על שולחן האוכל"];
const parents = `<div class="card parents"><div class="pb">להורים בלבד</div><h3>⭐ איך מכינים את המשחק?</h3>
<ol><li>מדפיסים בצד אחד, בגודל <b>100%</b>, וגוזרים את הכרטיסיות לפי הקווים.</li>
<li><b>חלונית הבדיקה (עמוד 6):</b> גוזרים את המסגרת. בכל דלת גוזרים רק את הקו האדום (צד, תחתית עם לשונית, צד). הקו העליון נשאר מחובר!</li>
<li>נותנים לילדים את <b>כרטיסייה 0</b>, לוח המשחק, דף הבדיקה, החלונית ועפרונות.</li>
<li>מחביאים כל כרטיסייה במקום שכתוב בכרטיסייה שלפניה.</li>
<li>מכינים: סביבון, קרטון או צלחות, טושים, ספרים, בקבוק סגור ומטמון קטן.</li></ol>
<h4>איפה מחביאים? (מספר הכרטיסייה)</h4>
<div class="hide">${hide.map((x, i) => `<div><b>${i + 1}:</b> ${x}</div>`).join("")}</div>
<div class="web"><div class="qr">${qrSvg}</div><div><b>אפשר לשחק גם באתר!</b><br>סרקו את הברקוד, ובדקו את התשובות בחלונית הבדיקה שבמסך, בלי לגזור.<br><span class="u">siporeysaba.com/pach-hashemen.html</span></div></div>
<div class="sol">הפתרון (לא לגלות!): <span>${[...Array(8)].map((_, i) => "").join("")}חנוכה שמח</span></div>
<div class="cf">© סיפורי סבא · מותר להדפיס, לפרסם ולהפיץ</div></div>`;

const cardsPages = [];
const all = [cover, parents, ...CARDS.map(cardHtml)];
for (let i = 0; i < all.length; i += 4) cardsPages.push(`<div class="page quad">${all.slice(i, i + 4).join("")}</div>`);

const board = `<div class="page board"><div class="bh"><img src="${logo}"><div><h2>לוח המשחק – מבצע פך השמן</h2><div class="team">צוות החשמונאים: ______________________</div></div></div>
<div class="bx"><h3>${drop} פך השמן – המשפט הסודי</h3><div class="sm">כתבו כל אות סודית בטיפה עם המספר שכתוב בכרטיסייה, וצבעו אותה בצהוב. כשכל הטיפות מלאות – קראו את המשפט!</div>
<div class="bdrops">${[1,2,3,4,5,6,7,8].map((n) => `<div class="bd"><svg viewBox="0 0 46 60"><path d="M23 4 C23 4 6 26 6 38 a17 17 0 0 0 34 0 C40 26 23 4 23 4 Z"/></svg><span>${n}</span></div>`).join("")}</div></div>
<div class="two"><div class="bx"><h3>🔑 איך בודקים תשובה?</h3><ol><li>פתרו את החידה שבכרטיסייה.</li><li>הניחו את חלונית הבדיקה על דף הבדיקה, כך שהמספרים של החידה נמצאים מעל הדלתות.</li><li>מצאו את התשובה שלכם בין המספרים, והרימו <b>רק</b> את הדלת שמתחתיה.</li><li>יצא ✓? זו האות הסודית! כתבו אותה בטיפה שכתובה בכרטיסייה וצבעו אותה. יצא ✗? סגרו את הדלת ונסו שוב.</li><li>בחידה הבאה – מזיזים את החלונית לשורה הבאה.</li></ol></div>
<div class="bx"><h3>⭐ הכרטיסיות שמצאנו</h3><div class="sm">סמנו ✓ על כל כרטיסייה. בסוף – ספרו את הסיפור לפי הסדר!</div>${CARDS.map((c) => `<div class="cl"><span class="sq"></span><b>${c.n}</b> ${c.t}</div>`).join("")}</div></div>
<div class="cf">© סיפורי סבא · מותר להדפיס, לפרסם ולהפיץ</div></div>`;

// דף בדיקה: שורת מספרים, מתחתיה שורת אותיות, סימני פינה צהובים בין השורות
const sheetRows = CHECK.map((k, ri) => {
  const nums = k.ids.map((id) => `<div class="cell n">${id}</div>`).join("");
  const lets = k.ids.map((id, i) => `<div class="cell l ${id === k.ok ? "ok" : "no"}">${k.L[i]}<i>${id === k.ok ? "✓" : "✗"}</i></div>`).join("");
  return `<div class="srow"><div class="rl"><small>חידה</small>${ri + 1}</div><div class="grid"><div class="nrow">${nums}</div><div class="lrow">${lets}</div><b class="cr cl1"></b><b class="cr cl2"></b></div></div>`;
}).join("");
const sheet = `<div class="page sheet"><img class="top" src="${logo}"><h2>דף הבדיקה – מבצע פך השמן</h2><div class="sm c">מניחים את חלונית הבדיקה מתחת למספרים של החידה – הפינות על הסימנים הצהובים – ומרימים רק את הדלת שמתחת לתשובה.</div>${sheetRows}<div class="cf">© סיפורי סבא · מותר להדפיס, לפרסם ולהפיץ</div></div>`;

const doors = Array(10).fill(`<div class="door"><span>?</span><i></i></div>`).join("");
const win = `<div class="page winpage"><h2>חלונית הבדיקה – לגזירה</h2>
<ol class="steps"><li>גוזרים מסביב לחלונית, לאורך הקו המקווקו הכחול.</li><li class="r">בכל דלת גוזרים רק את הקו האדום (צד, תחתית עם לשונית, צד). הקו העליון נשאר מחובר!</li><li>מקפלים כל דלת למעלה ובחזרה – כך היא תיפתח בקלות.</li></ol>
<div class="frame"><span class="sc">✂</span><div class="edge">▲ הקצה הזה נצמד מתחת לשורת המספרים ▲</div><div class="doors">${doors}</div><div class="lift">מרימים את הדלת בעזרת הלשונית הקטנה שלמטה</div>
<img class="lg" src="${logo}"><h1>מבצע פך השמן</h1><div class="sub">חלונית הבדיקה של סבא חיים</div>
<p>מניחים את החלונית מתחת למספרים של החידה,<br>כך שהפינות שלה נמצאות על הסימנים הצהובים.<br>מרימים רק את הדלת שמתחת לתשובה שלכם.<br>יצא ✓? מצאתם את האות! יצא ✗? סוגרים ומנסים שוב.<br>בחידה הבאה – מזיזים את החלונית שורה אחת למטה.</p>
<div class="tip">טיפ: הדביקו את הדף על קרטון דק לפני הגזירה, והחזיקו את החלונית עם אטב – יציב יותר.</div></div></div>`;

const css = `
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:Gisha,"Noto Sans Hebrew",Arial,"Segoe UI Emoji",sans-serif;color:#1f1a16;direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;page-break-after:always;position:relative;overflow:hidden}
.page:last-child{page-break-after:auto}
.quad{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.card{padding:7mm 8mm 6mm;border:0 dashed #aab;position:relative;overflow:hidden;font-size:9.8pt;line-height:1.4}
.quad .card{border-left:.3mm dashed #aab;border-bottom:.3mm dashed #aab}
.quad .card:nth-child(2n){border-left:0}
.quad .card:nth-child(n+3){border-bottom:0}
.card h3{font-size:14.5pt;color:#0f1a33;margin:1mm 0 2mm;display:flex;align-items:center;gap:2mm}
.card p{margin:0 0 1.2mm}
.cn{font-size:7.5pt;color:#7a6a55;font-weight:700}
.dr{width:3.6mm;height:4.8mm}.dr path{fill:#ffd24a;stroke:#b8860b;stroke-width:3}
.task{background:#eef2fb;border-right:1.2mm solid #0f1a33;border-radius:2mm;padding:1.8mm 3mm;margin:2.5mm 0}
.task b{display:block;color:#0f1a33}
.riddle{background:#fff6e2;border:.3mm solid #e6c37a;border-radius:2.5mm;padding:2mm 3mm;margin:2.5mm 0}
.riddle>b{color:#0f1a33}
.ans{font-weight:700;color:#0f1a33}
.chk{display:flex;align-items:center;gap:1.5mm;margin-top:1mm}
.next{font-weight:700;color:#0f1a33;margin-top:2mm}
.next span{display:block;font-weight:400;font-size:7.3pt;color:#7a6a55}
.cf{position:absolute;bottom:2.2mm;left:0;right:0;text-align:center;font-size:6.5pt;color:#8a8a8a}
.cover{text-align:center;padding-top:14mm}
.cover .lg{width:60mm}
.cover h1{font-size:25pt;color:#0f1a33;margin:3mm 0 0;line-height:1.1}
.cover .sub{color:#d8891c;font-weight:700;font-size:13pt;margin:2mm 0 5mm}
.cover .drops{display:flex;justify-content:center;gap:2mm;margin:4mm 0}
.cover .dr{width:6mm;height:8mm}.cover .dr path{fill:#fffdf5;stroke:#b8860b}
.cover hr{border:0;border-top:.3mm solid #ddd;margin:4mm 0}
.sm{font-size:8pt;color:#555}
.parents{padding-top:5mm}
.pb{color:#c0392b;font-weight:700;font-size:8pt;text-align:center}
.parents ol{margin:0 0 1mm;padding-right:5mm;font-size:8.2pt;line-height:1.3}
.parents h4{margin:1.5mm 0 .8mm;font-size:9pt;color:#0f1a33}
.hide{display:grid;grid-template-columns:1fr 1fr;gap:0 4mm;font-size:7.8pt;line-height:1.3}
.web{display:flex;gap:3mm;align-items:center;background:#fff6e2;border:.3mm solid #e6c37a;border-radius:2.5mm;padding:2mm 3mm;margin-top:2mm;font-size:8pt;line-height:1.3}
.qr{width:21mm;height:21mm;flex:none;background:#fff}.qr svg{width:100%;height:100%}
.u{direction:ltr;unicode-bidi:embed;color:#0f1a33;font-weight:700;font-size:7.5pt}
.sol{margin-top:2mm;font-size:7.5pt;color:#555}.sol span{font-weight:700;color:#0f1a33}
/* לוח */
.board{padding:12mm 14mm}
.bh{display:flex;align-items:center;gap:6mm;border-bottom:.8mm solid #0f1a33;padding-bottom:4mm;margin-bottom:5mm}
.bh img{width:34mm}.bh h2{margin:0 0 3mm;font-size:21pt;color:#0f1a33}.team{border-bottom:.3mm solid #99a;width:110mm;padding-bottom:1mm;font-size:10pt}
.bx{border:.3mm solid #ccd;border-radius:3mm;padding:4mm 5mm;margin-bottom:5mm;font-size:9.5pt;line-height:1.5}
.bx h3{margin:0 0 2mm;font-size:12pt;color:#0f1a33;display:flex;gap:2mm;align-items:center}
.bdrops{display:flex;justify-content:space-between;margin-top:3mm}
.bd{position:relative;width:21mm;text-align:center}.bd svg{width:21mm;height:28mm}.bd path{fill:#fff;stroke:#0f1a33;stroke-width:2}
.bd span{display:inline-block;background:#0f1a33;color:#fff;border-radius:50%;width:6mm;height:6mm;line-height:6mm;font-size:8pt;font-weight:700}
.two{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.two .bx{margin:0}
.two ol{padding-right:5mm;margin:0}
.cl{display:flex;align-items:center;gap:2mm;border-bottom:.2mm dotted #bbb;padding:1.4mm 0}
.sq{width:4.2mm;height:4.2mm;border:.4mm solid #0f1a33;border-radius:1mm;flex:none}
/* דף בדיקה */
.sheet{padding:8mm 8mm 0}
.sheet .top{display:block;margin:0 auto 1mm;width:34mm}
.sheet h2{text-align:center;color:#0f1a33;font-size:19pt;margin:0 0 1mm}
.c{text-align:center;margin-bottom:5mm}
.srow{display:flex;align-items:center;gap:3mm;margin-bottom:5.2mm}
.grid{position:relative;width:170mm}
.nrow,.lrow{display:flex}
.cell{width:17mm;height:11mm;border:.3mm solid #0f1a33;display:flex;align-items:center;justify-content:center;position:relative;font-weight:700}
.cell.n{background:#eef2fb;height:7mm;font-size:11pt;color:#0f1a33}
.cell.l{font-size:17pt;color:#0f1a33}
.cell.l i{position:absolute;top:.4mm;left:1.2mm;font-style:normal;font-size:8pt}
.cell.ok i{color:#1f8a5b}.cell.no i{color:#c0392b}
.cr{position:absolute;top:7mm;width:3.6mm;height:3.6mm;border-top:.8mm solid #e6a817}
.cl1{right:-3.2mm;border-right:.8mm solid #e6a817;transform:translateY(-.5mm)}
.cl2{left:-3.2mm;border-left:.8mm solid #e6a817;transform:translateY(-.5mm)}
.rl{width:20mm;height:18mm;border:.4mm solid #e6a817;border-radius:3mm;background:#fff6e2;text-align:center;font-size:20pt;font-weight:700;color:#0f1a33;line-height:1.1;padding-top:2mm}
.rl small{display:block;font-size:8pt}
/* חלונית */
.winpage{padding:9mm 12mm}
.winpage h2{text-align:center;color:#0f1a33;font-size:19pt;margin:0 0 2mm}
.steps{font-size:9pt;margin:0 0 4mm;padding-right:5mm}.steps .r{color:#c0392b;font-weight:700}
.frame{position:relative;border:.5mm dashed #0f1a33;border-radius:4mm;padding:4mm 7mm 8mm;height:240mm;text-align:center}
.sc{position:absolute;top:-4mm;left:-3mm;font-size:16pt;background:#fff;color:#0f1a33}
.edge{font-size:7.5pt;color:#d8891c;font-weight:700;margin-bottom:.5mm}
.doors{display:flex;justify-content:center}
.door{width:17mm;height:12mm;position:relative;border-right:.3mm dashed #c0392b;border-left:.3mm dashed #c0392b;border-bottom:.3mm dashed #c0392b;background:#fff6e2;display:flex;align-items:center;justify-content:center;color:#d8891c;font-weight:900;font-size:13pt}
.door i{position:absolute;bottom:-3mm;left:50%;margin-left:-3mm;width:6mm;height:3mm;border:.3mm dashed #c0392b;border-top:0;border-radius:0 0 3mm 3mm;background:#fff6e2}
.lift{font-size:7.5pt;color:#c0392b;margin-top:5mm}
.frame .lg{width:60mm;margin-top:14mm}
.frame h1{margin:2mm 0;color:#0f1a33;font-size:27pt}
.frame .sub{color:#d8891c;font-weight:700;font-size:13pt;margin-bottom:7mm}
.frame p{font-size:10.5pt;line-height:1.9;margin:0}
.tip{position:absolute;bottom:4mm;left:0;right:0;font-size:7.5pt;color:#7a6a55}
`;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><style>${css}</style></head><body>${cardsPages.join("")}${board}${sheet}${win}</body></html>`;
const out = process.argv[2];
const tmp = path.join(process.env.TEMP || HERE, "pach-print.html");
fs.writeFileSync(tmp, html, "utf8");
const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(fs.existsSync);
execFileSync(edge, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${process.env.TEMP}/pach-profile`, `--print-to-pdf=${out}`, pathToFileURL(tmp).href], { stdio: "pipe" });
console.log("ok", out, CARDS.length, all.length);
