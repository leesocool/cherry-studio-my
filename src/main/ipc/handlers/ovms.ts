import { ovmsErrorCodes } from '@shared/ipc/errors/ovms'
import type { ovmsRequestSchemas } from '@shared/ipc/schemas/ovms'
import type { IpcHandlersFor } from '@shared/ipc/types'
import { IpcError } from '@shared/ipc/errors/IpcError'

/**
 * Lite edition removes OVMS (Intel OpenVINO local runtime). Routes are kept only so
 * stale deep links never crash with missing-route errors; all operations report unavailable.
 */
export const ovmsHandlers: IpcHandlersFor<typeof ovmsRequestSchemas> = {
  'ovms.is_supported': async () => false,
  'ovms.install_binary': async () => {
    throw new IpcError(ovmsErrorCodes.OVMS_NOT_AVAILABLE, 'OVMS is disabled in Lite edition')
  },
  'ovms.add_model': async () => {
    throw new IpcError(ovmsErrorCodes.OVMS_NOT_AVAILABLE, 'OVMS is disabled in Lite edition')
  },
  'ovms.cancel_add_model': async () => {},
  'ovms.get_status': async () => 'not-installed',
  'ovms.start': async () => {
    throw new IpcError(ovmsErrorCodes.OVMS_START_FAILED, 'OVMS is disabled in Lite edition')
  },
  'ovms.stop': async () => {}
}
