// url=<NAVIGATION_FILE>?node-id=2025-1438
// source=Ili/Src/dv/apps/desktop/figmaplayground/frontend/ProposalPanelsMenu.cpp
// component=imgui::menuItem / imgui::beginMenu
//
// PROPOSAL #3 + #4 (TSI-2192) -- status: prototype, not merged. One row layout for every
// entry: fixed icon column, label, shortcut always shown in TextDisabled, right column for
// check/submenu caret. Today's imgui::menuItem already produces this layout unchanged (it
// bakes icon+label into one string); this proposal is about using it -- and imgui::beginMenu
// -- consistently everywhere, instead of the ICON-in-label BeginMenu calls some menus use today.
import figma from 'figma'
const instance = figma.selectedInstance

const kind = instance.getEnum('Kind', { 'Action': 'Action', 'Submenu': 'Submenu' })
const active = instance.getEnum('State', { 'Normal': false, 'Active': true })
const icon = instance.getString('icon')
const label = instance.getString('Label')
const shortcut = instance.getBoolean('showShortcut') ? instance.getString('shortcut') : undefined
const lit = JSON.stringify(label)
const shortcutArg = shortcut ? `, ${JSON.stringify(shortcut)}` : ', nullptr'

export default {
  example: kind === 'Submenu'
    ? figma.code`if (imgui::beginMenu(ICON_FA_${icon?.toUpperCase().replace(/-/g, '_') || 'QUESTION'}, ${lit})) {
    // ...
    imgui::endMenu();
}`
    : active
    ? figma.code`// State=Active (Kind=Action only) = a show/hide panel that's currently open: row on
// HeaderActive with the icon in orange. imgui::menuItem() bakes icon+label into one string,
// so only the row background is reachable here -- a separately colored icon needs the icon
// drawn as its own element, which is the real redesign of the helper, not this prototype.
bool open = true;
ImGui::PushStyleColor(ImGuiCol_Header, ImGui::GetStyleColorVec4(ImGuiCol_HeaderActive));
imgui::menuItem(ICON_FA_${icon?.toUpperCase().replace(/-/g, '_') || 'QUESTION'}, ${lit}${shortcutArg}, &open);
ImGui::PopStyleColor();`
    : figma.code`imgui::menuItem(ICON_FA_${icon?.toUpperCase().replace(/-/g, '_') || 'QUESTION'}, ${lit}${shortcutArg});`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-menu-item',
  metadata: { nestable: false },
}
