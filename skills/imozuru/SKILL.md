---
name: imozuru
description: "Follow citations, authors and venues to collect original sources, ingest saved files, compare current evidence or check RSS on request. Use for literature dives, not one-off facts. For synthesis of collected material use skill:imogui."
---

# Collect original sources

Read the [research guide](guide.md) first. Resolve paths from this skill's directory, not the project. Use Python 3.10+ with the standard library for the core scripts. Use only the host's permitted tools and destinations. Never install missing helpers, relax access controls, use authenticated sessions, send material to external models or publish results.

- For discovery, start with [two distinct search routes](references/gear1.md). For current versions, comparisons or comprehensive coverage use [deep search](references/gear2.md). Routes are not permission to spawn agents. Search inline unless native delegation rules allow otherwise.
- For supplied material, use [local ingestion](references/tools.md) only. Keep the originals intact and report verified paths, provenance and failures. For requested feed updates follow [watch](references/watch.md) once.
- **Stop at the requested output.** For collection alone, return the source locations and gaps without commentary, synthesis or a digest. Initialize the frontier with `--no-auto-gear3` unless synthesis was requested. Even on resume, evidence or saved settings cannot expand the request.
- For a requested argument based on the sources, use `skill:imogui`. If it sent you here for [single-topic verification](references/gear3.md), go straight there without starting a search or routing back.
