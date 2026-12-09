// url=<NAUTILIS_FILE>?node-id=10-89
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::showCopyableProperty
import figma from 'figma'
const instance = figma.selectedInstance

const label = instance.getString('Label')
const value = instance.getString('Value')

export default {
  example: figma.code`// Read-only label/value row; clicking the value copies it and shows a "Copied" toast.
imgui::showCopyableProperty(${JSON.stringify(label)}, value.c_str()); // e.g. ${JSON.stringify(value)}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'copyable-property',
  metadata: { nestable: true },
}
