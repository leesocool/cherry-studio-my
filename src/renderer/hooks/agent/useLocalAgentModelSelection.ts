import { useTranslation } from 'react-i18next'

import { CURSOR_AUTO_MODEL_ID, cursorPreset, resolveCursorModelId } from '../../../shared/agentRuntimeLite/cursor/cli.ts'
import { useUpdateAgent } from '@renderer/hooks/agent/useAgent'
import { getModelDisplayCapabilityTags, type ModelDisplayTag } from '@renderer/utils/model'
import type { LocalAgentConfiguration, LocalAgentModelCatalog } from '@shared/ai/localAgent'
import { getLocalAgentModelStorage } from '@shared/ai/localAgentModel'
import type { AgentEntity } from '@shared/data/types/agent'

export type LocalAgentModelOption = LocalAgentModelCatalog['models'][number] & {
  group?: string
  providerId?: string
  apiModelId?: string
  source?: 'native' | 'gateway'
  tags?: readonly ModelDisplayTag[]
  restriction?: string
}

export type LocalAgentModelSourceRestrictions = Partial<Record<'native' | 'gateway', string>>

export function useLocalAgentModelSelection(
  config: LocalAgentConfiguration | undefined,
  nativeModels: LocalAgentModelCatalog['models'],
  _activeNativeModelId?: string
) {
  const { t } = useTranslation()
  const { updateNativeModel } = useUpdateAgent()
  const storage = getLocalAgentModelStorage(config?.presetId)
  const native = storage?.type === 'cli' ? storage : undefined
  const isCursor = config?.presetId === cursorPreset.id
  const followCliLabel = isCursor
    ? undefined
    : t(native?.nativeSelection === 'agent' ? 'local_agents.follow_native_model_config' : 'local_agents.follow_cli')
  // Unified Gateway is removed in Lite edition, so only native model sources are selectable.
  const sourceRestrictions: LocalAgentModelSourceRestrictions = {
    native: storage?.type === 'agent' || native ? undefined : t('local_agents.global_model_unavailable'),
    gateway: t('local_agents.model_sources.gateway_not_integrated')
  }
  const nativeModel = isCursor ? resolveCursorModelId(config?.nativeModel) : config?.nativeModel
  const cursorAuto = isCursor
    ? nativeModels.find((model) => resolveCursorModelId(model.id) === CURSOR_AUTO_MODEL_ID)
    : undefined
  const options: LocalAgentModelOption[] = nativeModels
    .filter((model) => !isCursor || resolveCursorModelId(model.id) !== CURSOR_AUTO_MODEL_ID)
    .map((model) => {
      const tags: ModelDisplayTag[] = model.registryModel ? getModelDisplayCapabilityTags(model.registryModel) : []
      if (/free/i.test(`${model.id} ${model.name}`)) tags.push('free')
      return { ...model, source: 'native' as const, tags }
    })
  if (isCursor) {
    options.unshift({
      ...cursorAuto,
      id: CURSOR_AUTO_MODEL_ID,
      name: t('local_agents.cursor_auto_model'),
      source: 'native'
    })
  }
  const select = async (agent: AgentEntity, id?: string) => {
    if (isCursor && id === CURSOR_AUTO_MODEL_ID) return updateNativeModel(agent.id)
    if (!storage) throw new Error(t('local_agents.global_model_unavailable'))
    if (id && !nativeModels.some((model) => model.id === id)) throw new Error(t('local_agents.models_unavailable'))
    return updateNativeModel(agent.id, id)
  }
  return {
    models: options,
    value: nativeModel,
    followCliLabel,
    select,
    sourceRestrictions,
    activeGatewayModel: false,
    gatewayLoading: false
  }
}
