import { parse as parseYaml } from "yaml";

export function parseFrontmatter(text) {
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!block) return { data: null, body: text };
  return { data: parseYaml(block[1]) ?? {}, body: text.slice(block[0].length) };
}

export const internalSkill = /^(?:principle-|interface-design-(?:principle|workflow)-)/;
