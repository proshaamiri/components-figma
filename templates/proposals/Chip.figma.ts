// url=<NAVIGATION_FILE>?node-id=2025-1448
// source=Ili/Src/dv/apps/desktop/figmaplayground/frontend/ProposalNavBar.cpp
// component=dv::figmaplayground::workflowChip (Workflow) -- Locked/Retry are new, not yet built
//
// PROPOSAL #6 / #13 / #14 -- status: Workflow prototyped (components-figma branch); Locked and
// Retry are design-only, no code yet.
import figma from 'figma'
const instance = figma.selectedInstance

const type = instance.getEnum('Type', { 'Workflow': 'Workflow', 'Locked': 'Locked', 'Retry': 'Retry' })
const label = instance.getString('Label')

export default {
  example:
    type === 'Workflow'
      ? figma.code`// Read-only status chip: FrameBg background, midGreen text for Reportable (softPink for
// Anomaly), with a tooltip explaining how to switch it.
ImGui::PushStyleColor(ImGuiCol_Button, imgui::colors::darkGray);
ImGui::PushStyleColor(ImGuiCol_ButtonHovered, imgui::colors::darkGray);
ImGui::PushStyleColor(ImGuiCol_ButtonActive, imgui::colors::darkGray);
ImGui::PushStyleColor(ImGuiCol_Text, imgui::colors::midGreen);
ImGui::Button("{}  {}"_format(ICON_FA_BRIEFCASE, ${JSON.stringify(label)}).c_str());
ImGui::PopStyleColor(4);
imgui::tooltip("Read-only: set from the loaded workspace.");`
      : type === 'Locked'
      ? figma.code`// NEW -- clickable chip in the main menu bar; opens the Unlock Inspection dialog.
ImGui::PushStyleColor(ImGuiCol_Button, imgui::colors::tulipTreeOrange);
ImGui::PushStyleColor(ImGuiCol_Text, imgui::colors::transAlmostBlack);
if (ImGui::Button("{}  Locked"_format(ICON_FA_LOCK).c_str())) {
    // open Unlock Inspection
}
ImGui::PopStyleColor(2);`
      : figma.code`// NEW -- next to the offline message; re-checks the DB connection (or "Sign in..." when
// logged out).
if (ImGui::SmallButton("Retry")) {
    // re-check the DB connection
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-chip',
  metadata: { nestable: false },
}
