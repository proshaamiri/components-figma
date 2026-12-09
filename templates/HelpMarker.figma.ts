// url=<NAUTILIS_FILE>?node-id=10-67
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::helpMarker
import figma from 'figma'
const instance = figma.selectedInstance

// Open is hover state; the marker opens its own tooltip, wrapped at ~35 characters x font size.
const helpText = instance.getString('Help text')

export default {
  example: figma.code`ImGui::SameLine(); // after the control it explains
imgui::helpMarker(${JSON.stringify(helpText)});`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'help-marker',
  metadata: { nestable: true },
}
