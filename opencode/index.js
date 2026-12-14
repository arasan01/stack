import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Plugin, Skill } from "@opencode/plugin";
import { internalSkill, parseFrontmatter } from "./frontmatter.js";

const root = fileURLToPath(new URL("../", import.meta.url));

async function readSource(path, id) {
  const { data, body } = parseFrontmatter(await readFile(path, "utf8"));
  if (data?.name !== id || typeof data.description !== "string" || !data.description.trim()) {
    throw new Error(`${path}: expected name ${id} and a non-empty description`);
  }
  return { description: data.description, body };
}

async function readSkills() {
  const directory = join(root, "skills");
  const entries = await readdir(directory, { withFileTypes: true });
  const ids = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort();
  const skills = await Promise.all(ids.map(async (id) => {
    const path = join(directory, id, "SKILL.md");
    const source = await readSource(path, id).catch((error) => {
      if (error.code === "ENOENT" && error.path === path) return null;
      throw error;
    });
    if (source === null) return null;
    return {
      id: Skill.ID.make(id),
      name: Skill.Name.make(id),
      description: source.description,
      path: Skill.Info.fields.path.make(path),
      content: source.body.trim(),
      autoinvoke: !internalSkill.test(id),
    };
  }));
  return skills.filter((skill) => skill !== null);
}

async function readAgent(id) {
  const { description, body } = await readSource(join(root, "agents", `${id}.md`), id);
  const system = id === "architect"
    ? 'Load skill:architect with the skill tool ({"id":"architect"}). Follow its method and honor the scope, constraints, deliverables and stopping point set by the caller.'
    : body.trim();
  return { id, description, system };
}

async function readContext(name) {
  return (await readFile(join(root, "opencode", "context", `${name}.md`), "utf8")).trim();
}

const reviewerSystem = "Review only the assigned change. Do not edit, run commands, or delegate. Lead with findings in order of impact. Cite the file and line, triggering conditions, and observable consequence for each finding. Distinguish regressions from pre-existing issues. If you find no defects, say so. Report any evidence you could not inspect.";
const reviewerTools = new Set(["read", "glob", "grep", "skill"]);

export default Plugin.define({
  id: "arasan01.stack",
  async setup(ctx) {
    const [skills, common, main, reviewer, compaction, ...agents] = await Promise.all([
      readSkills(),
      readContext("common"),
      readContext("main"),
      readContext("reviewer"),
      readContext("compaction"),
      readAgent("architect"),
      readAgent("comment-sicko"),
    ]);
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill);
    });
    const provideReviewer = ctx.options.reviewer !== false;
    async function isDefaultReviewer() {
      if (!provideReviewer) return false;
      const { data } = await ctx.agent.get({ agentID: "reviewer" });
      return data.system === reviewerSystem;
    }
    await ctx.agent.transform((editor) => {
      for (const { id, description, system } of agents) {
        editor.update(id, (agent) => {
          agent.mode = "subagent";
          agent.description = description;
          agent.system = system;
        });
      }
      if (provideReviewer && !editor.get("reviewer")) {
        editor.update("reviewer", (agent) => {
          agent.mode = "subagent";
          agent.description = "Independently review a scoped change without modifying it.";
          agent.system = reviewerSystem;
        });
      }
    });
    await ctx.permission.hook("evaluate", async (event) => {
      if (event.agent !== "reviewer" || event.action === "external_directory" || reviewerTools.has(event.action)) return;
      if (await isDefaultReviewer()) event.effect = "deny";
    });
    await ctx.tool.hook("execute.before", async (event) => {
      if (event.agent !== "reviewer" || reviewerTools.has(event.tool)) return;
      if (await isDefaultReviewer()) throw new Error(`The read-only reviewer cannot use ${event.tool}.`);
    });
    await ctx.session.hook("context", async (event) => {
      const session = await ctx.session.get({ sessionID: event.sessionID });
      event.system.push({ type: "text", text: common });
      if (!session.parentID) event.system.push({ type: "text", text: main });
      if (event.agent !== "reviewer") return;
      event.system.push({ type: "text", text: reviewer });
      if (await isDefaultReviewer()) {
        for (const tool of Object.keys(event.tools)) {
          if (!reviewerTools.has(tool)) delete event.tools[tool];
        }
      }
    });
    await ctx.session.hook("compaction", (event) => {
      event.system.push({ type: "text", text: compaction });
    });
  },
});
