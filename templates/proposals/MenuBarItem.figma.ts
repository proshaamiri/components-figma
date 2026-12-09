// url=<NAVIGATION_FILE>?node-id=2025-1377
// source=Ili/Src/dv/apps/desktop/figmaplayground/frontend/ProposalMainMenuBar.cpp
// component=dv::figmaplayground::proposalMenuBarItem
//
// PROPOSAL (TSI-2192) -- status: prototype, not merged. Verified working on DVCode's
// components-figma branch (Ili/Src/dv/apps/desktop/figmaplayground), not yet in Nautilis.
//
// Today's code: Open = ImGuiCol_Header, which happens to equal MenuBarBg in this theme (both
// #1a171f) -- so the currently-open top-level item is invisible. This proposal makes Open read as
// HeaderActive (#424045) + a 2px orange underline.
import figma from 'figma'
const instance = figma.selectedInstance

const state = instance.getEnum('State', {
  'Normal': 'Normal',
  'Hovered': 'Hovered',
  'Open': 'Open',
})

export default {
  example: state === 'Open'
    ? figma.code`// Open = HeaderActive bg + a 2px orange underline (today: ImGuiCol_Header, invisible
// here since Header == MenuBarBg). Push/pop around the existing ImGui::BeginMenu call;
// doesn't touch ImGui::BeginMenu itself or any other caller.
ImGui::PushStyleColor(ImGuiCol_Header, ImGui::GetStyleColorVec4(ImGuiCol_HeaderActive));
const bool open = ImGui::BeginMenu("File");
ImGui::PopStyleColor();
if (open) {
    // GetWindowDrawList() would get the just-opened popup's list, clipped above the bar --
    // use the foreground list so the underline isn't clipped away.
    const ImVec2 min = ImGui::GetItemRectMin();
    const ImVec2 max = ImGui::GetItemRectMax();
    ImGui::GetForegroundDrawList()->AddLine(ImVec2(min.x, max.y - 1.0f), ImVec2(max.x, max.y - 1.0f),
                                             ImGui::GetColorU32(imgui::colors::orange), 2.0f);
}`
    : figma.code`// Normal/Hovered need no change: ImGuiCol_HeaderHovered already renders correctly today.
if (ImGui::BeginMenu("File")) {
    // ...
    ImGui::EndMenu();
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-menu-bar-item',
  metadata: { nestable: false },
}
