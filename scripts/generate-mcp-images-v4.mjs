// Round 4 — the 3 feature-card images only. Flat line-icons read as too
// sparse at this size; these are isometric vector illustrations instead —
// detailed, dimensional blocks, still controlled (one hue family, flat
// shaded faces, no gloss/photorealism), on a black background.
// Usage: node --env-file=.env scripts/generate-mcp-images-v4.mjs
import OpenAI from "openai";
import { writeFile } from "node:fs/promises";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const STYLE = `Isometric vector illustration, clean flat-shaded 3D isometric
perspective (not photoreal, not glossy, no gradients, no glow, no
reflections), each block/object built from simple geometric shapes with
exactly three flat shade tones per form (lightest on top face, medium on
left face, darkest on right face), all within one neutral cool-grey
(#c7c3cf light tone, #6e697a dark tone) monochrome color family, thin
1.5px dark outlines on every edge, isolated
on a transparent background (nothing behind the object — nothing painted
to fill the frame), the style of a classic SaaS marketing isometric
illustration set (like Icons8's isometric pack or an older Notion/Linear
illustration), generous negative space, no text, no logos, no UI chrome.`;

const IMAGES = [
  {
    file: "mcp-tool-review.png",
    size: "1024x1024",
    prompt: `${STYLE} Scene: an isometric desktop monitor displaying a stack
    of flat browser-window blocks, with an isometric magnifying glass
    object tilted beside it, centered composition, square framing.`,
  },
  {
    file: "mcp-tool-score.png",
    size: "1024x1024",
    prompt: `${STYLE} Scene: an isometric trophy/badge block standing on a
    small isometric platform, a large checkmark shape built from blocks
    floating just above it, centered composition, square framing.`,
  },
  {
    file: "mcp-tool-generate.png",
    size: "1024x1024",
    prompt: `${STYLE} Scene: a stack of isometric flat document-page blocks
    with an isometric pencil object resting diagonally across the top page,
    centered composition, square framing.`,
  },
];

for (const { file, size, prompt } of IMAGES) {
  const response = await client.images.generate({
    model: "gpt-image-2.5-sunburst",
    prompt,
    size,
    quality: "medium",
    background: "transparent",
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error(`No image returned for ${file}`);

  const path = `public/generated/${file}`;
  await writeFile(path, Buffer.from(b64, "base64"));
  console.log(`Saved ${path}`);
}
