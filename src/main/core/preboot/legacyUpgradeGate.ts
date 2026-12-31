import path from 'node:path'

import { app } from 'electron'

import { application } from '@application'
import { findLegacyUpgradeProfile, restoreInterruptedPortableTraySetting } from '@data/migration/legacyUpgrade'
import { loggerService } from '@logger'
import { isPortable } from '@main/core/platform'
import { bootConfigService } from '@main/data/bootConfig'

import { getNormalizedExecutablePath } from './userDataLocation'

const logger = loggerService.withContext('LegacyUpgradeGate')

/**
 * Lite edition disables bridge-based upgrades (electron-updater and downloaded
 * official installers). Only local portable-tray cleanup and backup profile recovery remain.
 */
export async function runLegacyUpgradeGate(): Promise<'handled' | 'skipped'> {
  try {
    if (app.isPackaged && process.platform === 'win32' && isPortable) {
      const executable = application.getPath('app.portable_executable')
      if (
        executable &&
        restoreInterruptedPortableTraySetting(executable, path.join(path.dirname(executable), 'data')) === 'busy'
      ) {
        application.quit()
        return 'handled'
      }
    }
    const profile = findLegacyUpgradeProfile()
    if (!profile) return 'skipped'
    if (profile.kind === 'recover') {
      const previous = bootConfigService.get('app.user_data_path')
      bootConfigService.set('app.user_data_path', { ...previous, [getNormalizedExecutablePath()]: profile.path })
      try {
        bootConfigService.persist()
      } catch (error) {
        bootConfigService.set('app.user_data_path', previous)
        throw error
      }
      application.relaunch()
      return 'handled'
    }
    logger.info('Ignoring legacy bridge upgrade profile in Lite edition')
    return 'skipped'
  } catch (error) {
    logger.error('Legacy upgrade gate failed; continuing startup', error as Error)
    return 'skipped'
  }
}
