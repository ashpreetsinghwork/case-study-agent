// Round 2 of /mcp illustrations — same style/model as generate-mcp-images.mjs.
// Usage: node --env-file=.env scripts/generate-mcp-images-2.mjs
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
    file: "mcp-tool-generate.png",
    size: "1024x1024",
    prompt: `${STYLE} Scene: a glowing lavender quill pen made of light, writing
    across a floating glass document page, a faint trail of light particles
    behind the nib, centered composition, square framing.`,
  },
  {
    file: "mcp-features-checklist.png",
    size: "1536x1024",
    prompt: `${STYLE} Scene: a floating glass clipboard tilted in 3D space,
    a short list of glowing lavender checkmarks down its front, one line
    glowing amber as if mid-review, soft reflection below, wide cinematic
    composition with empty space on the right for text overlay.`,
  },
  {
    file: "mcp-algorithm-hexagon.png",
    size: "1536x1024",
    prompt: `${STYLE} Scene: six small glowing lavender glass nodes arranged in
    a hexagon, thin glowing lines connecting each node to a slightly larger
    central node, like a weighted network feeding one score, floating in dark
    space, wide cinematic composition with empty space on the left for text
    overlay.`,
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
