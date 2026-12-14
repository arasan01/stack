#!/usr/bin/env bun
import assert from "node:assert/strict";
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeWorkspace } from "./smoke/runner.mjs";
import { agentSkills } from "./validate-package.mjs";

const repo = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const model = { providerID: "stack-local", id: "smoke" };
const prompt = "Reply with stack-smoke-ok.";

function localModel() {
  const requests = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      if (new URL(request.url).pathname !== "/v1/chat/completions") return new Response(null, { status: 404 });
      const body = await request.json();
      requests.push({ messages: body.messages, tools: body.tools?.map(tool => tool.function.name) ?? [] });
      const lastUser = JSON.stringify(body.messages.findLast(message => message.role === "user")?.content ?? "");
      const content = lastUser.includes("<template>") && lastUser.includes("## Objective")
        ? `## Objective\n- ${prompt}\n\n## Work State\n### Completed\n- Replied.`
        : "stack-smoke-ok";
      const reply = { role: "assistant", content };
      const base = { id: "chatcmpl-stack", model: model.id, created: 1 };
      if (!body.stream) {
        return Response.json({ ...base, object: "chat.completion", choices: [{ index: 0, message: reply, finish_reason: "stop" }] });
      }
      const chunk = (delta, finish_reason) => `data: ${JSON.stringify({
        ...base, object: "chat.completion.chunk", choices: [{ index: 0, delta, finish_reason }],
      })}\n\n`;
      return new Response(chunk(reply, null) + chunk({}, "stop") + "data: [DONE]\n\n", {
        headers: { "content-type": "text/event-stream" },
      });
    },
  });
  return { server, requests };
}

function environment(root, port, { agents, options }) {
  const home = join(root, "home");
  const config = join(root, "config", "opencode");
  mkdirSync(home);
  mkdirSync(config, { recursive: true });
  writeFileSync(join(config, "opencode.json"), JSON.stringify({
    plugins: [options ? { package: repo, options } : repo],
    update: "disable",
    model: `${model.providerID}/${model.id}`,
    agents,
    permissions: ["shell", "edit", "subagent"].map(action => ({ action, resource: "*", effect: "allow" })),
    policies: [
      { action: "provider.use", resource: "*", effect: "deny" },
      { action: "provider.use", resource: model.providerID, effect: "allow" },
    ],
    providers: {
      [model.providerID]: {
        name: "Stack local smoke",
        env: ["STACK_LOCAL_KEY"],
        package: "@opencode/ai/providers/openai-compatible",
        settings: { baseURL: `http://127.0.0.1:${port}/v1` },
        models: { [model.id]: { name: "Smoke" } },
      },
    },
  }));
  return {
    PATH: process.env.PATH,
    HOME: home, USERPROFILE: home, TMPDIR: root, TEMP: root, TMP: root,
    XDG_CONFIG_HOME: join(root, "config"), XDG_CACHE_HOME: join(root, "cache"),
    XDG_DATA_HOME: join(root, "data"), XDG_STATE_HOME: join(root, "state"),
    OPENCODE_CONFIG_DIR: config, OPENCODE_DISABLE_PROJECT_CONFIG: "1",
    OPENCODE_DISABLE_MODELS_FETCH: "1", OPENCODE_DISABLE_CLAUDE_CODE: "1",
    OPENCODE_PASSWORD: crypto.randomUUID(), STACK_LOCAL_KEY: "local-only",
  };
}

async function debugAgents(url, cwd, env, signal) {
  const child = Bun.spawn(["opencode", "debug", "agents", "--server", new URL(url).origin], {
    cwd, env, stdout: "pipe", stderr: "inherit",
  });
  const stop = () => child.kill("SIGKILL");
  signal.addEventListener("abort", stop);
  try {
    const [output, status] = await Promise.all([new Response(child.stdout).text(), child.exited]);
    signal.throwIfAborted();
    assert.equal(status, 0, "opencode debug agents failed");
    return JSON.parse(output);
  } finally {
    signal.removeEventListener("abort", stop);
    if (child.exitCode === null) stop();
    await child.exited;
  }
}

function checkScope(system, role) {
  assert.ok(system.includes("Prefer dedicated OpenCode tools"), `Missing common guidance for ${role}`);
  assert.equal(system.includes("load and follow skill:arasan01-mode"), role === "main", `Wrong startup scope for ${role}`);
  assert.equal(system.includes("also load skill:human-interface-design"), role === "main", `Wrong UI scope for ${role}`);
  assert.equal(system.includes("skill:nuclear-code-quality-review"), role === "reviewer", `Wrong review scope for ${role}`);
  assert.ok(!system.includes("Preserve the role, authorized scope"), `Compaction instructions leaked into ${role}`);
  assert.doesNotMatch(system, /current OMP session|skill:\/\/(?:arasan01-mode|nuclear-code-quality-review)/,
    `OMP instructions leaked into ${role}`);
}

async function check(api, workspace, requests, agents, { agents: configured, options }) {
  const { version } = await api("info");
  assert.equal(version, "2.5.1", `Expected OpenCode 2.5.1 on PATH, received ${version}`);
  const location = new URLSearchParams({ "location[directory]": workspace });
  for (const id of ["architect", "comment-sicko", "reviewer"]) {
    const agent = agents.find(agent => agent.id === id);
    assert.equal(agent?.mode, options?.[id] === false ? "primary" : "subagent", `Wrong ${id} mode`);
    if (configured?.[id]) assert.equal(agent.description, configured[id].description);
  }
  const { data: plugins } = await api(`plugin?${location}`);
  const stack = plugins.find(plugin => plugin.id === "arasan01.stack");
  assert.equal(stack?.state.status, "active", `Stack plugin not active: ${JSON.stringify(plugins)}`);
  if (options?.reviewer === false) {
    console.log(`OpenCode ${version}: opt-outs preserved all three user-defined primary agents`);
    return;
  }
  const sessionOptions = { location: { directory: workspace }, model };
  const { data: session } = await api("session", { ...sessionOptions, title: "Stack smoke" });
  const userTurn = text => requests.find(({ messages }) => messages.some(message => message.role === "user" && JSON.stringify(message.content).includes(text)));
  const systemText = ({ messages }) => JSON.stringify(messages.filter(message => message.role === "system"));

  async function checkChild(agent) {
    const { data: child } = await api("session", { ...sessionOptions, parentID: session.id, agent, title: `Stack smoke ${agent}` });
    const text = `For the ${agent} child, reply with stack-smoke-ok.`;
    await api(`session/${child.id}/prompt`, { text });
    await api(`experimental/session/${child.id}/wait`, {});
    const childTurn = userTurn(text);
    assert.ok(childTurn, `The local provider did not receive the ${agent} prompt`);
    checkScope(systemText(childTurn), agent);
    assert.ok(!systemText(childTurn).includes(session.id), "Parent session ID leaked to child");
    return childTurn;
  }

  if (configured?.reviewer) {
    const turn = await checkChild("reviewer");
    assert.ok(systemText(turn).includes(configured.reviewer.system), "Missing user-configured reviewer instructions");
    assert.ok(turn.tools.includes("shell"), `User-configured reviewer lost shell: ${turn.tools}`);
    console.log(`OpenCode ${version}: user-configured reviewer instructions, shell and review scope preserved`);
    return;
  }

  const expected = agentSkills(join(repo, "skills"));
  const { data: skills } = await api(`skill?${location}`);
  const byID = new Map(skills.map(skill => [skill.id, skill]));
  for (const { name, filePath } of expected) {
    const skill = byID.get(name);
    assert.ok(skill, `OpenCode did not register skill ${name}`);
    assert.equal(realpathSync(skill.path), realpathSync(filePath), `${name} resolved outside the checkout`);
    const internal = /^(principle-|interface-design-(principle|workflow)-)/.test(name);
    assert.equal(skill.autoinvoke === false, internal, `Unexpected autoinvoke policy for ${name}`);
  }

  const path = `session/${session.id}`;
  await api(`experimental/${path}/skill`, { id: "arasan01-mode", resume: false });
  await api(`${path}/prompt`, { text: prompt });
  await api(`experimental/${path}/wait`, {});
  const { data: messages } = await api(`${path}/context`);
  const answer = messages.findLast(message => message.type === "assistant");
  assert.ok(answer?.content.some(part => part.type === "text" && part.text === "stack-smoke-ok"),
    `OpenCode did not finish the local turn: ${JSON.stringify(answer?.error ?? messages.at(-1))?.slice(-1500)}`);
  const turn = userTurn(prompt);
  assert.ok(turn, "The local provider did not receive the session prompt");
  checkScope(systemText(turn), "main");
  assert.ok(JSON.stringify(turn.messages).includes("Bring your own judgment."), "OpenCode did not send the activated arasan01-mode body");

  await checkChild("architect");
  const { tools } = await checkChild("reviewer");
  for (const name of ["read", "skill"]) {
    assert.ok(tools.includes(name), `Default reviewer missing ${name}: ${tools}`);
  }
  for (const name of ["edit", "patch", "write", "shell", "subagent"]) {
    assert.ok(!tools.includes(name), `Default reviewer exposed ${name}: ${tools}`);
  }

  requests.length = 0;
  await api(`${path}/compact`, {});
  await api(`experimental/${path}/wait`, {});
  const { data: history } = await api(`${path}/message`);
  const summary = history.find(message => message.type === "compaction" && message.reason === "manual");
  assert.equal(summary?.status, "completed", `Manual compaction failed: ${JSON.stringify(summary?.error ?? summary)}`);
  assert.ok(requests.some(request => {
    const instructions = systemText(request);
    return instructions.includes("Preserve the role, authorized scope") && instructions.includes("unfinished step");
  }), "Missing stack instructions in the compaction request");

  assert.ok(history.some(message => message.type === "user" && message.text === prompt),
    "Original user request unavailable in the compacted session");
  await api(`experimental/${path}/skill`, { id: "resume", resume: false });
  const resumePrompt = "After compaction, reply with stack-smoke-ok.";
  await api(`${path}/prompt`, { text: resumePrompt });
  await api(`experimental/${path}/wait`, {});
  const resumed = userTurn(resumePrompt);
  assert.ok(resumed, "The local provider did not receive the resumed prompt");
  const resumedSystem = systemText(resumed);
  checkScope(resumedSystem, "main");
  assert.match(resumedSystem, /After each compaction, reload the mode and use skill:resume/, "Missing recovery guidance");
  assert.ok(!resumedSystem.includes("skill:recall"), "Cross-session lookup requested after compaction");
  assert.ok(resumedSystem.includes(`Current OpenCode session ID: ${session.id}`), "Wrong recovery session");
  assert.ok(JSON.stringify(resumed.messages).includes("Resume the current session"), "Missing resume instructions");
  console.log(`OpenCode ${version}: ${expected.length} checkout skills, three stack subagents, main and child context, read-only reviewer, skill activation and compaction`);
}

async function run(fixture, provider, config) {
  const env = environment(fixture.root, provider.server.port, config);
  const child = Bun.spawn(["opencode", "serve", "--stdio", "--hostname", "127.0.0.1", "--port", "0"], {
    cwd: fixture.workspace, env, stdin: "pipe", stdout: "pipe", stderr: "inherit",
  });
  const controller = new AbortController();
  const interrupt = () => controller.abort(new Error("OpenCode smoke interrupted"));
  process.once("SIGINT", interrupt);
  process.once("SIGTERM", interrupt);
  const timer = setTimeout(() => controller.abort(new Error("OpenCode smoke exceeded 30 seconds")), 30000);
  const { signal } = controller;
  signal.addEventListener("abort", () => child.kill("SIGKILL"));
  try {
    let output = "";
    for await (const chunk of child.stdout) {
      output += Buffer.from(chunk).toString();
      if (output.includes("\n")) break;
    }
    signal.throwIfAborted();
    assert.ok(output.includes("\n"), `OpenCode exited before announcing its URL. Check opencode 2.5.1 on PATH. ${output}`);
    const { url } = JSON.parse(output.split("\n", 1)[0]);
    assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\/?$/);
    const agents = await debugAgents(url, fixture.workspace, env, signal);
    const authorization = `Basic ${Buffer.from(`opencode:${env.OPENCODE_PASSWORD}`).toString("base64")}`;
    await check(async (path, body) => {
      const response = await fetch(new URL(`/api/${path}`, url), {
        method: body ? "POST" : "GET", headers: { authorization, "content-type": "application/json" },
        body: JSON.stringify(body), signal,
      });
      if (!response.ok) throw new Error(`OpenCode ${path}: HTTP ${response.status} ${await response.text()}`);
      if (response.status !== 204) return response.json();
    }, fixture.workspace, provider.requests, agents, config);
  } finally {
    child.stdin.end();
    const force = setTimeout(() => child.kill("SIGKILL"), 2000);
    await child.exited;
    clearTimeout(force);
    clearTimeout(timer);
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", interrupt);
  }
}

async function smoke(config = {}) {
  const fixture = makeWorkspace();
  try {
    const provider = localModel();
    try {
      await run(fixture, provider, config);
    } finally {
      await provider.server.stop(true);
    }
  } finally {
    fixture.dispose();
  }
}

await smoke();
await smoke({ agents: { reviewer: { mode: "subagent", description: "Smoke reviewer", system: "Review as the stack smoke fixture reviewer." } } });
await smoke({
  agents: {
    architect: { description: "Primary smoke architect" },
    "comment-sicko": { description: "Primary smoke comment auditor" },
    reviewer: { description: "Primary smoke reviewer" },
  },
  options: { architect: false, "comment-sicko": false, reviewer: false },
});
