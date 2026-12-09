// url=<NAUTILIS_FILE>?node-id=10-58
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::textButton
import figma from 'figma'
const instance = figma.selectedInstance

const label = instance.getString('Label')

export default {
  example: figma.code`if (imgui::textButton(${JSON.stringify(label)})) {
    // ...
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'text-button',
  metadata: { nestable: true },
}
