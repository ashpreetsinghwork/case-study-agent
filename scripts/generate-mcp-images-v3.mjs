// Round 3 — replaces the glossy 3D-glass renders (generic AI-art look)
// with flat vector / line-art icons, closer to a design-system icon set.
// Overwrites the same filenames the page already references, so no code
// changes are needed — just new art.
// Usage: node --env-file=.env scripts/generate-mcp-images-v3.mjs
import OpenAI from "openai";
import { writeFile } from "node:fs/promises";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const STYLE = `Flat vector illustration, thin 2px outlined linework, minimal
flat color fill, absolutely no gradients, no drop shadows, no photorealism,
no 3D rendering, no glass or glossy material. Single accent color #7c85e8
(lavender-blue) used for fills and line accents against a solid near-black
background (#0b0a0f). Clean geometric shapes, generous negative space,
consistent stroke weight throughout, in the style of a modern SaaS product
icon set (like Linear's or Notion's own illustrations) — not an AI-art
render. No text, no logos, no realistic shading.`;

const IMAGES = [
  {
    file: "mcp-tool-review.png",
    size: "1024x1024",
    prompt: `${STYLE} Icon: a simple outlined magnifying glass hovering over
    a flat rectangle representing a browser window with two thin horizontal
    lines inside it, centered, square framing.`,
  },
  {
    file: "mcp-tool-score.png",
    size: "1024x1024",
    prompt: `${STYLE} Icon: a flat rounded shield outline with a simple
    checkmark inside it, centered, square framing.`,
  },
  {
    file: "mcp-tool-generate.png",
    size: "1024x1024",
    prompt: `${STYLE} Icon: a flat outlined pen/pencil drawn diagonally
    above a flat rectangle document shape with two thin horizontal lines,
    centered, square framing.`,
  },
  {
    file: "mcp-features-checklist.png",
    size: "1536x1024",
    prompt: `${STYLE} Icon: a flat outlined clipboard shape with four thin
    horizontal list lines, three plain outline checkmarks and one filled
    lavender checkmark on the list, positioned left-of-center with empty
    space on the right, wide framing.`,
  },
  {
    file: "mcp-algorithm-hexagon.png",
    size: "1536x1024",
    prompt: `${STYLE} Icon: six small flat outlined circles arranged in a
    hexagon pattern, each connected by a thin straight line to one slightly
    larger filled lavender circle in the center, positioned right-of-center
    with empty space on the left, wide framing.`,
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
