#!/usr/bin/env bash
set -euo pipefail

# Apply exclusions only to the install ZIP. Source archives and CI need the tests.
git archive --format=zip --output="${1:?expected output ZIP}" HEAD -- \
  plugin.json skills hooks assets/stack-icon.png 'LICENSE*' 'NOTICE*' \
  ':(exclude)skills/statechart/scripts/test' \
  ':(exclude,glob)skills/arasan01-mode/scripts/**/*.test.ts' \
  ':(exclude)skills/arasan01-mode/scripts/watch-pr/fakes.test-helper.ts' \
  ':(exclude)skills/arasan01-mode/scripts/watch-pr/types.compile.ts'
