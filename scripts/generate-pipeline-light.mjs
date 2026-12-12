// Replaces the 4 pipeline stage-preview images. The originals (mockup-
// organiser/strategist/architect/reviewer.png) were rendered with a dark
// vignette baked into the pixels — fine floating on a dark window, a
// visible dark box on the homepage's light cards. These are the isometric-
// vector style established on /mcp (flat-shaded, transparent background)
// recolored to the homepage's own light-mode accent instead of /mcp's
// lavender, so they actually composite cleanly here.
// Usage: node --env-file=.env scripts/generate-pipeline-light.mjs
import OpenAI from "openai";
import { writeFile } from "node:fs/promises";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const STYLE = `Isometric vector illustration, clean flat-shaded 3D isometric
perspective (not photoreal, not glossy, no gradients, no glow, no
reflections), each block/object built from simple geometric shapes with
exactly three flat shade tones per form (lightest on top face, medium on
left face, darkest on right face), all within one indigo-blue (#5e6ad2)
monochrome color family, thin 1.5px dark outlines on every edge, isolated
on a transparent background (nothing painted behind the object), the
style of a classic SaaS marketing isometric illustration set, generous
negative space, no text, no logos, no UI chrome.`;

const IMAGES = [
  {
    file: "mockup-organiser.png",
    prompt: `${STYLE} Scene: three flat isometric cards stacked with a slight
    offset, each with a small rounded badge tag in its top-left corner,
    centered composition, square framing.`,
  },
  {
    file: "mockup-strategist.png",
    prompt: `${STYLE} Scene: two flat isometric cards side by side, the
    right-hand one slightly raised with a checkmark badge floating above
    it, centered composition, square framing.`,
  },
  {
    file: "mockup-architect.png",
    prompt: `${STYLE} Scene: a single flat isometric document card with
    short horizontal line marks and three small square stat chips along
    its bottom edge, centered composition, square framing.`,
  },
  {
    file: "mockup-reviewer.png",
    prompt: `${STYLE} Scene: four small flat isometric tiles arranged in a
    2x2 grid, each tile topped with a small checkmark badge, centered
    composition, square framing.`,
  },
];

for (const { file, prompt } of IMAGES) {
  const response = await client.images.generate({
    model: "gpt-image-2.5-sunburst",
    prompt,
    size: "1024x1024",
    quality: "medium",
    background: "transparent",
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error(`No image returned for ${file}`);

  const path = `public/generated/${file}`;
  await writeFile(path, Buffer.from(b64, "base64"));
  console.log(`Saved ${path}`);
}
