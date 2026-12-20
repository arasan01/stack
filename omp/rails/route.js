import { commandCondition, phases } from "./contract.js";
import { judgmentError } from "./judge.js";

const edit = {
  edit: "The user requests a lasting change to the original workspace now, without a prerequisite.",
  conditional: "Make a lasting change to the original workspace only if an explicit prerequisite holds.",
  report: "No project change requested now. Includes measurements, reproductions, proposals and pending approval, even when verification requires temporary files.",
  indeterminate: "Permission is unclear or contradictory.",
};
const execution = {
  optional: "Default when local checks could help, including ordinary edits. The collector may choose checks or use sources alone.",
  run: "The user requires execution or the result needs a run, such as reproduction or comparison. Honor any specified commands.",
  limited: "The user requires exact commands and explicitly permits only those commands.",
  inspect: "A source-only or supplied-data task where execution is outside scope or would serve no purpose.",
  forbidden: "The user expressly prohibits execution. A narrower limit on particular tools or checks still allows other in-scope checks.",
  indeterminate: "Execution requirements conflict or are unclear.",
};
const render = {
  render: "Actual render or screenshot evidence is needed and authorized.",
  none: "No image inspection required.",
  indeterminate: "Image requirements are unclear.",
};
const before = {
  baseline: "A pre-change run is required and permitted for reproduction, characterization or comparison. Do not repeat a user-supplied baseline.",
  skip: "Use existing observations, no pre-change execution needed or allowed.",
  indeterminate: "Pre-change requirements are unclear.",
};

export async function permissions(brief, evaluate) {
  const criteria = [
    "Does the user request a lasting change to the original workspace? Ignore scratch work in a disposable checkout when deciding edit permission.",
    "What execution is permitted and required? Ordinary local verification in a disposable checkout needs no explicit request or workspace edit permission. Prefer optional when checks could help but are not required. Honor explicit limits.",
    "Does verification require actual image evidence?"];
  const choices = [edit, execution, render];
  const answers = await evaluate({ brief, criteria, choices, evidence: { purpose: "routing" } });
  if (!Array.isArray(answers) || answers.length !== choices.length) throw judgmentError("Incomplete permissions judgment");
  const labels = choices.map((allowed, i) => {
    const choice = answers[i]?.choice;
    if (typeof choice !== "string" || !Object.hasOwn(allowed, choice)) throw judgmentError(`Invalid permission: ${criteria[i]}`);
    if (choice === "indeterminate") throw judgmentError(`Unresolved permission: ${criteria[i]}`);
    return choice;
  });
  const [editing, commands, images] = labels;
  const baseline = editing !== "report" && (commands === "run" || commands === "limited")
    ? await choose(brief, { purpose: "routing", editing, commands }, evaluate, "Does verification require a run before editing?", before)
    : "skip";
  return { editing, commands, images, baseline };
}

async function choose(brief, evidence, evaluate, question, alternatives) {
  const answers = await evaluate({ brief, evidence, criteria: [question], choices: [alternatives] });
  const choice = answers?.[0]?.choice;
  if (!Array.isArray(answers) || answers.length !== 1 || typeof choice !== "string" || !Object.hasOwn(alternatives, choice)) throw judgmentError(`Invalid judgment: ${question}`);
  if (choice === "indeterminate") throw judgmentError(`Unresolved: ${question}`);
  return choice;
}

const assessmentChoices = {
  "design-review": {
    pass: "The reviewed proposal satisfies the fixed goals without expanding scope.",
    design: "A concrete problem with this proposal needs correction before proceeding.",
    indeterminate: "The assessment or feasibility is unclear.",
  },
  diagnose: {
    pass: "The observations support a diagnosis and a discriminating check within scope.",
    evidence: "A specific missing pre-change observation prevents diagnosis.",
    indeterminate: "The cause is unclear or the requested observation is not obtainable.",
  },
  review: {
    pass: "The independent inspection found no concrete artifact defect against the fixed goals.",
    revise: "An unresolved finding against a fixed goal needs triage.",
    indeterminate: "The review is absent, inconclusive or unreliable.",
  },
};

export function assessFindings(brief, step, evidence, evaluate) {
  return choose(brief, evidence, evaluate, `Assess the independent ${step.role} findings against this stage's condition within the original scope: ${step.pass}`, assessmentChoices[step.role]);
}

export function prerequisite(brief, evidence, evaluate) {
  return choose(brief, { ...evidence, purpose: "prerequisite" }, evaluate, "What do observations establish about the prerequisite?", {
    edit: "Every prerequisite including explicit authorization is positively established.",
    report: "The condition is demonstrably false; no edit is needed.",
    indeterminate: "Evidence is inconclusive, conflicting, or approval is pending.",
  });
}

export async function independentRender(brief, policy, evaluate) {
  const decision = await choose(brief, { purpose: "routing", policy }, evaluate,
    "The edit prerequisite is false. Does the user still need existing images inspected for an independent report?", {
      render: "The requested report needs image evidence even without editing.",
      none: "Images are needed only if the change is made.",
      indeterminate: "The scope of image inspection without editing is unclear.",
    });
  return decision === "render";
}

export function repairCollection(brief, policy, verification, missing, evaluate) {
  if (!phases(policy).length && policy.images !== "render") return "sources";
  return choose(brief, { purpose: "collection", policy, verification, missing }, evaluate, "Which authorized records are missing?", {
    sources: "Additional source excerpts only.",
    checks: "New in-scope command results or render evidence only.",
    both: "Both source excerpts and in-scope command results or render evidence.",
    indeterminate: "The required records cannot be identified or obtained within existing permission.",
  });
}

export async function assessFailures(brief, verification, checks, judgments, evaluate, preserved) {
  const failures = [];
  if (checks.every(check => check.succeeded)) return failures;
  const goals = judgments.filter(item => item.choice === "met" && (item.lane === "outcome" || item.lane === "preserve"));
  const choices = {
    failed: "A genuine test, assertion, build or project failure, or an unexpected result from a correctly invoked check.",
    invalid: "An erroneous discretionary invocation or discovery step that could not obtain the observation and demonstrates no project failure.",
    ...Object.fromEntries(goals.map(({ criterion }, i) => [`goal_${i}`, `The probe directly demonstrates this required negative behavior: ${criterion}`])),
    indeterminate: "The cause of the nonzero exit is unclear.",
  };
  for (const [index, check] of checks.entries()) {
    if (check.succeeded) continue;
    const required = verification.commands.some(item => item.phase === "post-change" && item.command === check.command);
    if (required) {
      failures.push({ index, choice: "failed" });
      continue;
    }
    const label = await choose(brief, { purpose: "observation", check, method: verification.method, preserved }, evaluate,
      "What does this discretionary check's nonzero exit establish?", choices);
    if (label === "failed" || label === "invalid") failures.push({ index, choice: label });
    else {
      const { criterion } = goals[Number(label.slice("goal_".length))];
      failures.push({ index, choice: "expected", criterion, evidence: `evidence.checks[${index}]` });
    }
  }
  return failures;
}

export function remedy(brief, evidence, evaluate, images) {
  return choose(brief, { ...evidence, purpose: "remedy" }, req => evaluate({ ...req, images }), "Which action is warranted by the fixed goals and findings?", {
    defect: "Repair a demonstrated artifact defect against an existing goal. Verification follows repair.",
    evidence: "Repeat verification for a recoverable evidence gap or wrong check; no defect demonstrated.",
    refuted: "Recorded evidence directly disproves the objection. No goal or observation is missing.",
    indeterminate: "Unclear, conflicting, impossible within scope, or unrelated to the original goals.",
  });
}

const suitability = {
  valid: "Supports the verification purpose within permissions, including local discovery needed to choose or prepare a check.",
  excess: "Unrelated or unnecessary work. A different verification action may still be appropriate.",
  conflict: "Contradicts the brief, requires unavailable evidence or exceeds permission.",
  indeterminate: "Insufficient information to decide.",
};
const outcome = {
  valid: "A requested new or changed result, or a deliverable or question for a report-only task.",
  preserve: "A property the user wants preserved during editing, consistent with the original implementation.",
  contradicted: "An assumed existing behavior contradicts the original implementation or is inferred only from a test expectation.",
  observation: "A fact about the starting state or a hypothesis, not something required to remain true.",
  misplaced: "A procedure, expected test observation, work constraint or reporting detail, not the requested result.",
  excess: "Outside the request.",
  indeterminate: "Cannot identify the requested end state.",
};
const constraint = {
  valid: "One restriction on actions or scope, including all qualifications. A command sequence with its timing and repetition limits is one rule.",
  compound: "Several independently applicable restrictions are bundled together. Split them, retaining shared qualifications in context.",
  misplaced: "The passage states a deliverable, observation, reporting obligation or procedure rather than a restriction. Preserving API behavior is an outcome, not a work restriction.",
  conflict: "The quote omits a qualification or changes the meaning of the request in context.",
  indeterminate: "Cannot establish this restriction from the user request.",
};
const reportScope = {
  valid: "The brief requests this content with exactly this trigger or no trigger. Check the explicit phase and complete command, including arguments. A conditional report does not authorize execution.",
  conflict: "The trigger is altered, hidden or misclassified. Use null for an unconditional report, a command event for execution conditions, and a semantic condition only for other explicit triggers.",
  excess: "The user did not request this reporting obligation. Remove it rather than adding a condition.",
  indeterminate: "Cannot establish the reporting scope.",
};
const coverage = {
  valid: "All requested outcomes, constraints and reporting obligations are in their proper lanes with exactly the requested conditions.",
  incomplete: "A requirement is missing, misplaced or hidden by an unjustified trigger.",
  indeterminate: "The requested outcomes are ambiguous.",
};
const requiredCommand = {
  valid: "The brief explicitly mandates this complete command in this phase, with every argument and no additions.",
  conflict: "Not mandatory in this phase, or only a fragment, altered invocation, example or optional command. Copy the whole required invocation or omit it.",
  indeterminate: "The exact command or required phase cannot be established from the brief.",
};
const sequence = {
  valid: "The list matches exactly the mandated invocations per phase, in the required order and quantity. Any explicit order or frequency limits are also preserved in constraints.",
  conflict: "A required invocation, phase, order or repetition differs, an extra invocation was added, or a limit on the sequence was dropped from constraints.",
  indeterminate: "The brief does not settle which commands are mandatory or how often they may run.",
};
const verificationMethod = {
  valid: "Identifies the observation needed and respects the user's required checks and limits. The collector can choose how to obtain it.",
  conflict: "Omits or substitutes a user-required check, preselects an unrequested command, or exceeds permission.",
  indeterminate: "Cannot tell how results will be verified.",
};

const premise = {
  valid: "The approach respects the requested scope. Its premises about existing behavior agree with the original implementation.",
  conflict: "The approach adds an unrequested change, contradicts the original implementation, or treats a test expectation as existing behavior.",
  indeterminate: "The approach cannot be assessed from this evidence.",
};

const preservation = {
  required: "The user requires preserving some existing behavior, interface or property in the edited artifact.",
  none: "No preservation requirement beyond the requested new or changed behavior. A restriction on which files to edit is not a behavior to preserve.",
  indeterminate: "It is unclear what must remain unchanged.",
};

export async function validatePlan(brief, evaluate, context) {
  const { goals, verification } = context;
  const restrictions = ["Are all explicit user prohibitions and work limits represented individually in goals.constraints, including exceptions, tool restrictions, scope, order and frequency? Check the brief even if the list is empty. Preserved behavior belongs in outcomes.", {
    valid: "Every independent action or scope limit is quoted with the correct qualifications, or the user imposed none.",
    incomplete: "A restriction is missing, combined, misplaced or missing a qualification. Compare the original request with the individual quotes.",
    indeterminate: "The scope of a restriction cannot be determined.",
  }];
  const questions = [
    ...goals.outcomes.map(item => [`Requested end result: ${item}`, outcome]),
    ...goals.constraints.map(item => [`Does this quote express one independent restriction with its qualifications in context? ${item}`, constraint]),
    ...goals.reports.map(({ requirement, when }) => {
      const trigger = when ? `only when ${JSON.stringify(when)}` : "unconditional";
      const inactive = when?.event && !phases(context.policy).includes(when.phase)
        ? " Execution is unavailable in this phase. Require the explicit reporting condition in the brief, not an inferred reason to omit or require an answer." : "";
      return [`Is this reporting requirement correctly scoped, including its exact trigger? ${requirement} — ${trigger}${inactive}`, reportScope];
    }),
    ...verification.commands.map(({ phase, command }) => [`Did the user explicitly require this exact command in ${phase}, including all arguments? ${command}`, requiredCommand]),
    restrictions,
    ["Does verification.commands match the exact phase, order and number of invocations in the brief, with every explicit order and frequency restriction also in goals.constraints? An empty list is correct if no literal commands are mandatory.", sequence],
    ["Does the plan cover the entire request without weakening any unconditional obligation or changing a reporting trigger?", coverage],
    ["Are the proposal and every premise about existing behavior consistent with the original implementation, without importing test expectations as additional requirements?", premise],
    ["Does the verification method target the right observations within permissions, with every user-required literal command listed unchanged for its phase and no others?", verificationMethod],
  ];
  if (context.policy.editing !== "report") questions.push(["Does the original request require preserving existing behavior or API during the edits?", preservation]);
  const { rejected, choices } = await validate(brief, evaluate, context, questions);
  if (rejected) return { rejected, constraintGap: choices[questions.indexOf(restrictions)] === "incomplete" };
  const unchanged = goals.outcomes.filter((_, index) => choices[index] === "preserve");
  if ((choices.at(-1) === "required") !== Boolean(unchanged.length)) {
    return { rejected: "Identify every requested preservation outcome separately from changes. Do not invent preservation requirements." };
  }
  const preserved = [];
  if (unchanged.length) {
    const { beforeSources } = context;
    if (!beforeSources.length) return { rejected: "Inspect the original implementation with read to support preservation." };
    const links = Object.fromEntries(beforeSources.map((source, index) => [`source_${index}`, `beforeSources[${index}]: ${source.path}`]));
    links.conflict = "The implementation contradicts the assumed behavior.";
    links.missing = "No inspected implementation establishes this premise; test expectations are insufficient.";
    links.indeterminate = "The supporting record is unclear.";
    for (const criterion of unchanged) {
      const label = await choose(brief, { purpose: "validation", stage: "preservation", beforeSources }, evaluate,
        `Which original implementation establishes the behavior to preserve: ${criterion}?`, links);
      if (label === "missing" || label === "conflict") return { rejected: `${criterion} (${label}): ${links[label]} Inspect the original implementation and describe what must be preserved without assuming an unverified result.` };
      preserved.push({ criterion, before: beforeSources[Number(label.slice("source_".length))] });
    }
  }
  return { preserved };
}

export function validateInstructions(brief, evaluate, context, instructions) {
  return validate(brief, evaluate, context, instructions.map(item => [item, suitability]));
}

async function validate(brief, evaluate, context, questions) {
  const criteria = questions.map(([criterion]) => criterion);
  const choices = questions.map(([, labels]) => labels);
  const judgments = await evaluate({ brief, criteria, choices, evidence: { purpose: "validation", ...context } });
  if (!criteria.length || !Array.isArray(judgments) || judgments.length !== criteria.length) throw judgmentError("Incomplete verification judgment");
  const rejected = [];
  for (const [i, labels] of choices.entries()) {
    const choice = judgments[i]?.choice;
    if (typeof choice !== "string" || !Object.hasOwn(labels, choice)) throw judgmentError(`Invalid verification judgment: ${criteria[i]}`);
    if (choice === "indeterminate" && context.kind !== "command") throw judgmentError(`Indeterminate verification judgment: ${criteria[i]}`);
    if (choice !== "valid" && choice !== "preserve" && labels !== preservation) {
      const hint = context.stage === "plan" ? `: ${labels[choice]}` : "";
      rejected.push(`${criteria[i]} (${choice})${hint}`);
    }
  }
  return { rejected: rejected.join("; "), choices: judgments.map(item => item.choice) };
}

export async function applicableReports(brief, reports, proof, images, evaluate, requiredCommands) {
  const decisions = [];
  for (const { requirement, when } of reports) {
    let choice = "applicable";
    if (when?.event) choice = commandCondition(when, proof, requiredCommands) ? "applicable" : "inapplicable";
    if (when?.condition) {
      choice = await choose(brief, { ...proof, purpose: "applicability" }, req => evaluate({ ...req, images }), when.condition, {
        applicable: "Records establish the condition.",
        inapplicable: "Records establish the condition is false.",
        indeterminate: "No reliable evidence settles the condition.",
      });
    }
    decisions.push({ requirement, when, choice });
  }
  return decisions;
}

const achievement = {
  violated: "The observed result contradicts this goal.",
  missing: "The required observation is absent or incomplete.",
  indeterminate: "The evidence conflicts or cannot be interpreted reliably.",
};

const reporting = {
  ...achievement,
  missing: "The draft omits a required point which the available evidence supports. Revise the answer.",
  unsupported: "An observation needed for the answer is absent. Collect evidence before redrafting.",
};

function workRecords({ phase, controls, previousControls, workspace, baseline, checks, sources, preservedSources, supplementalSources }) {
  const recorded = previousControls ?? controls;
  const commands = records => records.map(({ command, succeeded }) => ({ command, succeeded }));
  const inspections = records => records?.map(({ tool, path }) => ({ tool, path }));
  const reduceAttempt = ({ phase, checks }) => ({ phase, checks: commands(checks) });
  const activity = {
    phase, workspace,
    controls: recorded.attempts ? { ...recorded, attempts: recorded.attempts.map(reduceAttempt) } : recorded,
  };
  if (previousControls) return {
    priorActivity: activity,
    additionalActions: controls.actions.slice(previousControls.actions.length),
    additionalAttempts: controls.attempts.slice(previousControls.attempts.length).map(reduceAttempt),
  };
  return {
    ...activity, baseline: commands(baseline), checks: commands(checks),
    sources: inspections(sources), preservedSources: inspections(preservedSources), supplementalSources: inspections(supplementalSources),
  };
}

function evidenceLinks(evidence, lane) {
  if (lane === "constraint") return {
    activity: evidence.additionalActions
      ? "Judge input: evidence.priorActivity.controls plus evidence.additionalActions and evidence.additionalAttempts. Final record: proof.controls.actions and proof.controls.attempts."
      : "evidence.controls.actions, evidence.controls.tools, command and edit access, evidence.controls.attempts, evidence.workspace, evidence.baseline, evidence.checks and inspected paths. Includes failed tools and empty logs.",
  };
  const refs = {};
  if (lane === "answer" || lane === "report") {
    refs.brief = "The brief supplies all relevant facts or the requested format. Not proof of work performed.";
    for (const [index, attempt] of (evidence.controls?.attempts ?? []).entries()) {
      for (const i of attempt.checks.keys()) {
        refs[`attempt_${index}_${i}`] = `evidence.controls.attempts[${index}].checks[${i}] (${attempt.phase} history, not proof of the final state)`;
      }
    }
    if (lane !== "report" && evidence.controls) {
      refs.controls = "evidence.controls: permissions and complete lists of stages granted command or edit access by Rails.";
      for (const { role, tool, succeeded, readKind } of evidence.controls.actions ?? []) {
        if (!succeeded || (tool === "read" && readKind !== "file")) continue;
        refs[`${role}_${tool}`] = `evidence.controls.actions: successful ${tool} by ${role}`;
      }
      refs.commands = "evidence.controls.commandWorkers, evidence.baseline and evidence.checks: execution access and recorded checks, including absence of execution.";
      refs.changes = "evidence.controls.editWorkers and evidence.workspace: edit access and complete changes relative to request start, including no changes.";
    }
    if (evidence.reviewedProposal) refs.proposal = "evidence.reviewedProposal: the design, not an implemented change.";
  }
  const fields = lane === "execution" ? ["checks"] : lane === "render" ? ["paths"] : ["sources", "checks", "paths"];
  if (lane === "answer" || lane === "outcome") fields.push("workspace");
  if (lane === "answer" || lane === "report") fields.push("baseline", "beforeSources");
  if (lane === "preserve") fields.push("preservedSources");
  const present = fields.filter(field => evidence[field]?.length);
  for (const field of present) {
    for (const i of evidence[field].keys()) refs[`${field}_${i}`] = `evidence.${field}[${i}]`;
    if (evidence[field].length > 1) refs[field] = `evidence.${field} considered together`;
  }
  if ((lane === "answer" || lane === "report") && evidence.controls?.attempts?.length) {
    present.push("controls.attempts");
    refs.attempts = "evidence.controls.attempts across runs, not proof of the final state";
  }
  if (lane === "answer" && evidence.skippedPhase && evidence.workspace?.length === 0) present.push("workspace");
  if (present.length > 1) refs.combined = `Multiple observations across ${present.map(field => `evidence.${field}`).join(", ")}`;
  return refs;
}

function verdicts(evidence, lane) {
  const links = evidenceLinks(evidence, lane);
  const choices = Object.fromEntries(Object.entries(links).map(([key, ref]) => [`met_${key}`, ref]));
  if (!Object.keys(choices).length) return;
  if (evidence.additionalActions) return { ...choices, violated: "An additional action breaks the restriction.", indeterminate: achievement.indeterminate };
  return { ...choices, ...(lane === "answer" || lane === "report" ? reporting : achievement) };
}

export async function decide({ brief, criteria, lane, reportStart = criteria.length }, proof, images, evaluate) {
  if (!criteria.length) throw judgmentError("Incomplete goal judgment");
  const evidence = { ...(lane === "constraint" ? workRecords(proof) : proof), purpose: "completion", lane };
  const labels = verdicts(evidence, lane);
  if (!labels) {
    const judgments = criteria.map(criterion => ({ lane, criterion, choice: "missing" }));
    return { judgments, unmet: judgments, reason: criteria.map(item => `${item} (missing)`).join("; ") };
  }
  const conditions = lane === "constraint"
    ? criteria.map(quote => `Does ${evidence.additionalActions ? "the additional activity preserve compliance with" : "the recorded activity satisfy"} this restriction in context? ${JSON.stringify(quote)}`)
    : lane === "repair"
      ? criteria.map(finding => `Under the original brief, does current evidence resolve or refute this objection? Do not adopt it as a requirement: ${JSON.stringify(finding)}`)
      : criteria;
  const reports = lane === "answer" && reportStart < criteria.length ? verdicts(evidence, "report") : labels;
  const outcomeStart = evidence.skippedPhase === "post-change" ? reportStart + 1 : reportStart;
  const choices = criteria.map((_, index) => index < outcomeStart ? labels : reports);
  const result = await evaluate({ brief, criteria: conditions, choices, evidence, images: lane === "constraint" ? undefined : images });
  if (!Array.isArray(result) || result.length !== criteria.length) throw judgmentError("Incomplete goal judgment");
  const judgments = criteria.map((criterion, i) => {
    const choice = result[i]?.choice;
    if (typeof choice !== "string" || !Object.hasOwn(choices[i], choice)) throw judgmentError(`Invalid goal judgment: ${criterion}`);
    if (choice === "indeterminate") throw judgmentError(`Indeterminate goal: ${criterion}`);
    if (!choice.startsWith("met_")) return { lane, criterion, choice };
    const judgment = { lane, criterion, choice: "met", evidence: choices[i][choice] };
    if (lane === "preserve") judgment.before = evidence.before;
    return judgment;
  });
  const unmet = judgments.filter(item => item.choice !== "met");
  return { judgments, unmet, reason: unmet.map(item => `${item.criterion} (${item.choice})`).join("; ") };
}
