// Bento-card illustrations — one full image per card, composed with the
// subject pushed to the bottom-right third so the top-left stays empty for
// the text overlay. Same isometric style/model as the feature-card icons,
// transparent background so they composite cleanly onto the dark cards.
// Usage: node --env-file=.env scripts/generate-bento-images.mjs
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
on a transparent background, the style of a classic SaaS marketing
isometric illustration set. Composition: the entire object/scene is placed
in the bottom-right third of the frame, small-to-medium in scale, with the
top-left two-thirds of the frame completely empty (no object, no shadow,
nothing) so text can be overlaid there. No text, no logos, no UI chrome.`;

const IMAGES = [
  {
    file: "bento-before-apply.png",
    prompt: `${STYLE} Scene: a small isometric desktop monitor with a
    magnifying glass tilted beside it.`,
  },
  {
    file: "bento-after-ship.png",
    prompt: `${STYLE} Scene: a small isometric trophy with a checkmark
    shape floating just above it.`,
  },
  {
    file: "bento-prepping-review.png",
    prompt: `${STYLE} Scene: a small stack of isometric document pages with
    a pencil resting diagonally across the top page.`,
  },
  {
    file: "bento-after-rejection.png",
    prompt: `${STYLE} Scene: a small isometric open envelope with a folded
    letter sliding out of it.`,
  },
];

for (const { file, prompt } of IMAGES) {
  const response = await client.images.generate({
    model: "gpt-image-2.5-sunburst",
    prompt,
    size: "1536x1024",
    quality: "medium",
    background: "transparent",
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error(`No image returned for ${file}`);

  const path = `public/generated/${file}`;
  await writeFile(path, Buffer.from(b64, "base64"));
  console.log(`Saved ${path}`);
}
