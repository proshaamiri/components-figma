// url=<NAUTILIS_FILE>?node-id=7-105
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::sliderFloat
import figma from 'figma'
const instance = figma.selectedInstance

// Value is runtime data; Hovered/Active are interaction state. Only Disabled changes the call.
const leftLabel = instance.getBoolean('Left label')
const rightLabel = instance.getBoolean('Right label')
const label = leftLabel ? instance.getString('Label') : instance.getString('Right label text')
const disabled = instance.getEnum('State', {
  'Normal': false,
  'Hovered': false,
  'Active': false,
  'Disabled': true,
})
const lit = (leftLabel || rightLabel) ? JSON.stringify(label) : '"##value"'

const slider = leftLabel
  ? figma.code`imgui::sliderFloat(${lit}, value, minValue, maxValue);`
  : figma.code`imgui::sliderFloat(${lit}, value, minValue, maxValue, /*leftLabel*/ false);`

export default {
  example: disabled
    ? figma.code`ImGui::BeginDisabled(!isEnabled);
${slider}
ImGui::EndDisabled();
imgui::tooltip(reasonDisabled, 0.5f);`
    : slider,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'slider-float',
  metadata: { nestable: true },
}
