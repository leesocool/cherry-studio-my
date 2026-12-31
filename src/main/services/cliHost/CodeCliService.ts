// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { BinaryInstallByNameRequest, BinaryRemoveRequest, BinaryRemoveResult } from '@shared/types/binary'
type CliConfigReadFile = { path: string; content: string | null; exists: boolean }
import type { CliConfigTarget } from '@shared/cliConfig'
import type { CodeCliRunInput } from '@shared/ipc/schemas/codeCli'
import type { InputFor } from '@shared/ipc/types'
import type { OperationResult } from '@shared/types/codeTools'
import type { TerminalConfig } from '@shared/types/codeCli'

@Injectable('CodeCliService')
export class CodeCliService extends BaseService {
  installCli(request: BinaryInstallByNameRequest): Promise<void> { return Promise.resolve(undefined as any) }
  removeCli(request: BinaryRemoveRequest): Promise<BinaryRemoveResult> { return Promise.resolve({ status: '' } as any) }
  checkClaudeLogin(signal?: AbortSignal): Promise<boolean> { return Promise.resolve(false as any) }
  getAvailableTerminalsForPlatform(): Promise<TerminalConfig[]> { return Promise.resolve([] as any) }
  readConfig(input: InputFor<'code_cli.read_config'>) { return Promise.resolve({ files: [], preview: undefined } as any) }
  writeConfigFiles(arg0: InputFor<'code_cli.write_config'>): Promise<void> { return Promise.resolve(undefined as any) }
  readConfigFiles(targets: readonly CliConfigTarget[], overrides?: Record<string, string>): Promise<CliConfigReadFile[]> { return Promise.resolve([] as any) }
  run(input: CodeCliRunInput): Promise<OperationResult> { return Promise.resolve({ success: false } as any) }
  openTerminal(input: {
    executable: string
    args: readonly string[]
    env: Record<string, string>
    usesCherryExecutionEnv: boolean
    directory?: string
    terminal?: string
  }): Promise<OperationResult> { return Promise.resolve({ success: false } as any) }
}
