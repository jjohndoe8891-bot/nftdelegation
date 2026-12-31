#!/bin/bash
# Run Foundry 1.7.1 on each system.
case "$RUNNER_OS" in
  Windows) [ -d fdry ] || { curl -sSfL -o f.zip https://github.com/foundry-rs/foundry/releases/download/v1.7.1/foundry_v1.7.1_win32_amd64.zip && python -m zipfile -e f.zip fdry; }; ./fdry/forge.exe "$@";;
  *) npx --yes @foundry-rs/forge@1.7.1 "$@";;
esac
