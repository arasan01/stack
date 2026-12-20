import { isDeepStrictEqual } from "node:util";
import { phases } from "./contract.js";
import { withCheckout } from "./isolation.js";
import { judgmentError } from "./judge.js";
import { readEvidenceFile, readRender } from "./render.js";
import { independentRender, validateInstructions } from "./route.js";
import { changedPaths, checkWorkspace, snapshot } from "./snapshot.js";
import { assignment, collector, projection, renders } from "./workflow.js";

export async function validate(run, step, env, instruction, proposal) {
  const kind = proposal ? "command" : "instructions";
  env.progress(`judge ${step.role} ${kind}`);
  const { brief, goals, verification, policy } = run;
  const priorCommands = kind === "command" ? run.access.attempts.flatMap(({ phase, checks }) =>
    checks.map(({ command, succeeded }) => ({ phase, command, succeeded }))) : undefined;
  const context = { stage: step.role, kind, goals, verification, policy, inputs: projection(run, step), ...proposal, priorCommands };
  const { rejected, choices } = await validateInstructions(brief, env.evaluate, context, [instruction]);
  if (kind === "command" && choices[0] === "indeterminate") {
    return { readOnly: true, retry: "Not executed: command scope or effects unclear. Use read on permitted checkout sources to show what this command invokes. Then propose exactly the same command, without editing helpers or repeating earlier checks. Stop if no new relevant evidence is available." };
  }
  if (kind === "command" && choices[0] === "excess") {
    return { retry: "Not executed: this command goes beyond the verification needed. Use read or glob for inspection, or propose a focused check that directly tests the approved observation." };
  }
  if (rejected) throw judgmentError(`Verification ${kind} rejected: ${rejected}`);
  if (kind === "instructions") return instruction;
}

export function verificationPrompt(run, step, instruction) {
  return `${assignment(run, step)}\nApproved method (context, not additional actions): ${run.verification.method}\nVerification instruction: ${instruction}`;
}

async function checkTarget(run, env, cwd, initial = false) {
  const targets = initial ? undefined : path => run.tree.has(path) || run.before.has(path);
  const tree = await snapshot(cwd, env.folders(), targets);
  env.signal.throwIfAborted();
  const [changed] = changedPaths(run.tree, tree);
  if (changed) throw new Error(`Verification checkout changed the target: ${changed}`);
}

export async function collectChecks(run, step, env, previousChecks = [], discarded = []) {
  const checks = [];
  const phase = step.role === "baseline" ? "pre-change" : run.disposition === "edit" ? "post-change" : "report";
  const skipped = phase === "report" && run.policy.editing === "conditional";
  const render = step.role === "verify" && run.policy.images === "render";
  if (render && skipped && run.independentRender === undefined) {
    run.independentRender = await independentRender(run.brief, run.policy, env.evaluate);
    run.save();
  }
  const visual = render && (!skipped || run.independentRender);
  const required = run.verification.commands.filter(item => item.phase === phase).map(item => item.command);
  let completed = 0;
  for (const { command } of previousChecks) if (command === required[completed]) completed++;
  const incomplete = `Incomplete required ${phase} sequence; refusing to repeat recorded commands`;
  if (completed && completed < required.length) throw new Error(incomplete);
  const commands = completed ? [] : required;
  const limited = run.policy.commands === "limited";
  const execute = phases(run.policy).includes(phase) && (!limited || commands.length > 0);
  if (!execute && !visual) return { checks };
  const action = [
    execute && `Collect ${phase} observations directly in this disposable checkout. Do not change existing project inputs, access the original workspace, apply or land changes. Use only workspace-relative temporary paths. Outputs and updates to ignored build caches here are fine. No extra project copy is needed.`,
    execute && step.role === "verify" && run.book.acceptance.collect,
    execute && !limited && `Choose relevant foreground tests, builds or probes within the approved method and user limits. You may create temporary scripts and outputs here.${run.required.execution && !previousChecks.length ? " Actual execution is required." : " Skip execution if unnecessary."}`,
    commands.length && `Run ${limited ? "only " : ""}these required commands exactly in order, once each, without prefixes or suffixes: ${JSON.stringify(commands)}.`,
    execute && previousChecks.length && `Collect only missing observations. Do not repeat already recorded checks: ${JSON.stringify(previousChecks.map(item => item.command))}.`,
    execute && "Use read, grep or glob for file inspection. Avoid unrelated setup and environment checks.",
    !execute && "Read only. No commands.",
    execute && "Run each check in a separate foreground bash call and wait for its result. Preserve its exit status. Rails records failures and output directly; do not append echo or exit commands. Report observations only, not acceptance.",
    visual && (skipped ? "Locate only existing renders requested independently of the skipped change." : "Locate the actual renders required by the approved method."),
  ].filter(Boolean).join(" ");
  const instruction = await validate(run, step, env, action);
  const format = visual ? 'Return only JSON {"renders":["relative/path.png"]}.' : "Report any execution problems.";
  const prompt = `${verificationPrompt(run, step, instruction)}\nOutput: ${format}`;
  async function capture(cwd, reply) {
    if (!visual) return { checks };
    const paths = await renders(env, reply);
    const images = [], renderOrigins = [];
    const root = execute && await checkWorkspace(env.cwd, env.folders());
    for (const path of paths) {
      const image = await readRender(cwd, path, env.folders());
      images.push(image);
      let inherited = true;
      if (execute) {
        try { inherited = (await readEvidenceFile(root, path)).toString("base64") === image.data; }
        catch (error) {
          if (error.code !== "ENOENT") throw error;
          inherited = false;
        }
      }
      renderOrigins.push(inherited ? "workspace" : "checkout");
    }
    return { checks, paths, images, renderOrigins };
  }
  if (!execute) return capture(env.cwd, await env.ask("verify", prompt, { skill: step.skill }));
  const collected = await withCheckout(env, async cwd => {
    await checkTarget(run, env, cwd, true);
    if (!run.access.commandWorkers.includes(step.role)) run.access.commandWorkers.push(step.role);
    run.save();
    const attempt = { phase, checks };
    let next = 0;
    const sources = [];
    const refused = [];
    let helpers, pending, authorized;
    function checkpoint(reason) {
      run.inFlight = reason;
      run.save();
    }
    const reply = await env.ask("execute", prompt, {
      cwd, skill: step.skill, commands, limited, optional: run.policy.commands === "optional", visual,
      collect: collector(sources),
      commandLimit() { checkpoint("Command correction limit reached"); },
      resumeCommand() {
        if (!pending || pending.prompted || sources.length === pending.seen) return;
        pending.prompted = true;
        env.progress(`recover ${step.role} command: request held check`);
        return `Rails recorded new checkout reads. The held command has not run. Propose it now in a foreground bash call for a fresh judgment: ${JSON.stringify(pending.command)}. Do not change helpers, repeat earlier checks or substitute another command. Continue only the original assignment within its existing limits and return the requested format.`;
      },
      async checkCommand(command, paths = []) {
        if (authorized) throw new Error(run.inFlight);
        if (pending && (pending.command !== command || sources.length === pending.seen)) {
          throw new Error(`Indeterminate verification judgment: expected new checkout evidence for ${pending.command}`);
        }
        if ((limited || run.verification.commands.some(item => item.command === command)) && command !== commands[next]) {
          const correction = commands[next] === undefined ? "No further required commands remain. Do not repeat completed commands."
            : `Use this next required command exactly, without additions: ${commands[next]}`;
          return { retry: `Not executed: outside the requested ${phase} sequence. ${correction}` };
        }
        if (checks.length || paths.length || pending) await checkTarget(run, env, cwd);
        helpers = paths.length ? [] : undefined;
        for (const path of paths) helpers.push({ path, text: (await readEvidenceFile(cwd, path)).toString("utf8") });
        if (pending && !isDeepStrictEqual(pending.helpers, helpers)) {
          throw new Error(`Indeterminate verification judgment: helpers changed for ${command}`);
        }
        const duplicate = item => item.command === command && (item.succeeded || isDeepStrictEqual(item.helpers, helpers));
        if (command !== commands[next] && (checks.some(duplicate) || previousChecks.some(duplicate) || discarded.some(duplicate))) {
          return { retry: "Not executed: already recorded for this artifact. Collect only the missing observation." };
        }
        const seen = sources.length;
        if (refused.some(item => item.command === command && item.seen === seen && isDeepStrictEqual(item.helpers, helpers))) {
          throw new Error(`Unchanged evidence for rejected command: ${command}`);
        }
        if (pending) env.progress(`rejudge ${step.role} command with new checkout reads`);
        const refusal = await validate(run, step, env, command, { helpers, sources: sources.slice() });
        pending = refusal?.readOnly ? { command, seen, helpers } : undefined;
        if (refusal && !pending) refused.push({ command, seen, helpers });
        if (pending) {
          checkpoint(`Indeterminate verification judgment: ${command}`);
          env.progress(`recover ${step.role} command: read checkout sources`);
        } else if (!refusal) {
          authorized = command;
          checkpoint(`Unverified ${phase} checkout; refusing to repeat recorded commands`);
        }
        return refusal;
      },
      result(item) {
        if (!authorized || item.command !== authorized) throw new Error("Command result does not match the approved check");
        authorized = undefined;
        refused.length = 0;
        if (item.command === commands[next]) next++;
        if (!checks.length) run.access.attempts.push(attempt);
        checks.push(helpers ? { ...item, helpers } : item);
        attempt.incomplete = next > 0 && next < commands.length;
        run.save();
      },
    });
    if (authorized) throw new Error(run.inFlight);
    await checkTarget(run, env, cwd);
    if (pending) throw new Error(`Indeterminate verification judgment: ${pending.command}`);
    if (attempt.incomplete) throw new Error(incomplete);
    if ((run.required.execution && !previousChecks.length && !checks.length) || next !== commands.length) {
      return { checks, missing: `No foreground execution record covering the required ${phase} checks: ${JSON.stringify(commands.slice(next))}` };
    }
    return capture(cwd, reply);
  });
  run.inFlight = undefined;
  return collected;
}
