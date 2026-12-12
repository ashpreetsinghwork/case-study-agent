// Illustrations for /mcp — the dark-mode MCP connect page. Same model/
// pattern as generate-portfolio-tiles.mjs (gpt-image-2.5-sunburst via the
// classic images.generate endpoint).
// One consistent visual world across all three: dark background, lavender-
// blue glow (#7c85e8, matches the page's --primary dark token), cinematic
// soft 3D render, premium tech-product look — no real logos or readable UI.
// Usage: node --env-file=.env scripts/generate-mcp-images.mjs
import OpenAI from "openai";
import { writeFile } from "node:fs/promises";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const STYLE = `Dark cinematic 3D render, near-black background (#0b0a0f),
glowing lavender-blue light (#7c85e8) as the only accent color, soft volumetric
glow, frosted glass and smooth matte surfaces, premium tech-product aesthetic
(like a Linear or Vercel launch illustration), shallow depth of field, no
text, no logos, no readable UI, no real brand likeness.`;

const IMAGES = [
  {
    file: "mcp-hero.png",
    size: "1536x1024",
    prompt: `${STYLE} Scene: a stack of thin floating glass panels (representing
    web pages) suspended in dark space, one glowing lavender scanning beam of
    light sweeping across them top to bottom, faint particle dust in the beam,
    wide cinematic composition with empty negative space on both sides for
    text overlay.`,
  },
  {
    file: "mcp-tool-review.png",
    size: "1024x1024",
    prompt: `${STYLE} Scene: a single glowing lavender magnifying glass made of
    light hovering over one thin floating glass panel, soft reflection below,
    centered composition, square framing.`,
  },
  {
    file: "mcp-tool-score.png",
    size: "1024x1024",
    prompt: `${STYLE} Scene: a glowing lavender circular badge/seal made of
    light with a checkmark of light inside it, softly floating, faint glass
    shards orbiting it, centered composition, square framing.`,
  },
];

for (const { file, size, prompt } of IMAGES) {
  const response = await client.images.generate({
    model: "gpt-image-2.5-sunburst",
    prompt,
    size,
    quality: "medium",
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error(`No image returned for ${file}`);

  const path = `public/generated/${file}`;
  await writeFile(path, Buffer.from(b64, "base64"));
  console.log(`Saved ${path}`);
}
