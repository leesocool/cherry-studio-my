// Lite edition stub: implementation removed; class kept for DI / type contracts only.
import { BaseService, Injectable } from '@main/core/lifecycle'
import type { HermesDashboardStatus } from '@shared/ipc/schemas/hermesDashboard'

@Injectable('HermesDashboardService')
export class HermesDashboardService extends BaseService {
  getStatus(): { status: HermesDashboardStatus; url?: string } { return ({ status: '', url: '' }) as any }
  isRunning(): boolean { return (false) as any }
  writeConfigFiles<T>(write: () => Promise<T>): Promise<T> { return Promise.resolve(undefined as any as any) }
}
