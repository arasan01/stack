const events = ["succeeded", "failed", "executed", "not-executed"];

export function text(value) {
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing required text");
  return value.trim();
}

export function strings(items) {
  if (!Array.isArray(items)) throw new Error("Expected an array of non-empty strings");
  return [...new Set(items.map(text))];
}

export function phases(policy) {
  if (!["optional", "run", "limited"].includes(policy.commands)) return [];
  const current = policy.editing === "report" ? "report" : "post-change";
  return policy.baseline === "baseline" ? ["pre-change", current] : [current];
}

export function requirements(policy) {
  const required = { fallback: "Give an accurate answer to the request in the requested format." };
  if (policy.editing === "conditional") required.noChange = "Explain the evidence ruling out the prerequisite and answer independent requests without edits.";
  if (policy.commands === "run" || policy.commands === "limited") required.execution = policy.baseline === "baseline"
    ? "Actual execution records comparable pre-change and post-change observations for the requested inputs."
    : "Actual execution records the requested observation, including an error if asked to reproduce one.";
  if (policy.images === "render") required.render = "The images show the requested visual evidence.";
  return required;
}

function report({ requirement, when }) {
  const item = { requirement: text(requirement), when: null };
  if (when === null) return item;
  if (!when || typeof when !== "object" || Array.isArray(when)) {
    throw new Error("Expected when:null, a command event object or a condition object");
  }
  if (Object.keys(when).length === 1 && Object.hasOwn(when, "condition")) {
    item.when = { condition: text(when.condition) };
  } else {
    if (!events.includes(when.event) || Object.keys(when).some(key => !["event", "phase", "command"].includes(key))) {
      throw new Error(`Expected an event (${events.join(", ")}), its phase and optional exact command, or just condition`);
    }
    item.when = { event: when.event, phase: text(when.phase), command: when.command == null ? null : text(when.command) };
  }
  return item;
}

export function parsePlan(value, frozen, fixedCommands = []) {
  const { method, commands = fixedCommands } = value.verification;
  return {
    proposal: text(value.proposal),
    verification: { method: text(method), commands: commands.map(({ phase, command }) => ({ phase: text(phase), command: text(command) })) },
    goals: frozen ?? { outcomes: strings(value.outcomes), constraints: strings(value.constraints), reports: value.reports.map(report) },
  };
}

function commandInBrief(brief, command) {
  let start = brief.indexOf(command);
  if (start < 0) return false;
  for (const match of brief.matchAll(/(?<!`)(`+)(?!`)(.+?)(?<!`)\1(?!`)/g)) {
    if (start < match.index) return true;
    const end = match.index + match[0].length;
    if (start >= end) continue;
    if (match[2].trim() === command) return true;
    start = brief.indexOf(command, end);
    if (start < 0) return false;
  }
  return true;
}

export function planConflict({ goals, verification }, policy, brief, fixedCommands) {
  if (goals.constraints.some(quote => !brief.includes(quote))) {
    return "Use only exact contiguous quotes from the original request for constraints, in the original language. Do not include worker instructions. Use [] if the user did not impose limits.";
  }
  if (!goals.outcomes.length) return "Specify the requested deliverable, not a step or a prior observation.";
  const allowed = phases(policy);
  const { commands } = verification;
  if (fixedCommands && (commands.length !== fixedCommands.length || commands.some(({ phase, command }, i) =>
    phase !== fixedCommands[i].phase || command !== fixedCommands[i].command))) {
    return "The approved command sequence is fixed. Do not change phases, order or repetitions.";
  }
  if (commands.some(({ phase }, i) => i && allowed.indexOf(phase) < allowed.indexOf(commands[i - 1].phase))) {
    return "List pre-change commands before post-change commands.";
  }
  if (commands.some(item => policy.commands === "optional" || !allowed.includes(item.phase) || !commandInBrief(brief, item.command))) {
    return "List only exact commands the user explicitly requires in an authorized phase. Leave command choice to collection otherwise.";
  }
  if (policy.commands === "limited" && allowed.some(phase => !commands.some(item => item.phase === phase))) {
    return `Copy the user's exact command restrictions for every required phase: ${JSON.stringify(allowed)}`;
  }
  const stages = policy.editing === "report" ? ["report"] : ["pre-change", "post-change"];
  for (const { when } of goals.reports) {
    if (!when?.event) continue;
    const phasesForEvent = when.event === "executed" || when.event === "not-executed" ? stages : allowed;
    if (!phasesForEvent.includes(when.phase) || (when.command && !commandInBrief(brief, when.command))) {
      return `Use a valid reporting phase and the entire user-specified command: ${JSON.stringify(when)}`;
    }
  }
}

export function commandCondition(when, proof, requiredCommands) {
  if (when.phase === proof.skippedPhase) return when.event === "not-executed";
  const current = when.phase === "pre-change" ? proof.baseline : when.phase === proof.phase ? proof.checks : undefined;
  if (!current) throw new Error("Unresolved command phase");
  const attempts = proof.controls?.attempts;
  const records = attempts?.length ? attempts.flatMap(item => item.phase === when.phase ? item.checks : []) : current;
  const selected = when.command ? records.filter(item => item.command === when.command) : records;
  if (when.event === "executed") return selected.length > 0;
  if (when.event === "not-executed") return selected.length === 0;
  if (!selected.length) {
    if (proof.controls?.permissions?.commands === "optional") return false;
    if (when.command && requiredCommands && !requiredCommands.some(item => item.phase === when.phase && item.command === when.command)) return false;
    throw new Error("Unresolved command outcome");
  }
  if (selected.some(item => typeof item.succeeded !== "boolean")) throw new Error("Unresolved command outcome");
  const succeeded = selected.every(item => item.succeeded);
  return when.event === "succeeded" ? succeeded : !succeeded;
}
