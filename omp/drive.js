import { resolveAllowedModels, resolveModelRoleValue } from "@oh-my-pi/pi-coding-agent/config/model-resolver";
import { lookup } from "@oh-my-pi/pi-coding-agent/config/registry";
import drive from "./rails/drive.js";
import { initializeExtensions } from "@oh-my-pi/pi-coding-agent/modes/runtime-init";
import { journalJudgmentUsage, resolveJudge, sharedJudgmentCache } from "@oh-my-pi/pi-coding-agent/judgment";
import { judge } from "./rails/judge.js";
import { runAgent } from "./rails/agent.js";

export default function register(pi) {
  const runtime = { initializeExtensions, resolveAllowedModels, resolveModelRoleValue };
  const worker = (api, ctx, request) => runAgent(api, ctx, request, runtime);
  drive(pi, () => lookup("tools.restrictedFolders")?.get(pi.pi.settings), worker, judge((session, ctx, purpose) =>
    resolveJudge({
      purpose, settings: session.settings, registry: ctx.modelRegistry, sessionModel: ctx.model,
      sessionId: session.sessionId, metadataResolver: provider => session.agent.metadataForProvider(provider),
      onUsage: journalJudgmentUsage(session.sessionManager), telemetry: session.agent.telemetry,
      costGate: session.costGate, cache: sharedJudgmentCache(),
    })));
}
