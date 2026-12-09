// url=<NAVIGATION_FILE>?node-id=2026-1776
// source=Ili/Src/dv/apps/desktop/figmaplayground/frontend/ProposalPanelsMenu.cpp (Panels only;
//        the other 7 menus are design-only, no code yet)
// component=imgui::menuItem / imgui::beginMenu / imgui::minorSeparatorText
//
// PROPOSED menus (compare with MenuPopup on Components) -- status: Panels prototyped end-to-end
// (components-figma branch); File/Inspection/Data/View/Admin/Help/Open Panel are design-only.
// #9 new Panels menu grouped by the categories already in code (Analysis / Navigation / Utility
// Panels, from Nautilis::drawPanelsList) + Layout. #10 Manage Inspection Storage moves to Admin;
// Developer hidden from analysts. #11 Data split under Import/Export headings. Window folds into
// View (Use Light Theme) and Panels (Layout). Options becomes Help. Inspection gains Go to
// Distance. #12 Open Panel popup shows the same panel groups as Panels, without Layout.
// NEW SHORTCUTS (proposal, not in code): Ctrl+Shift+1..8 for Distance/Orientation/Reportables/
// Clip Manager/DataSet Profiler/Workflow Runs/Distance Correlation Plot/Render Artifacts --
// checked against every real binding, all eight are free.
import figma from 'figma'
const instance = figma.selectedInstance

const menu = instance.getEnum('menu', {
  'File': 'File',
  'Inspection': 'Inspection',
  'Panels': 'Panels',
  'Data': 'Data',
  'View': 'View',
  'Admin': 'Admin',
  'Help': 'Help',
  'Open Panel': 'Open Panel',
})

const bodies = {
  File: `imgui::menuItem(ICON_FA_FOLDER_OPEN, "Open Inspection...", "Ctrl+O");
imgui::menuItem(ICON_FA_RIGHT_TO_BRACKET, "Sign Out User: pro.amiri", nullptr, nullptr, false);
ImGui::Separator();
imgui::menuItem(ICON_FA_RECTANGLE_XMARK, "Exit", "Alt+F4");`,
  Inspection: `// Inspection ID + description + pipeline name, read-only, then actions.
ImGui::Text("0AXVHCA77S1"); ImGui::SameLine(); ImGui::TextUnformatted(ICON_FA_CLONE);
ImGui::TextUnformatted("ILIT0016");
ImGui::TextUnformatted("Austin-Waco");
ImGui::Separator();
imgui::menuItem(ICON_FA_LOCK, "Lock Inspection", nullptr, nullptr, false);
ImGui::Separator();
if (imgui::beginMenu(ICON_FA_GEAR, "Analysis Parameters")) { /* ... */ imgui::endMenu(); }
imgui::menuItem(ICON_FA_BOOK, "Interaction Rules", nullptr, nullptr, false);
ImGui::Separator();
imgui::menuItem(ICON_FA_LOCATION_CROSSHAIRS, "Go to Distance...", "Ctrl+G"); // NEW -- NavigatorActions::Goto`,
  Panels: `// Verified end to end -- see drawProposalPanelsMenuContents() in ProposalPanelsMenu.cpp.
imgui::minorSeparatorText("Analysis Panels");
imgui::menuItem(ICON_FA_WIFI, "Beamforming", "Ctrl+Shift+B");
// ... Image / Dent Sizing / Raw / Cross-Section / Plot / Heatmap / Multi Section / Tool Pose
imgui::minorSeparatorText("Navigation Panels");
imgui::menuItem(ICON_FA_ARROWS_H, "Distance", "Ctrl+Shift+1", &distanceOpen); // checked = open
imgui::menuItem(ICON_FA_COMPASS, "Orientation", "Ctrl+Shift+2", &orientationOpen);
imgui::minorSeparatorText("Utility Panels");
// ... Features / Reportables / Clip Manager / DataSet Profiler / Workflow Runs /
//     Distance Correlation Plot / Render Artifacts, all with Ctrl+Shift+N and a checkmark
imgui::minorSeparatorText("Layout");
if (imgui::beginMenu(ICON_FA_TH_LARGE, "Layout")) { /* ... */ imgui::endMenu(); }
imgui::menuItem(ICON_FA_TIMES, "Close Active Panel", "Ctrl+W");`,
  Data: `imgui::minorSeparatorText("Import");
imgui::menuItem(ICON_FA_CIRCLE_ARROW_DOWN, "Pipe Tally", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_CIRCLE_ARROW_DOWN, "AGM Data", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_CIRCLE_ARROW_DOWN, "Distance Correlation", nullptr, nullptr, false);
imgui::minorSeparatorText("Export");
imgui::menuItem(ICON_FA_CIRCLE_ARROW_UP, "Pipe Tally", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_CIRCLE_ARROW_UP, "Distance Correlation", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_CIRCLE_ARROW_UP, "IMU Telemetry", nullptr, nullptr, false);
ImGui::Separator();
imgui::menuItem(ICON_FA_PAPERCLIP, "Manage Clips", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_IMAGE, "Render Artifacts", nullptr, nullptr, false);`,
  View: `ImGui::Checkbox("Sync View Range", &syncViewRange);        // right-label, checked by default
ImGui::Checkbox("Show Cursor Preview", &showCursorPreview);
ImGui::Checkbox("Show Crosshair", &showCrosshair);
if (imgui::beginMenu(ICON_FA_ELLIPSIS, "Joint Seams")) { /* ... */ imgui::endMenu(); }
ImGui::Separator();
if (imgui::beginMenu(ICON_FA_RULER_HORIZONTAL, "Distance Type")) { /* ... */ imgui::endMenu(); }
if (imgui::beginMenu(ICON_FA_RULER_HORIZONTAL, "Distance Unit")) { /* ... */ imgui::endMenu(); }
if (imgui::beginMenu(ICON_FA_ANGLES_RIGHT, "Quick Jump")) { /* ... */ imgui::endMenu(); }
ImGui::Separator();
imgui::menuItem(ICON_FA_LIGHTBULB, "Use Light Theme", nullptr, nullptr, false); // was Window menu`,
  Admin: `imgui::menuItem(ICON_FA_USER_PLUS, "Create New User...", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_CLOUD, "Manage Inspection Storage", nullptr, nullptr, false); // moved from File`,
  Help: `imgui::menuItem(ICON_FA_BOOK, "Nautilis Reference Guide", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_KEYBOARD, "Key Bindings", nullptr, nullptr, false);
ImGui::Separator();
imgui::menuItem(ICON_FA_FILE_LINES, "Show Change Log", nullptr, nullptr, false);       // moved from File
imgui::menuItem(ICON_FA_ARROWS_ROTATE, "Update Software...", nullptr, nullptr, false); // moved from File`,
  'Open Panel': `// Same panel groups as Panels (Analysis / Navigation / Utility), without the Layout group --
// anchored under the "+" button so it and Panels list panels identically.
imgui::minorSeparatorText("Analysis Panels");
imgui::menuItem(ICON_FA_ALIGN_JUSTIFY, "Image", "Ctrl+Shift+I");
imgui::menuItem(ICON_FA_BULLSEYE, "Dent Sizing", "Ctrl+Shift+D");
imgui::menuItem(ICON_FA_TH, "Raw", "Ctrl+Shift+R");
// ... Navigation Panels, Utility Panels (no Layout group here)`,
}

export default {
  example: figma.code`${bodies[menu]}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-menu-popup',
  metadata: { nestable: false },
}
