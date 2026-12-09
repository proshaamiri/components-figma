// url=<NAVIGATION_FILE>?node-id=2040-3247
// source= (design-only; no code yet)
// component=imgui::beginMenu child popups -- RadioButton / Checkbox / DragFloat / InputText / Combo
//
// PROPOSED child popups -- status: design-only, no prototype yet. Single-choice lists use
// RadioButton instead of Checkbox (Joint Seams visibility, Distance Type, Distance Unit) -- today
// they're checkboxes that behave like radios. Readable labels ("Pipe Distance" / "View Distance",
// DisplayDistance::getLabelTypeString already exists) instead of "PipeDistance"; units show their
// symbol: Metric (m), Imperial (ft). Analysis Parameters: Spec threshold sits directly in the
// child popup (today it's one more nested menu). Layout: Save/Reset groups, destructive
// "Delete Layout..." last and with an ellipsis (confirms), Reset uses a reset icon.
import figma from 'figma'
const instance = figma.selectedInstance

const submenu = instance.getEnum('submenu', {
  'Analysis Parameters': 'Analysis Parameters',
  'Joint Seams': 'Joint Seams',
  'Distance Type': 'Distance Type',
  'Distance Unit': 'Distance Unit',
  'Quick Jump': 'Quick Jump',
  'Layout': 'Layout',
})

const bodies = {
  'Analysis Parameters': `// Sits directly in the popup now, not one more nested menu.
imgui::inputDoubleLeftLabel("Spec threshold", &specThresholdMm, 0.01, 0.1, "%.2f mm");`,
  'Joint Seams': `imgui::minorSeparatorText("Show seams");
if (ImGui::RadioButton("Hidden", mode == SeamMode::Hidden)) mode = SeamMode::Hidden;
if (ImGui::RadioButton("Tally", mode == SeamMode::Tally)) mode = SeamMode::Tally;       // single-choice -> RadioButton, not Checkbox
if (ImGui::RadioButton("Measured", mode == SeamMode::Measured)) mode = SeamMode::Measured;
ImGui::Separator();
ImGui::ColorButton("##seamColour", seamColor); ImGui::SameLine(); ImGui::TextUnformatted("Seam colour");
imgui::minorSeparatorText("HAZ bond lines (° from seam)");
ImGui::Checkbox("Mirror across seam", &mirrorAcrossSeam);
imgui::dragFloatLeftLabel("Offset", &offsetDegrees, 0.1f, -180.0f, 180.0f, "%.2f°");`,
  'Distance Type': `// Readable labels (DisplayDistance::getLabelTypeString), single-choice -> RadioButton.
if (ImGui::RadioButton("Pipe Distance", type == DistanceType::Pipe)) type = DistanceType::Pipe;
if (ImGui::RadioButton("View Distance", type == DistanceType::View)) type = DistanceType::View;`,
  'Distance Unit': `if (ImGui::RadioButton("Metric (m)", unit == Unit::Metric)) unit = Unit::Metric;
if (ImGui::RadioButton("Imperial (ft)", unit == Unit::Imperial)) unit = Unit::Imperial;
ImGui::Separator();
imgui::menuItem(ICON_FA_RIGHT_LEFT, "Swap unit", "Ctrl+U");
imgui::menuItem(ICON_FA_TABLE_COLUMNS, "Show both units", "Shift+U"); // TSI-3534`,
  'Quick Jump': `imgui::inputDoubleLeftLabel("Step", &quickJumpStepM, 1.0, 10.0, "%.3f m");`,
  Layout: `imgui::comboLeftLabel("##layout", &currentLayoutIndex, layoutNames, layoutCount, 8);
ImGui::Checkbox("Auto-save layout", &autoSaveLayout);
imgui::minorSeparatorText("Save");
imgui::menuItem(nullptr, "Load From File...", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_FLOPPY_DISK, "Save", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_FLOPPY_DISK, "Save As...", nullptr, nullptr, false);
imgui::menuItem(ICON_FA_FLOPPY_DISK, "Save As Default", nullptr, nullptr, false);
imgui::minorSeparatorText("Reset");
imgui::menuItem(ICON_FA_ROTATE_LEFT, "Reset to Default", nullptr, nullptr, false); // reset icon, not an empty circle
imgui::menuItem(ICON_FA_ROTATE_LEFT, "Reset to Factory", nullptr, nullptr, false);
ImGui::Separator();
imgui::menuItem(ICON_FA_TRASH, "Delete Layout...", nullptr, nullptr, false); // destructive: last, with an ellipsis (confirms)`,
}

export default {
  example: figma.code`${bodies[submenu]}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'proposal-submenu-popup',
  metadata: { nestable: false },
}
