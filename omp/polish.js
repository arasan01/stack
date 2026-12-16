import { MCPManager } from "@oh-my-pi/pi-coding-agent/mcp/manager";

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
  const abort = () => child.abort();
  try {
    const { session } = await sdk.createAgentSession({
      cwd: ctx.cwd,
      sessionManager: branch,
      parentTaskPrefix: `Polish${id.slice(-12)}`,
      parentAgentId: ctx.agent.id,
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
    await child.prompt(`skill:sharpen skill:reframe ${draft}`, { attribution: "user" });
    await child.waitForRunEnd();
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

export default function polish(pi) {
  pi.registerCommand("polish", {
    description: "Rewrite a prompt in the editor without sending it",
    async handler(args, ctx) {
      const { ui } = ctx;
      if (!ui.composer) return ui.notify("/polish requires the OMP terminal editor", "warning");
      if (!args.trim()) return ui.setEditorText("/polish ");

      const session = ctx.sessionManager.getSessionId();
      const controller = new AbortController();
      let draft = `/polish ${args}`;
      try {
        const result = await ui.custom((_ui, _theme, _keys, done) => {
          rewrite(pi.pi, ctx, args, controller.signal).then(
            text => { if (!controller.signal.aborted) done({ text }); },
            error => { if (!controller.signal.aborted) done({ error }); },
          );
          return {
            render: () => ["Polishing prompt…  Esc to cancel"],
            handleInput(data) {
              if (data === "\x1b" || data === "\x03") done();
            },
            dispose: () => controller.abort(),
          };
        });
        if (result?.error) throw result.error;
        if (result?.text) draft = result.text;
      } catch (error) {
        ui.notify(`Polish failed: ${error.message}`, "error");
      } finally {
        controller.abort();
        if (ctx.sessionManager.getSessionId() === session) ui.setEditorText(draft);
      }
    },
  });
}
