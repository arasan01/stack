import { createHash } from "node:crypto";
import { changedPaths, sourceDigest } from "./snapshot.js";
import { playbooks, selectPlaybook } from "./playbooks.js";
import { permissions, decide, prerequisite, remedy, repairCollection, applicableReports, assessFailures, assessFindings } from "./route.js";
import { readRender } from "./render.js";
import { assignment, projection, investigate, plan, freeReview, collector } from "./workflow.js";
import { collectChecks, validate, verificationPrompt } from "./execution.js";
import { requirements } from "./contract.js";

const fingerprint = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const retryLimit = 2;

function terminal(message) {
  return Object.assign(new Error(message), { terminal: true });
}

async function stable(env, expected) {
  const latest = await env.snapshot();
  env.signal.throwIfAborted();
  if (changedPaths(expected, latest).length) throw new Error("Workspace changed during evaluation. Recheck required");
}

export async function reviewChanges(work, env) {
  const tree = await env.snapshot();
  const files = changedPaths(work.before, tree);
  if (!files.length || (work.reviewed && !changedPaths(work.reviewed, tree).length)) return;
  const result = await freeReview(env, `Independently inspect the changed files for correctness, regressions and unmet requirements. Cite observations by path. Original request: ${work.brief}\nChanged paths: ${JSON.stringify(files)}`, files);
  await stable(env, tree);
  work.reviewed = tree;
  return result;
}

function remember(run, proof, images) {
  const key = fingerprint([proof, images?.map(image => fingerprint(image.data))]);
  if (run.seen.has(key)) throw terminal(`Unchanged evidence after retry: ${run.data.findings}`);
  run.seen.add(key);
}

function recordTools(run, ask) {
  return function (role, prompt, options) {
    let pending;
    const onMissingRead = async paths => {
      if (pending && (!paths.length || paths.length >= pending.size || paths.some(path => !pending.has(path)))) {
        throw terminal(`Unchanged ${role} read gap: ${JSON.stringify(paths)}`);
      }
      await stable(this, run.tree);
      pending = new Set(paths);
      this.progress(`${role} · recover missing read`);
      const target = paths.length ? `these remaining paths: ${JSON.stringify(paths)}` : "a relevant workspace file";
      return `Continue only your assigned ${role} task. Use read directly on ${target} within the original permissions. Search results alone do not count. Revise your draft using the observations and return the originally requested format.`;
    };
    const recordSource = async path => {
      if (run.tree.has(path) || role === "implement") return;
      const digest = await sourceDigest(this.cwd, path, this.folders());
      if (run.sourceDigests.has(path)) {
        if (run.sourceDigests.get(path) !== digest) throw terminal(`Source changed: ${path}`);
        return;
      }
      run.sourceDigests.set(path, digest);
      run.save();
    };
    return ask.call(this, role, prompt, { ...options, recordSource,
      onMissingRead: options?.collect && !options.missingFiles && role !== "execute" ? onMissingRead : undefined,
      recordTool(tool, succeeded, paths, readKind) {
        const actions = run.access.tools[role] ??= { succeeded: [], failed: [] };
        const used = succeeded ? actions.succeeded : actions.failed;
        if (!used.includes(tool)) used.push(tool);
        const action = { role, tool, succeeded, paths };
        if (readKind) action.readKind = readKind;
        run.access.actions.push(action);
        run.save();
      },
    });
  };
}

function issue(kind, reason) {
  return { kind, reason };
}

async function assess(run, step, env, task) {
  const inputs = projection(run, step);
  if (!run.assessment) {
    const sources = [];
    const prompt = `${assignment(run, step)}\n${task} Report specific observations and unresolved findings, not approval or routing instructions.`;
    const findings = await env.ask(step.role, prompt, { skill: step.skill, files: inputs.files, collect: collector(sources) });
    run.assessment = { findings, sources };
    run.save();
  }
  const { findings, sources } = run.assessment;
  env.progress(`judge ${step.role}`);
  const { outcomes, constraints } = run.goals;
  const decision = await assessFindings(run.brief, step, {
    purpose: "assessment", stage: step.role, goals: { outcomes, constraints }, policy: run.policy, inputs, findings, sources,
    beforeSources: step.role === "design-review" ? run.sources : undefined,
  }, env.evaluate);
  run.assessment = undefined;
  return { decision, findings };
}

function workspaceChanges(run) {
  return (run.data.files ?? []).map(path => ({ path, before: run.before.get(path) ?? null, after: run.tree.get(path) ?? null }));
}

function rememberProof(run) {
  const { phase, workspace, checks, paths, renderOrigins, sources, preservedSources, supplementalSources } = run.data.proof;
  remember(run, { phase, workspace, checks, paths, renderOrigins, sources, preservedSources, supplementalSources }, run.images);
}

function artifactEvidence(run) {
  const { phase, sources, checks, paths, baseline, preservedSources, supplementalSources } = run.data.proof;
  return { phase, sources, checks, paths, baseline, preservedSources, supplementalSources,
    preserved: run.preserved, outcomes: run.goals.outcomes, constraints: run.goals.constraints };
}

async function judgeGoals(run, env, lane, criteria, proof, images, reportStart) {
  const key = fingerprint([lane, criteria, reportStart, proof, images?.map(image => fingerprint(image.data))]);
  if (run.decisions.has(key)) return run.decisions.get(key);
  const result = await decide({ brief: run.brief, criteria, lane, reportStart }, proof, images, env.evaluate);
  run.decisions.set(key, result);
  run.save();
  return result;
}

function controls(run) {
  return { permissions: run.policy, ...structuredClone(run.access) };
}

async function workConstraints(run, env) {
  const { proof } = run.data;
  const { constraints } = run.goals;
  if (!constraints.length) return [];
  const previous = run.compliance;
  const settled = new Map(previous?.judgments.map(item => [item.criterion, item]));
  async function judge(criteria, previousControls) {
    if (!criteria.length) return;
    const result = await judgeGoals(run, env, "constraint", criteria, { ...proof, previousControls });
    if (result.unmet.some(item => item.choice === "violated")) throw terminal(`Work constraint violated: ${result.reason}`);
    for (const item of result.judgments) settled.set(item.criterion, item);
  }
  if (previous && activityChanged(previous.controls, proof.controls)) await judge([...settled.keys()], previous.controls);
  await judge(constraints.filter(criterion => !settled.has(criterion)));
  const judgments = constraints.map(criterion => settled.get(criterion));
  run.compliance = { controls: proof.controls, judgments: judgments.filter(item => item.choice === "met") };
  return judgments;
}

function activityChanged(a, b) {
  return a.actions.length !== b.actions.length || a.attempts.length !== b.attempts.length;
}

async function verify(run, step, env) {
  const { data, policy, goals } = run;
  const noChange = run.disposition === "report" && policy.editing === "conditional";
  const prior = data.proof;
  const workspace = workspaceChanges(run);
  const phase = run.disposition === "edit" ? "post-change" : "report";
  const inspect = run.retry !== "checks" && run.retry !== "judge";
  const judging = run.retry === "judge";
  if (!run.retry || run.retry === "checks" || run.retry === "both") {
    const collected = await collectChecks(run, step, env, prior?.checks, run.discarded);
    const fresh = collected.checks;
    const checks = prior?.checks.length ? [...prior.checks, ...fresh] : fresh;
    const paths = prior?.paths?.slice() ?? [];
    const renderOrigins = prior?.renderOrigins?.slice() ?? [];
    const images = run.images?.slice() ?? [];
    for (const [i, image] of (collected.images ?? []).entries()) {
      const path = collected.paths[i], origin = collected.renderOrigins[i];
      if (paths.some((name, j) => name === path && renderOrigins[j] === origin && images[j].data === image.data)) continue;
      paths.push(path);
      renderOrigins.push(origin);
      images.push(image);
    }
    data.proof = {
      phase, workspace, checks, paths: paths.length ? paths : undefined, renderOrigins: images.length ? renderOrigins : undefined,
      sources: prior?.sources ?? [], preservedSources: prior?.preservedSources ?? [], supplementalSources: prior?.supplementalSources ?? [],
      baseline: data.baseline ?? [], controls: controls(run), skippedPhase: noChange ? "post-change" : undefined,
    };
    run.images = images.length ? images : undefined;
    if (collected.missing) {
      rememberProof(run);
      return issue("evidence", collected.missing);
    }
    run.retry = inspect ? "sources" : "judge";
    run.save();
  }
  const { checks, paths, renderOrigins } = data.proof;
  const { images } = run;
  const pending = data.proof.unread;
  const sources = prior ? [...prior.sources, ...prior.preservedSources, ...prior.supplementalSources] : [];
  const compared = new Set(run.preserved.map(item => item.before.path));
  let unread;
  if (inspect) {
    const action = run.disposition === "edit"
      ? `Check the relevant sources with read for current implementation evidence, distinguishing actual behavior from test expectations.${compared.size ? ` Reinspect implementations for preservation: ${JSON.stringify([...compared])}.` : ""}`
      : "Use the brief alone if it supplies all facts. Otherwise inspect only permitted sources with read for the report. A proposal is not an implementation.";
    const scope = noChange ? "Report only; the prerequisite ruled out editing." : "Stay within the brief and approved method.";
    const context = pending ? { ...run, data: { ...data, files: pending } } : run;
    const instruction = await validate(context, step, env, `${action} ${scope} ${run.book.acceptance.collect}`);
    const prompt = `${verificationPrompt(context, step, instruction)}\nRails records the excerpts. Do not judge command execution, add requirements, or conclude whether to approve. Identify the inspected paths.`;
    await env.ask(step.role, prompt, {
      skill: step.skill, files: context.data.files, optionalRead: policy.editing === "report",
      collect: collector(sources), missingFiles(paths) { unread = paths; },
    });
  }
  const changed = data.files && new Set(data.files);
  const current = { phase, workspace, checks, paths, renderOrigins, sources: changed ? sources.filter(item => changed.has(item.path)) : sources };
  data.proof = {
    ...current, unread, baseline: data.baseline ?? [], skippedPhase: noChange ? "post-change" : undefined,
    preservedSources: sources.filter(item => compared.has(item.path) && !changed?.has(item.path)),
    supplementalSources: changed ? sources.filter(item => !changed.has(item.path) && !compared.has(item.path)) : [],
    controls: controls(run),
  };
  if (!judging) rememberProof(run);
  if (unread?.length) {
    run.retry = "sources";
    return issue("evidence", `Inspect unread files: ${JSON.stringify(unread)}`);
  }
  run.retry = "judge";
  run.save();
  env.progress("judge evidence");
  const judgments = [];
  async function judge(lane, criteria, proof, renders) {
    if (!criteria.length) return;
    const result = await judgeGoals(run, env, lane, criteria, proof, renders);
    judgments.push(...result.judgments);
  }
  if (!noChange && run.required.execution) await judge("execution", [run.required.execution], { phase, checks, baseline: data.baseline });
  if (run.required.render && (!noChange || run.independentRender)) await judge("render", [run.required.render], { phase, paths, renderOrigins }, images);
  if (run.disposition === "edit") {
    if (!current.sources.length && !checks.length && !images?.length) {
      run.retry = "sources";
      return issue("evidence", `${run.book.acceptance.criterion} (missing)`);
    }
    await judge("acceptance", [run.book.acceptance.criterion], artifactEvidence(run), images);
    await judge("outcome", goals.outcomes.filter(goal => !run.preserved.some(item => item.criterion === goal)), current, images);
    for (const { criterion, before } of run.preserved) {
      const preservedSources = data.proof.preservedSources.filter(item => item.path === before.path);
      const inspected = current.sources.some(item => item.path === before.path) || preservedSources.length;
      if (!inspected && run.tree.has(before.path) && !checks.length && !images?.length) {
        judgments.push({ lane: "preserve", criterion, choice: "missing" });
        continue;
      }
      await judge("preserve", [criterion], { ...current, preservedSources, before }, images);
    }
  }
  judgments.push(...await workConstraints(run, env));
  if (run.disposition === "edit") {
    data.proof.failures = await assessFailures(run.brief, run.verification, checks, judgments, env.evaluate, run.preserved);
    const invalid = new Set(data.proof.failures.filter(item => item.choice === "invalid").map(item => item.index));
    if (invalid.size) {
      const rejected = checks.filter((_, index) => invalid.has(index));
      run.discarded.push(...rejected);
      data.proof.checks = checks.filter((_, index) => !invalid.has(index));
      run.retry = data.proof.checks.length ? "judge" : "checks";
      return issue("evidence", `Invalid probes: ${JSON.stringify(rejected.map(({ command, output }) => ({ command, output })))}`);
    }
  }
  run.retry = undefined;
  const unmet = judgments.filter(item => item.choice !== "met");
  run.result = { judgments, unmet, reason: unmet.map(item => `${item.criterion} (${item.choice})`).join("; ") };
  if (!unmet.length) return;
  if (run.disposition === "report" && unmet.some(item => item.choice === "violated")) {
    throw terminal(`Report violates a fixed requirement: ${run.result.reason}`);
  }
  if (unmet.every(item => item.choice === "missing") && (run.disposition === "report" || !data.proof.failures.some(item => item.choice === "failed"))) {
    const needsChecks = item => item.lane === "execution" || item.lane === "render";
    if (policy.commands === "limited" && unmet.some(item => item.lane === "execution")) {
      throw terminal(`Required commands already recorded; no further execution permitted: ${run.result.reason}`);
    }
    if (unmet.some(needsChecks)) run.retry = unmet.every(needsChecks) ? "checks" : "both";
    else run.retry = await missingRecords(run, env, unmet);
    return issue("evidence", run.result.reason);
  }
}

function missingRecords(run, env, missing) {
  const { policy, disposition } = run;
  if (policy.editing === "conditional" && disposition === "report" && !run.independentRender) return "sources";
  if (policy.commands === "limited" && policy.images !== "render") return "sources";
  return repairCollection(run.brief, policy, run.verification, missing, env.evaluate);
}

async function assessRepairs(run, env, criteria) {
  if (!criteria.length) return;
  env.progress("judge repair");
  const result = await judgeGoals(run, env, "repair", criteria, artifactEvidence(run), run.images);
  const other = run.result.judgments.filter(item => item.lane !== "repair" || !criteria.includes(item.criterion));
  run.result = { ...run.result, judgments: [...other, ...result.judgments] };
  if (!result.unmet.length) return;
  if (result.unmet.some(item => item.choice === "violated")) return issue("defect", result.reason);
  run.retry = await missingRecords(run, env, result.unmet);
  return issue("evidence", result.reason);
}

async function refreshControls(run, env) {
  const { data, result } = run;
  if (activityChanged(data.proof.controls, run.access)) {
    data.proof = { ...data.proof, controls: controls(run) };
    run.save();
  }
  if (!run.compliance || !activityChanged(run.compliance.controls, run.access)) return;
  env.progress("judge updated work constraints");
  const updated = await workConstraints(run, env);
  const judgments = [...result.judgments.filter(item => item.lane !== "constraint"), ...updated];
  const unmet = judgments.filter(item => item.choice !== "met");
  run.result = { ...result, judgments, unmet };
  run.save();
}

async function review(run, step, env) {
  const { data, result, goals, recovery } = run;
  const key = fingerprint([assignment(run, step), data.proof.workspace]);
  if (run.review?.key !== key) {
    const verdict = await assess(run, step, env, "Independently inspect the actual changes against the fixed artifact goals. Cite concrete defects by path. Execution and reporting are assessed separately. Do not require additional tests, logs or obligations.");
    run.review = { key, findings: verdict.findings, pending: verdict.decision === "revise" };
    run.save();
  } else env.progress("reuse independent review");
  const failures = data.proof.failures.filter(item => item.choice === "failed").map(({ index }) => {
    const { command, output } = data.proof.checks[index];
    return `A recorded check failed: ${JSON.stringify({ command, output })}`;
  });
  const current = [...failures, run.review.pending && run.review.findings,
    ...result.unmet.map(item => `${item.criterion} (${item.choice})`)].filter(Boolean);
  const prior = recovery.findings.filter(item => !current.includes(item));
  const added = current.filter(item => !recovery.findings.includes(item));
  if (added.length) {
    recovery.findings.push(...added);
    run.save("review");
  }
  await refreshControls(run, env);
  const outstanding = await assessRepairs(run, env, prior);
  if (outstanding?.kind === "evidence" || (!current.length && !outstanding)) return outstanding;
  const finding = [...current, outstanding?.reason].filter(Boolean).join("; ");
  env.progress("judge remedy");
  const action = await remedy(run.brief, { ...data.proof, outcomes: goals.outcomes, constraints: goals.constraints, finding }, env.evaluate, run.images);
  run.review.pending = false;
  if (action === "refuted") {
    if (failures.length || result.unmet.length || outstanding?.kind === "defect") throw terminal(`Outstanding failure: ${finding}`);
    const refutation = await assessRepairs(run, env, current);
    if (refutation?.kind === "defect") throw terminal(`Contradictory refutation: ${finding}`);
    return refutation;
  }
  run.retry = action === "evidence" ? await missingRecords(run, env, [finding]) : undefined;
  return issue(action, finding);
}

async function answer(run, step, env) {
  const { data, goals, disposition } = run;
  if (!run.reporting) {
    run.reporting = await applicableReports(run.brief, goals.reports, data.proof, run.images, env.evaluate, run.verification.commands);
    run.save("answer");
  }
  const criteria = run.reporting.filter(item => item.choice === "applicable").map(item => item.requirement);
  const reportStart = disposition === "report" ? criteria.length : undefined;
  if (disposition === "report") {
    if (run.required.noChange) criteria.push(run.required.noChange);
    else criteria.push(...goals.outcomes);
    criteria.push(run.book.acceptance.criterion);
  }
  if (!criteria.length) criteria.push(run.required.fallback);
  const prompt = `${assignment(run, step)}
Return only the final answer in the user's language. Do not edit or execute.
Earlier notes describe work before verification. For actual execution use proof.baseline (pre-change), proof.checks (current) and proof.controls.attempts (history). These records establish what Rails ran, even if an earlier worker did not run it. Distinguish a nonzero exit from an expected observation in proof.failures. Use recorded evidence, not private notes, as proof.
Applicable reporting goals: ${JSON.stringify(criteria)}`;
  if (!run.draft) {
    run.draft = await env.ask(step.role, prompt, { skill: step.skill });
    run.save();
  }
  const reply = run.draft;
  await refreshControls(run, env);
  env.progress("judge reply");
  const result = await judgeGoals(run, env, "answer", criteria, {
    ...data.proof, beforeSources: run.sources, reviewedProposal: projection(run, step).proposal, answer: reply,
  }, run.images, reportStart);
  if (result.unmet.length) {
    const unsupported = result.unmet.filter(item => item.choice === "unsupported");
    if (!unsupported.length) return issue("reply", result.reason);
    run.retry = await missingRecords(run, env, unsupported);
    return issue("evidence", result.reason);
  }
  run.output = { answer: reply, details: {
    route: run.book.id, judgments: run.result?.judgments, replyJudgments: result.judgments,
    proof: data.proof, review: run.review?.findings, reporting: run.reporting,
  } };
}

const stages = {
  async investigate(run, step, env) {
    const result = await investigate(run, step, env, collector(run.sources));
    run.data.observations = result.observations;
    run.data.notes.hypothesis = result.hypothesis;
  },
  async plan(run, step, env) {
    const prepared = await plan(run, step, env, collector(run.sources));
    run.goals = prepared.goals;
    run.preserved = prepared.preserved;
    run.verification = prepared.verification;
    run.data.proposal = prepared.proposal;
  },
  async "design-review"(run, step, env) {
    const verdict = await assess(run, step, env, "Independently evaluate the proposal against the request and fixed goals. Do not require an implementation.");
    if (verdict.decision === "design") return issue("design", verdict.findings);
  },
  async baseline(run, step, env) {
    if (run.policy.baseline === "skip") {
      if (run.returningFrom === "diagnose") throw terminal("No authorized baseline retry");
      return;
    }
    if (run.data.files) throw terminal("Cannot repeat a pre-change check after editing");
    const previous = run.data.baseline;
    if (previous && run.returningFrom !== "diagnose") return;
    const { checks, missing } = await collectChecks(run, step, env, previous);
    if (missing) throw new Error(missing);
    if (previous && !checks.length) throw terminal(`Unchanged baseline evidence: ${run.data.findings}`);
    remember(run, checks);
    run.data.baseline = previous ? [...previous, ...checks] : checks;
  },
  async diagnose(run, step, env) {
    const verdict = await assess(run, step, env, "Read sources independently. Separate the cause from symptoms. If the baseline is insufficient, identify what observation is missing.");
    if (verdict.decision === "evidence") return issue("evidence", verdict.findings);
    run.data.notes.diagnosis = verdict.findings;
  },
  async implement(run, step, env) {
    run.authorized = true;
    if (!run.access.editWorkers.includes(step.role)) run.access.editWorkers.push(step.role);
    run.save();
    const prompt = `${assignment(run, step)}\nMake only the authorized edits. Do not execute checks. Report the result and any problems.`;
    run.data.notes.implementation = await env.ask(step.role, prompt, { skill: step.skill });
    const revised = await env.snapshot();
    if (!changedPaths(run.tree, revised).length) throw new Error("Implementation left the artifact unchanged");
    run.tree = revised;
    run.data.files = changedPaths(run.before, revised);
    if (!run.data.files.length) throw new Error("No changed artifact");
    run.data.proof = undefined;
    run.result = undefined;
    run.images = undefined;
    run.review = undefined;
    run.compliance = undefined;
    run.discarded = [];
    run.decisions.clear();
    run.seen.clear();
  },
  verify, review, answer,
};

function saveContract(run) {
  const { book, brief, mode, policy, goals, verification, data, sources, authorized } = run;
  const contract = structuredClone({
    id: book.id, fingerprint: fingerprint(book), initial: run.initial, brief, mode, policy, required: run.required,
    goals, preserved: run.preserved, verification, sources, authorized, access: run.access, inFlight: run.inFlight,
    sourceDigests: [...run.sourceDigests], recovery: run.recovery, disposition: run.disposition, independentRender: run.independentRender,
    proposal: data.proposal, observations: data.observations, notes: data.notes, baseline: data.baseline,
    checkpoint: {
      next: run.next, target: fingerprint(workspaceChanges(run)), returningFrom: run.returningFrom, findings: data.findings,
      planningState: run.planningState,
      retry: run.retry, proof: data.proof, compliance: run.compliance, result: run.result, review: run.review, assessment: run.assessment,
      reporting: run.reporting, draft: run.draft, discarded: run.discarded, seen: [...run.seen], decisions: [...run.decisions],
      renders: run.images?.map((image, i) => data.proof.renderOrigins[i] === "checkout" ? { image } : { digest: fingerprint(image.data) }),
    },
  });
  return { ...contract, binding: fingerprint(contract) };
}

async function restoreEvidence(run, env, state) {
  if (state.target !== fingerprint(workspaceChanges(run))) return;
  const { proof, renders, next, result, review, reporting, findings, returningFrom, assessment, draft } = state;
  const images = [];
  for (const [i, path] of (proof?.paths ?? []).entries()) {
    if (proof.renderOrigins[i] === "checkout") {
      images.push(renders[i].image);
      continue;
    }
    try {
      const image = await readRender(env.cwd, path, env.folders());
      if (fingerprint(image.data) !== renders[i].digest) return;
      images.push(image);
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
  }
  Object.assign(run, { result, review, reporting, returningFrom, assessment, draft, retry: state.retry, compliance: state.compliance,
    planningState: state.planningState, discarded: state.discarded, decisions: new Map(state.decisions),
    seen: new Set(state.seen), images: images.length ? images : undefined });
  Object.assign(run.data, { proof, findings });
  return next;
}

export async function execute(work, env) {
  const { brief, before } = work;
  const initial = fingerprint([...before]);
  const { binding, ...contract } = work.contract ?? {};
  env.progress("routing");
  if (work.contract && (binding !== fingerprint(contract) || contract.initial !== initial || contract.brief !== brief || contract.mode !== env.mode)) {
    throw terminal("Invalid Drive contract or starting state");
  }
  const book = work.contract ? playbooks[contract.id] : await selectPlaybook(brief, env.evaluate);
  if (work.contract && (!book || contract.fingerprint !== fingerprint(book))) throw terminal("Playbook changed");
  if (contract.access?.attempts.some(attempt => attempt.incomplete)) throw terminal("Incomplete required sequence; refusing to repeat recorded commands");
  if (contract.inFlight) throw terminal(contract.inFlight);
  const sourceDigests = new Map(contract.sourceDigests);
  for (const [path, digest] of sourceDigests) {
    if (await sourceDigest(env.cwd, path, env.folders()) !== digest) throw terminal(`Source changed: ${path}`);
  }
  const recovery = contract.recovery ?? { retries: {}, findings: [] };
  for (const [kind, count] of Object.entries(recovery.retries)) {
    if (count > retryLimit) throw terminal(`Cannot recover ${kind}: retry limit reached`);
  }
  const policy = contract.policy ?? await permissions(brief, env.evaluate);
  const positions = new Map(book.steps.map((step, index) => [step.role, index]));
  if (positions.has("implement") !== (policy.editing !== "report") || (policy.baseline === "baseline" && !positions.has("baseline"))) {
    throw terminal("Playbook conflicts with request permissions");
  }
  const required = requirements(policy);
  if (work.contract && fingerprint(required) !== fingerprint(contract.required)) throw terminal("Requirements changed");
  const tree = await env.snapshot();
  env.signal.throwIfAborted();
  const files = changedPaths(before, tree);
  if (files.length && !contract.authorized) throw terminal("Workspace changed before implementation");
  if (recovery.findings.length && !files.length) throw terminal("No changed artifact for outstanding findings");
  const run = {
    book, brief, before, initial, tree, policy, required, mode: env.mode, authorized: contract.authorized,
    disposition: contract.disposition ?? (policy.editing === "conditional" ? undefined : policy.editing),
    independentRender: contract.independentRender,
    goals: contract.goals, verification: contract.verification, preserved: contract.preserved, sources: contract.sources ?? [],
    data: { observations: contract.observations, proposal: contract.proposal, notes: contract.notes ?? {}, baseline: contract.baseline,
      files: files.length ? files : undefined },
    seen: new Set(), decisions: new Map(), recovery, sourceDigests, discarded: [],
    access: contract.access ?? { commandWorkers: [], editWorkers: [], tools: {}, actions: [], attempts: [] },
    save(next = this.next) {
      this.next = next;
      work.contract = saveContract(this);
      env.checkpoint();
    },
  };
  env = { ...env, ask: recordTools(run, env.ask) };
  let next = book.steps[0].role;
  if (work.contract) {
    next = await restoreEvidence(run, env, contract.checkpoint);
    if (!next) {
      if (contract.authorized && !files.length) throw terminal("No changed artifact to verify");
      next = "verify";
    }
    await stable(env, run.tree);
  }
  run.save(next);
  let index = positions.get(next);
  const conditionAfter = positions.get(policy.baseline === "baseline" ? "baseline" : "plan");
  while (index < book.steps.length) {
    if (policy.editing === "conditional" && index === conditionAfter + 1 && !run.disposition) {
      env.progress("judge prerequisite");
      run.disposition = await prerequisite(brief, { sources: run.sources, baseline: run.data.baseline }, env.evaluate);
      if (run.disposition === "report") index = positions.get("verify");
      run.save(book.steps[index].role);
      await stable(env, run.tree);
    }
    const step = book.steps[index];
    if (step.role === "review" && run.disposition === "report") { index++; continue; }
    env.progress(`${book.id} · ${step.role}`);
    if (step.role === "review" || step.role === "answer") await refreshControls(run, env);
    const problem = await stages[step.role](run, step, env);
    if (!problem) {
      run.returningFrom = undefined;
      if (step.role !== "diagnose") run.data.findings = undefined;
      index++;
      if (index < book.steps.length) run.save(step.role === "verify" && run.disposition === "report" ? "answer" : book.steps[index].role);
      await stable(env, run.tree);
      continue;
    }
    const { kind, reason } = problem;
    const target = step.on[kind];
    const count = (recovery.retries[kind] ?? 0) + 1;
    recovery.retries[kind] = count;
    run.data.findings = kind === "defect" ? recovery.findings.join("; ") : reason;
    if (target === "verify" && run.data.proof) run.retry ??= "both";
    run.returningFrom = step.role;
    run.draft = undefined;
    if (kind !== "reply") run.reporting = undefined;
    run.save(target);
    await stable(env, run.tree);
    if (!target || count > retryLimit) throw terminal(`Cannot recover ${kind}: ${reason}`);
    index = positions.get(target);
  }
  return run.output;
}
