// url=<NAUTILIS_FILE>?node-id=7-79
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::conditionalRadioButton
import figma from 'figma'
const instance = figma.selectedInstance

// Selected is runtime data; Hovered/Active are interaction state. Only Disabled changes the call.
const label = instance.getString('Label')
const disabled = instance.getEnum('State', {
  'Normal': false,
  'Hovered': false,
  'Active': false,
  'Disabled': true,
})
const lit = JSON.stringify(label)

export default {
  example: disabled
    ? figma.code`if (imgui::conditionalRadioButton(isEnabled, ${lit}, selected == Option::Value)) {
    selected = Option::Value;
}
imgui::tooltip(reasonDisabled, 0.5f);`
    : figma.code`if (ImGui::RadioButton(${lit}, selected == Option::Value)) {
    selected = Option::Value;
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'radio-button',
  metadata: { nestable: true },
}
