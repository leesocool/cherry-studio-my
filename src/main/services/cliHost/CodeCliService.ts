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
  installCli(request: BinaryInstallByNameRequest): Promise<void> { return Promise.resolve(undefined) }
  removeCli(request: BinaryRemoveRequest): Promise<BinaryRemoveResult> { return Promise.resolve({ status: '' }) }
  checkClaudeLogin(signal?: AbortSignal): Promise<boolean> { return Promise.resolve(false) }
  getAvailableTerminalsForPlatform(): Promise<TerminalConfig[]> { return Promise.resolve([]) }
  readConfig(input: InputFor<'code_cli.read_config'>) { return Promise.resolve({ files: [], preview: undefined }) }
  writeConfigFiles(arg0: InputFor<'code_cli.write_config'>): Promise<void> { return Promise.resolve(undefined) }
  readConfigFiles(targets: readonly CliConfigTarget[], overrides?: Record<string, string>): Promise<CliConfigReadFile[]> { return Promise.resolve([]) }
  run(input: CodeCliRunInput): Promise<OperationResult> { return Promise.resolve({ success: false }) }
  openTerminal(input: {
    executable: string
    args: readonly string[]
    env: Record<string, string>
    usesCherryExecutionEnv: boolean
    directory?: string
    terminal?: string
  }): Promise<OperationResult> { return Promise.resolve({ success: false }) }
}
