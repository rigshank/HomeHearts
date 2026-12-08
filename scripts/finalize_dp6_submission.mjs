import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const workspaceDir = "/Users/abhijithutla/UTD_Fall2026/HCI/HomeHearts_DP4";
const skillDir = "/Users/abhijithutla/.codex/plugins/cache/openai-primary-runtime/presentations/26.1205.10035/skills/presentations";
const runtimePython = "/Users/abhijithutla/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";
const candidatePath = path.join(workspaceDir, ".codex-deck-build/dp6-submission/HomeHearts_DP6_Final.draft.pptx");
const finalPath = path.join(workspaceDir, "final-deliverables/HomeHearts_DP6_Final_Submission_Rev3.pptx");
const receiptPath = path.join(workspaceDir, ".codex-deck-build/dp6-submission/HomeHearts_DP6_Final_Rev3.validation.json");

await fs.mkdir(path.dirname(finalPath), { recursive: true });
const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools/artifact_tool_utils.mjs")).href);
const result = await finalizePresentation({
  explicitTotalSlideCount: 9,
  requiredNativeTableOwnerSlides: [],
  requiredNativeChartOwnerSlides: [],
  workspaceDir,
  candidatePath,
  finalPath,
  pythonExecutable: runtimePython,
  integrityValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-bullet-geometry", "--validate-heading-punctuation"],
  fontPolicy: { basis: "design", families: ["Aptos"] },
  verifyArtifactToolImport: true,
  receiptPath,
});
console.log(JSON.stringify(result, null, 2));
