// url=<NAUTILIS_FILE>?node-id=10-77
// source=Ili/Src/dv/apps/desktop/nautilis/ui/TooltipToaster.h
// component=ui::TooltipToaster
import figma from 'figma'
const instance = figma.selectedInstance

const message = instance.getString('Message')
const level = instance.getEnum('Level', {
  'Info': 'Info',
  'Success': 'Success',
  'Warning': 'Warning',
  'Error': 'Error',
})

export default {
  example: figma.code`// Quiet confirmation at the cursor for 2 s; never for anything the user must act on.
TooltipToaster::setInfo(TooltipToastInfo{
    .m_tooltipToastMessage = ${JSON.stringify(message)},
    .m_level = TooltipToastInfo::Level::${level},
});`,
  imports: ['#include "dv/apps/desktop/nautilis/ui/TooltipToaster.h"'],
  id: 'tooltip-toast',
  metadata: { nestable: true },
}
