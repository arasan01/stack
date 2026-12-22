import { MCPManager } from "@oh-my-pi/pi-coding-agent/mcp/manager";
import { USER_INTERRUPT_LABEL } from "@oh-my-pi/pi-coding-agent/session/transcript/messages";
import { decodeInput } from "@oh-my-pi/pi-tui/driver/input/decoder";
import { untilAborted } from "@oh-my-pi/pi-utils";

// OMP exposes chip labels through getEditorText(), but setEditorText() discards their payloads.
const chipSymbols = [
  "chip.paste", "chip.image", "chip.video", "chip.audio", "chip.secret", "icon.extensionSkill",
  "mention.agent", "mention.peer", "mention.diff", "mention.branch", "mention.commit", "mention.tag",
  "mention.pr", "mention.issue",
  "mention.model", "mention.session", "mention.integration", "mention.ssh", "mention.git",
  "mention.file", "mention.secret", "cmd.computer", "cmd.globe",
];

function containsChip(draft, symbols) {
  // Session cards use their own icon instead of the theme's mention glyph.
  if (/[\p{Co}\p{Extended_Pictographic}\p{Regional_Indicator}][^\x00-\x7f\s]{0,7} [A-Z0-9]{1,8}: \S/u.test(draft)) return true;
  return chipSymbols.some(key => {
    const glyph = symbols.symbol(key);
    return glyph && draft.includes(`${glyph} `);
  });
}

async function rewrite(sdk, ctx, draft, signal) {
  const parent = sdk.AgentRegistry.global().get(ctx.agent.id)?.session;
  const rootSessionId = ctx.sessionManager.getSessionId();
  if (parent?.sessionManager?.getSessionId() !== rootSessionId) throw new Error("No active OMP session");
  if (!ctx.model) throw new Error("No active model");
  for (const name of ["sharpen", "reframe"]) {
    if (!ctx.skills.some(skill => skill.name === name)) throw new Error(`Missing skill: ${name}`);
  }

  const leaf = ctx.sessionManager.getLeafId();
  const branch = leaf
    ? parent.sessionManager.cloneCurrentSession({ persist: false })
    : sdk.SessionManager.inMemory(ctx.cwd);
  if (leaf) branch.createBranchedSession(leaf, { trigger: "tan" });
  branch.adoptArtifactManager(ctx.sessionManager.getArtifactManager());
  const id = branch.getSessionId();
  branch.appendCustomEntry(sdk.TAN_FORK_BOUNDARY_CUSTOM_TYPE, id);

  const tools = parent.getEnabledToolNames();
  const mounted = parent.getMountedToolCommandNames();
  const manager = MCPManager.instance();
  const mcp = manager && sdk.followMCPTools(manager, { scope: id });
  let child;
  const abort = () => child.abort({ reason: USER_INTERRUPT_LABEL });
  try {
    const { session } = await sdk.createAgentSession({
      cwd: ctx.cwd,
      sessionManager: branch,
      parentTaskPrefix: `Refine${id.slice(-12)}`,
      rootSessionId,
      tanFork: true,
      model: ctx.model,
      modelRegistry: ctx.modelRegistry,
      thinkingLevel: parent.configuredThinkingLevel(),
      settings: sdk.createSubagentSettings(parent.settings),
      costGate: parent.costGate,
      systemPrompt: ctx.getSystemPrompt(),
      skills: ctx.skills,
      localProtocolOptions: ctx.localProtocolOptions,
      parentMnemopiSessionState: parent.getMnemopiSessionState(),
      asyncJobManager: parent.asyncJobManager,
      toolNames: tools,
      mountedToolNames: mounted,
      disableExtensionDiscovery: true,
      preloadedPreparedExtensions: parent.preparedExtensions?.length ? parent.preparedExtensions : undefined,
      preloadedExtensionPaths: parent.extensionPaths,
      extensionRoots: parent.extensionRootsProvider,
      enableMCP: false,
      mcpTools: mcp?.proxyTools(),
      mcpToolScope: mcp?.scope,
      syncMCPTools: mcp && (() => mcp.sync()),
    });
    child = session;
    mcp?.bind(child);
    signal.throwIfAborted();
    signal.addEventListener("abort", abort, { once: true });
    await child.setActiveToolPresentation(tools, mounted, signal);
    child.setTodoPhases([]);
    signal.throwIfAborted();
    const outputContract =
      "Work through both skills internally, then reply with only the final rewritten prompt for the editor. Do not include headings, explanations, teaching notes, labels, code fences, a preamble, or a closing note.";
    await child.prompt(`skill:sharpen skill:reframe ${draft}\n\n${outputContract}`, { attribution: "user", throwOnDrop: true });
    await untilAborted(signal, child.waitForRunEnd());
    signal.throwIfAborted();
    const last = child.getLastAssistantMessage();
    if (last?.stopReason !== "stop") throw new Error(last?.errorMessage || "Incomplete reply");
    const text = child.getLastAssistantText();
    if (!text) throw new Error("The model returned no draft");
    return text;
  } finally {
    signal.removeEventListener("abort", abort);
    if (child) await child.dispose();
    else {
      mcp?.dispose();
      await branch.close();
    }
  }
}

export default function refine(pi) {
  pi.registerCommand("refine", {
    description: "Rewrite a prompt in the editor without sending it",
    async handler(args, ctx) {
      const { ui } = ctx;
      if (!ui.composer) return ui.notify("/refine requires the OMP terminal editor", "warning");
      if (!args.trim()) return ui.setEditorText("/refine ");

      const session = ctx.sessionManager.getSessionId();
      const controller = new AbortController();
      const widget = `refine-${crypto.randomUUID()}`;
      ui.setWidget(widget, ["Refining prompt…  Esc to cancel"]);
      const removeHandler = ui.onTerminalInput(data => {
        if (data !== "\x03" && !data.startsWith("\x1b")) return;
        if (data.startsWith("\x1b[200~")) return;
        const [event] = decodeInput(data, { kitty: true });
        if (event?.type !== "key" || event.key.kind === "release") return;
        if (event.key.id !== "escape" && event.key.id !== "ctrl+c") return;
        controller.abort();
        return { consume: true };
      });
      let result;
      try {
        result = await rewrite(pi.pi, ctx, args, controller.signal);
      } catch (error) {
        if (!controller.signal.aborted) ui.notify(`Refine failed: ${error.message}`, "error");
      } finally {
        removeHandler();
        ui.setWidget(widget, undefined);
      }
      if (ctx.sessionManager.getSessionId() !== session) return;

      const draft = ui.getEditorText();
      const completed = result && !controller.signal.aborted;
      const prefix = completed ? result : `/refine ${args}`;
      if (draft && containsChip(draft, ui.theme.symbols)) {
        ui.notify(`Copy this above your draft to preserve its chips:\n\n${prefix}`, "info");
        return;
      }
      ui.setEditorText(completed || draft ? `${prefix}\n\n${draft}` : prefix);
    },
  });
}
