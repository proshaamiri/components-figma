// url=<NAVIGATION_FILE>?node-id=2027-1676
// source=Ili/Src/dv/apps/desktop/figmaplayground/frontend/ProposalNavBar.cpp
// component=dv::figmaplayground::drawProposalNavBar
//
// PROPOSAL (TSI-3534-adjacent) -- status: prototype, verified running on DVCode's
// components-figma branch; not merged into NavBar.cpp. #5 content-driven widths: Panels and
// Distance hug their content, Workflow is a chip, the remaining width is shared by Reportable
// and Feature (no more empty Distance slot). #7 Reportable gets up/down actions, disabled while
// editing like the Feature buttons. #8 Reportable/Feature labels get a dotted underline and keep
// the jump-to-it click.
import figma from 'figma'
const instance = figma.selectedInstance

const state = instance.getEnum('State', { 'Default': 'Default', 'Editing': 'Editing' })

export default {
  example: state === 'Editing'
    ? figma.code`// Editing = both Reportable and Feature selectables go on editingItemBg/editingItemText;
// every prev/next button is disabled, same rule as the Feature buttons today.
ImGui::PushStyleColor(ImGuiCol_Header, imgui::colors::editingItemBg);
ImGui::PushStyleColor(ImGuiCol_Text, imgui::colors::editingItemText);
ImGui::Selectable(reportableLabel.c_str(), true);
ImGui::PopStyleColor(2);
ImGui::BeginDisabled(true);
navIconButton(ICON_FA_ANGLE_UP);
ImGui::SameLine();
navIconButton(ICON_FA_ANGLE_DOWN);
ImGui::EndDisabled();`
    : figma.code`// Reportable/Feature row: icon + label (min 160, max 420px, then ...), its own up/down
// actions, no empty fill -- same composition for both sections.
ImGui::Selectable("{}  {}"_format(ICON_FA_OBJECT_GROUP, reportableLabel).c_str(), false, 0,
                   ImVec2(ImClamp(ImGui::CalcTextSize(reportableLabel.c_str()).x + FramePadding.x * 2, 160.0f, 420.0f), 0));
imgui::tooltip(reportableLabel.c_str()); // full text, in case the clamp above truncated it
ImGui::SameLine();
navIconButton(ICON_FA_ANGLE_UP);   // ReportableActions::Previous
ImGui::SameLine();
navIconButton(ICON_FA_ANGLE_DOWN); // ReportableActions::Next`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-nav-bar',
  metadata: { nestable: false },
}
