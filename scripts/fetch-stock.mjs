// Downloads hand-picked free-licence (Unsplash License) mood photos into content/stock/.
// Never presented as our products. Credits are written to content/stock/credits.json.
import fs from "node:fs/promises";
import path from "node:path";

const OUT = "content/stock";
const PICKS = [
  ["hero", "wcgCFUi_Zws", "A woman in a purple and gold silk sari", "Bella Pon Fruitsia"],
  ["bride-green", "y9HsMX3-mUY", "A smiling woman in a green, gold and red silk sari", "Bella Pon Fruitsia"],
  ["bride-red-1", "2DZmm6QKFQE", "A bride in a red and gold bridal outfit", "Harsh Gupta"],
  ["bride-red-2", "EIrDRTmfJc4", "A bride in red and gold, close portrait", "Harsh Gupta"],
  ["bride-veil", "T6F0IrysJjg", "A woman in red and gold holding a dupatta over her head", "Jenish Ghaadiya"],
  ["wedding-down", "T-PUQaJ8YEw", "A woman in a wedding sari looking down", "Dollar Gill"],
  ["pink-gold", "Xqa_NWl4xEY", "A woman in a pink and orange sari with gold jewellery", "Sabesh Photography LTD"],
  ["white-red", "j7Ljsqhnwag", "A woman in a white and red sari", "Sabesh Photography LTD"],
  ["red-white-trees", "rjgFxE3eARQ", "A woman in a red and white sari among green trees", "Sabesh Photography LTD"],
  ["posing", "Rm9DL9DmGi4", "A woman in a silk sari posing", "shades by 43"],
  ["colourful", "dCuCMZ9XnHg", "A woman in a colourful sari", "Horitoki Ltd"],
  ["red-brown", "xTrp1WOq2Do", "A woman in a red and brown sari", "Bulbul Ahmed"],
  ["blue-yellow", "tjRs987fPfg", "A woman in a blue and yellow sari", "Bulbul Ahmed"],
  ["pink-porch", "nQAseP3G96Q", "A woman in a pink sari on a porch", "Ghunnghat Delhi"],
  ["teal-fabric", "dQO-3ud96rQ", "Close-up of teal silk fabric", "Jatin Gajjar"],
  ["fabric-pile", "udCX1mvNFos", "A pile of folded fabrics on a table", "Jainica Dhingra"],
  ["gold-threads", "LeYd0uXln3I", "Golden threads hanging on a loom", "Esha Verma"],
  ["loom-weaver", "BaoQqcXusxE", "A weaver working a patterned textile on a wooden loom", "Apekshit Srivastava"],
  ["yarn-shelf", "e48_y97OUMU", "Bunches of colourful yarn on a wooden shelf", "Esha Verma"],
  ["market-street", "zy8sSOXi2D0", "A narrow street lined with clothing shops", "ABHIRAM PH"],
  ["textiles-stack", "bsxCeDUuprM", "Colourful patterned textiles stacked for sale", "Sounak Mukherjee"],
  ["fabric-market", "VichkCkTQ3c", "A woman examining fabric at a market", "Kushali Bhagat"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await fs.mkdir(OUT, { recursive: true });
const credits = [];
for (const [slot, id, alt, by] of PICKS) {
  const file = path.join(OUT, `${slot}.jpg`);
  const credit = { slot, file: `${slot}.jpg`, alt, credit: `Photo by ${by} on Unsplash`, licence: "Unsplash License", source: `https://unsplash.com/photos/${id}` };
  try {
    await fs.access(file);
    credits.push(credit);
    continue;
  } catch {}
  try {
    const res = await fetch(`https://unsplash.com/photos/${id}/download?force=true&w=2000`, { redirect: "follow" });
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
    await fs.writeFile(file, Buffer.from(await res.arrayBuffer()));
    credits.push(credit);
    console.log("ok", slot);
  } catch (e) {
    console.warn("skip", slot, e.message);
  }
  await sleep(400);
}
await fs.writeFile(path.join(OUT, "credits.json"), JSON.stringify(credits, null, 2));
console.log(`${credits.length}/${PICKS.length} stock photos ready`);
