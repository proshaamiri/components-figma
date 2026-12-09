// url=<NAUTILIS_FILE>?node-id=7-127
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::dragFloatLeftLabel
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

const drag = leftLabel
  ? figma.code`imgui::dragFloatLeftLabel(${lit}, &value, speed, minValue, maxValue);`
  : figma.code`ImGui::DragFloat(${lit}, &value, speed, minValue, maxValue);`

export default {
  example: disabled
    ? figma.code`ImGui::BeginDisabled(!isEnabled);
${drag}
ImGui::EndDisabled();
imgui::tooltip(reasonDisabled, 0.5f);`
    : drag,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'drag-float',
  metadata: { nestable: true },
}
