// url=<NAUTILIS_FILE>?node-id=10-30
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::buttonWithIndicator
import figma from 'figma'
const instance = figma.selectedInstance

// Changed (False/True) is runtime state: the snippet computes it from the data instead.
const label = instance.getString('Label')

export default {
  example: figma.code`// Orange dot when settings differ from the saved preset (label reads "Custom (Not Saved)").
// Compute it from the data every frame; the Figma "Changed" variant only shows which state is drawn.
const bool differentThanPreset = m_settings != presetSettings;
if (imgui::buttonWithIndicator(${JSON.stringify(label)}, differentThanPreset, imgui::colors::orange,
                               ImVec2{ImGui::GetContentRegionAvailWidth(), 0.0f})) {
    // open the preset menu
}
if (differentThanPreset) {
    imgui::tooltip("Some of the configuration values have changed from the preset", 0.5f);
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'button-with-indicator',
  metadata: { nestable: true },
}
