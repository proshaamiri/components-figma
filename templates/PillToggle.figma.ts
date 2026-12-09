// url=<NAUTILIS_FILE>?node-id=10-23
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::pillToggle
import figma from 'figma'
const instance = figma.selectedInstance

// State (Normal/Hovered/Active) is interaction state handled by ImGui. Selected vs Default is the toggle's
// runtime value, so it lives in a member, never in a local initialized from the design.
const label = instance.getString('Label')
const dimmed = instance.getEnum('Style', {
  'Default': false,
  'Selected': false,
  'Dimmed': true,
})

export default {
  example: dimmed
    ? figma.code`// Dimmed = option doesn't apply to the current data, but stays clickable.
if (imgui::pillToggle(${JSON.stringify(label)}, m_filterEnabled, /*dimmed*/ true)) {
    m_filterEnabled = !m_filterEnabled;
}`
    : figma.code`// m_filterEnabled is a member, so the toggle keeps its state between frames.
if (imgui::pillToggle(${JSON.stringify(label)}, m_filterEnabled)) {
    m_filterEnabled = !m_filterEnabled;
}
ImGui::SameLine(); // pills sit in a row`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'pill-toggle',
  metadata: { nestable: true },
}
