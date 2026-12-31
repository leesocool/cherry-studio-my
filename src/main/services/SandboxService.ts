// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { SandboxHostSupport, SandboxLimits, SandboxProbe, SandboxSpec } from '@cherrystudio/sandbox/types'

export interface CreateNodeSandboxSpecOptions<C extends 'none' | 'stdio' = 'none'> {
  ownerId: string
  cwd: string
  args: readonly string[]
  channel?: C
  env?: Readonly<Record<string, string>>
  read?: readonly string[]
  write?: readonly string[]
  denyRead?: readonly string[]
  denyWrite?: readonly string[]
  network?: SandboxSpec['network']
  limits?: Partial<SandboxLimits>
}

@Injectable('SandboxService')
export class SandboxService extends BaseService {
  getHostSupport(): SandboxHostSupport { return undefined }
  getTempRoot(): string { return '' }
  probe(spec?: SandboxSpec): Promise<SandboxProbe> { return Promise.resolve(undefined) }
  createNodeSpec<C extends 'none' | 'stdio' = 'none'>(options: CreateNodeSandboxSpecOptions<C>): Promise<SandboxSpec & { channel: C }> { return Promise.resolve(undefined) }
}
