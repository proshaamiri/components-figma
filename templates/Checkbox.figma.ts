// url=<NAUTILIS_FILE>?node-id=7-49
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::checkbox
import figma from 'figma'
const instance = figma.selectedInstance

// Checked is runtime data; Hovered/Active are interaction state. Only Disabled changes the call.
const leftLabel = instance.getBoolean('Left label')
const rightLabel = instance.getBoolean('Right label')
const label = leftLabel ? instance.getString('Label') : instance.getString('Right label text')
const disabled = instance.getEnum('State', {
  'Normal': false,
  'Hovered': false,
  'Active': false,
  'Disabled': true,
})
const lit = JSON.stringify(label)

let call
if (leftLabel) {
  // Left-label form; match the target panel (most Nautilis panels use the plain right-label calls).
  // Disabled wraps the same call, so Normal and Disabled instances share one layout.
  call = disabled
    ? figma.code`ImGui::BeginDisabled(!isEnabled);
imgui::checkbox(${lit}, value);
ImGui::EndDisabled();
imgui::tooltip(reasonDisabled, 0.5f);`
    : figma.code`imgui::checkbox(${lit}, value);`
} else if (rightLabel) {
  call = disabled
    ? figma.code`imgui::conditionalCheckbox(${lit}, &value, /*enabled*/ isEnabled);
imgui::tooltip(reasonDisabled, 0.5f);`
    : figma.code`imgui::checkbox(${lit}, value, /*leftLabel*/ false);`
} else {
  call = disabled
    ? figma.code`imgui::conditionalCheckbox("##value", &value, /*enabled*/ isEnabled);
imgui::tooltip(reasonDisabled, 0.5f);`
    : figma.code`ImGui::Checkbox("##value", &value);`
}

export default {
  example: call,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'checkbox',
  metadata: { nestable: true },
}
