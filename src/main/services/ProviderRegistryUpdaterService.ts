import { app, net } from 'electron'

import {
  type CatalogManifest,
  CatalogManifestSchema,
  isCatalogManifestCompatible,
  LocalRuntimeListSchema,
  LocalModelListSchema,
  ModelListSchema,
  ProviderModelListSchema,
  REGISTRY_SCHEMA_VERSION,
  REMOTE_REGISTRY_FILES,
  type RemoteRegistryFileName
} from '@cherrystudio/provider-registry/node'
import { loggerService } from '@logger'
import { BaseService, Emitter, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'
import { notifyDataApiDataChange } from '@main/data/dataApiDataChange'
import { providerRegistryService } from '@main/data/services/ProviderRegistryService'
import { probeOverrideSnapshot, readActiveOverrideManifest } from '@main/data/services/utils/registryDataPaths'
import { writeProviderRegistrySnapshot } from '@main/services/providerRegistrySnapshot'
import { regionService } from '@main/services/RegionService'
import { generateUserAgent } from '@main/utils/systemInfo'
import type { DataApiDataChangeEffect } from '@shared/data/api/types'

const logger = loggerService.withContext('ProviderRegistryUpdaterService')

// Remote source of the regenerated catalog. Pinned to a stable branch (not a
// moving `main`), under a schema-version dir so a structurally-breaking schema
// change can't reach older clients: an app only ever fetches the `v{N}` its
// bundled schema understands. Zod validation on download is the second line of
// defence, fallback-to-bundled the third. The `x-files/*` branch matches
// x-files/app-upgrade-config so the same GitCode repo mirror serves CN clients.
const REMOTE_BRANCH = 'x-files/provider-registry'
const REMOTE_SUBPATH = `v${REGISTRY_SCHEMA_VERSION}`
export const REGISTRY_URL_GITHUB = `https://raw.githubusercontent.com/CherryHQ/cherry-studio/refs/heads/${REMOTE_BRANCH}/${REMOTE_SUBPATH}`
export const REGISTRY_URL_GITCODE = `https://raw.gitcode.com/CherryHQ/cherry-studio/raw/${encodeURIComponent(REMOTE_BRANCH)}/${REMOTE_SUBPATH}`

/**
 * The network doctor probes the preferred mirror for an update cycle.
 * Unknown egress keeps the updater's historical GitCode fallback.
 */
export const resolveRegistryBaseUrl = async (): Promise<string> =>
  (await regionService.getCountry()).toLowerCase() === 'cn' ? REGISTRY_URL_GITCODE : REGISTRY_URL_GITHUB

const MANIFEST_FILE = 'manifest.json'

// Validators keyed by file — the SAME schemas RegistryLoader validates with on
// read, so an accepted download is guaranteed loadable. Typed structurally
// (only `version` is read here) to sidestep the schemas' distinct outputs.
const SCHEMA_BY_FILE: Record<RemoteRegistryFileName, { parse: (data: unknown) => { version: string } }> = {
  'local-models.json': LocalModelListSchema,
  'local-runtimes.json': LocalRuntimeListSchema,
  'models.json': ModelListSchema,
  'provider-models.json': ProviderModelListSchema
}

const REGISTRY_DATA_CHANGE_EFFECTS = [
  { endpoint: '/models', kind: 'projection' },
  { endpoint: '/models/:uniqueModelId*' },
  { endpoint: '/providers/:providerId/preset' },
  { endpoint: '/providers/:providerId/models:resolve', kind: 'membership' },
  { endpoint: '/providers/:providerId/models/:modelId*/image-generation-support' }
] satisfies DataApiDataChangeEffect[]

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000
// Short delay before the first check, letting boot I/O settle. registerInterval
// only fires after one full interval, so the initial pull is scheduled separately.
const INITIAL_CHECK_DELAY_MS = 30_000

function hasOverrideFallback(): boolean {
  return providerRegistryService.getRegistryFallbacks().some(({ namespace }) => namespace === 'override')
}

interface StagedFile {
  file: RemoteRegistryFileName
  body: string
  version: string
}

/**
 * Downloads remote-safe model metadata from the pinned branch. Provider routing
 * remains bundled because unsigned data must never control credential destinations.
 *
 * Existing model projections hot-reload in mounted renderers. Brand-new catalog
 * models enter SQLite only through the existing explicit provider-model sync;
 * this background service never writes business rows.
 */
@Injectable('ProviderRegistryUpdaterService')
@ServicePhase(Phase.WhenReady)
export class ProviderRegistryUpdaterService extends BaseService {
  private readonly updated = new Emitter<void>()
  readonly onDidUpdate = this.updated.event

  protected onReady(): void {
    // Lite edition: never download remote provider registry updates; use bundled local catalog only.
  }

  public async check(): Promise<void> {}
}
