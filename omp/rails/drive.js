import { realpathSync } from "node:fs";
import { snapshot } from "./snapshot.js";
import { execute, reviewChanges } from "./engine.js";

const entry = "arasan01.stack.drive";
const modes = ["unbound", "free", "guided", "restricted"];
const managed = mode => mode === "guided" || mode === "restricted";

export default function drive(pi, folders, run, evaluate) {
  let mode, pending, active;
  const running = new Set();

  function save() {
    pi.appendEntry(entry, { mode, pending: pending && {
      brief: pending.brief, cwd: pending.cwd, before: pending.before && [...pending.before], contract: pending.contract,
      phase: pending.phase, terminal: pending.terminal, error: pending.error,
    } });
  }

  function cancel() {
    active?.abort();
    active = undefined;
  }

  function restore(_, ctx) {
    if (ctx.agent.kind !== "main") return;
    cancel();
    const record = ctx.sessionManager.getBranch().findLast(item => item.type === "custom" && item.customType === entry)?.data;
    mode = record?.mode;
    const saved = record?.pending;
    const held = saved?.contract?.inFlight;
    pending = saved && { ...saved, before: saved.before && new Map(saved.before), terminal: saved.terminal || Boolean(held),
      phase: saved.terminal ? saved.phase : held ? `BLOCKED: ${held}` : "interrupted: recheck required" };
  }
  for (const event of ["session_start", "session_switch", "session_branch", "session_tree"]) pi.on(event, restore);
  pi.on("session_shutdown", async () => {
    cancel();
    await Promise.all(running);
  });
  pi.on("session_clear", (_, ctx) => {
    if (ctx.agent.kind !== "main" || !mode) return;
    cancel();
    pending = undefined;
    save();
  });

  pi.registerCommand("drive", {
    description: "Drive: status, stop, resume, unbound, free, guided or restricted",
    async handler(args, ctx) {
      const next = args.trim();
      if (ctx.agent.kind !== "main") return ctx.ui.notify("Use /drive in the main session", "warning");
      if (!next) {
        const contract = pending?.contract;
        const details = [contract?.id, ...Object.entries(contract?.goals ?? {}).flatMap(([lane, goals]) =>
          goals.map(goal => `${lane}: ${typeof goal === "string" ? goal : JSON.stringify(goal)}`)),
          contract?.verification?.method, ...(contract?.verification?.commands ?? []).map(item => `Required ${item.phase}: ${item.command}`),
          pending?.terminal ? "No approval. Submit a new request." :
            contract?.checkpoint && `Resume from ${contract.checkpoint.next} if evidence is unchanged.`].filter(Boolean);
        return ctx.ui.notify([`Drive: ${mode ?? "off"} · ${pending?.phase ?? "idle"} · /drive ${modes.join(" | ")}`, ...details].join("\n"), "info");
      }
      if (next === "stop") {
        if (active) active.abort(new Error("Stopped by user"));
        else ctx.ui.notify("Drive: idle", "info");
        return;
      }
      if (active || !ctx.isIdle()) return ctx.ui.notify("Stop current work before switching Drive", "warning");
      if (next === "resume") {
        if (!managed(mode) || !pending) return ctx.ui.notify("No managed request to resume", "warning");
        if (pending.terminal) return ctx.ui.notify(`Drive ${pending.phase}. No approval. Submit a new request.`, "error");
        return start(ctx, { ...pending }, true);
      }
      if (!modes.includes(next)) return ctx.ui.notify(`Choose /drive ${modes.join(" | ")}`, "warning");
      if (next !== "unbound") {
        try { await snapshot(ctx.cwd, folders()); }
        catch (error) { return ctx.ui.notify(`Drive needs a readable Git workspace: ${error.message}`, "error"); }
      }
      if (pending && mode !== next) {
        ctx.ui.notify("Leaving Drive without approval. Changes remain unverified.", "warning");
        pending = undefined;
      }
      mode = next;
      save();
      ctx.ui.notify(`Drive: ${mode}`, "info");
    },
  });

  function environment(ctx, controller, work) {
    const { signal } = controller;
    return {
      mode, signal, cwd: ctx.cwd, folders,
      snapshot: () => snapshot(ctx.cwd, folders()),
      evaluate: request => evaluate(pi, ctx, request, signal),
      progress(phase) {
        signal.throwIfAborted();
        work.phase = phase;
        ctx.ui.notify(`Drive: ${phase}`, "info");
      },
      checkpoint() {
        signal.throwIfAborted();
        save();
      },
      async ask(role, prompt, options = {}) {
        this.progress(role);
        const reply = await run(pi, ctx, { ...options, role, prompt, mode, signal,
          empty: work.before.size === 0, restrictedFolders: folders() });
        signal.throwIfAborted();
        return reply;
      },
    };
  }

  function start(ctx, work, resume = false) {
    let cwd;
    try { cwd = realpathSync(ctx.cwd); }
    catch (error) { return ctx.ui.notify(`Drive cannot open the workspace: ${error.message}`, "error"); }
    if (resume && work.cwd !== cwd) {
      return ctx.ui.notify(work.cwd ? `Resume Drive in the original workspace: ${work.cwd}`
        : "Saved request has no workspace. Submit a new request.", "error");
    }
    work.cwd = cwd;
    const controller = new AbortController();
    active = controller;
    pending = work;
    work.phase = "starting";
    save();
    const env = environment(Object.create(ctx, { cwd: { value: cwd } }), controller, work);
    ctx.setTimeout(async () => {
      if (active !== controller) return;
      const { promise, resolve } = Promise.withResolvers();
      running.add(promise);
      try {
        controller.signal.throwIfAborted();
        work.before ??= await env.snapshot();
        env.checkpoint();
        const result = await execute(work, env);
        controller.signal.throwIfAborted();
        await pi.sendMessage({ customType: entry, display: true, content: result.answer, details: result.details }, { triggerTurn: false });
        if (active !== controller) return;
        pending = undefined;
        save();
        ctx.ui.notify("Drive: complete", "info");
      } catch (error) {
        if (active !== controller) {
          if (error !== controller.signal.reason && error.name !== "AbortError") {
            ctx.ui.notify(`Drive error while stopping work in ${cwd}: ${error.message}`, "error");
          }
          return;
        }
        const held = work.contract?.inFlight;
        work.terminal = error.terminal === true || Boolean(held);
        work.phase = `BLOCKED: ${error.message}${held && held !== error.message ? ` (${held})` : ""}`;
        save();
        const advice = work.terminal ? "Submit a new request." : "/drive resume to retry.";
        ctx.ui.notify(`Drive ${work.phase}. No approval. ${advice}`, "error");
      } finally {
        if (active === controller) active = undefined;
        running.delete(promise);
        resolve();
      }
    }, 0);
  }

  pi.on("input", async (event, ctx) => {
    if (!managed(mode) || ctx.agent.kind !== "main") return;
    const brief = event.text.trim();
    if (brief.startsWith("/")) return;
    if (active || !ctx.isIdle()) {
      ctx.ui.notify("Drive is busy. Use /drive stop before submitting another request.", "warning");
    } else if (!brief || event.images?.length) {
      ctx.ui.notify("Drive needs text. Refer to workspace images by relative path.", "error");
    } else {
      if (pending) ctx.ui.notify("Starting a new request. Previous changes remain unapproved.", "warning");
      start(ctx, { brief });
      await pi.sendMessage({ customType: entry, display: true, content: brief }, { triggerTurn: false });
    }
    return { handled: true };
  });

  pi.on("before_agent_start", (_, ctx) => {
    if (!mode || ctx.agent.kind !== "main") return;
    const content = managed(mode) ? "Drive only accepts ordinary interactive or RPC requests. Do not perform this unhandled request; report it as blocked."
      : mode === "free" ? "Drive free: choose your approach. OMP reviews edits automatically at stop. Findings are advisory."
        : "Drive unbound: no Stack process requirements. Keep skills available on demand.";
    return { message: { customType: entry, content, display: false } };
  });
  pi.on("tool_call", (_, ctx) => {
    if (managed(mode) && ctx.agent.kind === "main") return { block: true, reason: "Only Rails workers can use tools in this mode" };
  });

  pi.on("message_end", async ({ message }, ctx) => {
    if (mode !== "free" || ctx.agent.kind !== "main" || message.role !== "user" || message.attribution === "agent" || message.synthetic) return;
    const blocks = typeof message.content === "string" ? [{ type: "text", text: message.content }] : message.content;
    const brief = blocks.map(block => block.text).join("\n").trim();
    try {
      if (!brief || blocks.some(block => block.type !== "text")) throw new Error("Drive requires a self-contained text request");
      const before = pending?.before ?? await snapshot(ctx.cwd, folders());
      pending = { brief: pending?.brief ? `${pending.brief}\nUser update: ${brief}` : brief, before, phase: "working" };
      save();
    } catch (error) { pending = { ...pending, error: error.message }; }
  });

  pi.on("session_stop", async (_, ctx) => {
    if (mode !== "free" || ctx.agent.kind !== "main" || !pending) return;
    const work = pending;
    const controller = new AbortController();
    active = controller;
    try {
      if (work.error) throw new Error(work.error);
      const result = await reviewChanges(work, environment(ctx, controller, work));
      if (work !== pending || active !== controller) return;
      if (result) {
        const report = `Drive free · ${result.decision}: ${result.reason}`;
        ctx.ui.notify(report, result.decision === "pass" ? "info" : "warning");
        if (result.decision === "revise") return { continue: true, additionalContext: `${report}\nAddress the findings or explain why not.` };
      }
      pending = undefined;
      save();
    } catch (error) {
      if (work !== pending || active !== controller) return;
      work.phase = `BLOCKED: ${error.message}`;
      save();
      ctx.ui.notify(`Drive ${work.phase}. No approval.`, "error");
      ctx.abort();
    } finally { if (active === controller) active = undefined; }
  });
}
