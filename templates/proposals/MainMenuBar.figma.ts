// url=<NAVIGATION_FILE>?node-id=2027-1799
// source=Ili/Src/dv/apps/desktop/figmaplayground/frontend/ProposalMainMenuBar.cpp
// component=dv::figmaplayground::drawProposalMainMenuBar
//
// PROPOSAL (TSI-2192) -- status: prototype, verified running on DVCode's components-figma
// branch; not merged into Nautilis.cpp. Menus: File / Inspection / Panels (#9) / Data / View /
// Admin (#10, admins only) / Help (was Options). Developer and Window are gone for analysts.
// Panels reuses the real Panels-menu content (see Proposal/MenuPopup); the other six are
// placeholders in this prototype -- the point was proving the open/hover visual works on every
// item, not rebuilding all six menus' contents.
//
// Known simplification: the design's 28px bar height (PushStyleVar(FramePadding, {x,6}) before
// BeginMainMenuBar) isn't reproduced here -- Application::showMainMenu(), which owns the real
// BeginMainMenuBar() call, isn't virtual, so a derived app has no hook before it runs.
import figma from 'figma'
const instance = figma.selectedInstance

const status = instance.getEnum('Status', { 'Online': 'Online', 'Offline': 'Offline' })

export default {
  example: status === 'Offline'
    ? figma.code`// #13 offline: short message + Retry, in place of the menu items.
ImGui::TextColored(imgui::colors::red, "Offline -- changes won't be saved.");
ImGui::SameLine();
if (ImGui::SmallButton("Retry")) {
    // re-check the DB connection
}`
    : figma.code`// Each item: push Header -> HeaderActive, BeginMenu, draw the orange underline if open
// (see Proposal/MenuBarItem). Panels reuses the real Panels-menu content.
void Nautilis::showMenus(render::ViewBuilder& viewBuilder) {
    proposalMenuBarItem("File");       // placeholder content in this prototype
    proposalMenuBarItem("Inspection");
    if (proposalMenuBarItem("Panels")) {
        drawProposalPanelsMenuContents();
        ImGui::EndMenu();
    }
    proposalMenuBarItem("Data");
    proposalMenuBarItem("View");
    proposalMenuBarItem("Admin");
    proposalMenuBarItem("Help");

    showFrameTime(); // real Application helper -- frame-time / GPU-memory readout, right-aligned
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-main-menu-bar',
  metadata: { nestable: false },
}
