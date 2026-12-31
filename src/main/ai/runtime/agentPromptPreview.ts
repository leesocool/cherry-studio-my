import { application } from '@application'
import { modelService } from '@main/data/services/ModelService'
import { replacePromptVariables } from '@main/utils/prompt'
import type {
  AgentPromptInstructionsDraft,
  AgentSystemPromptDraft,
  AgentSystemPromptPreview
} from '@shared/ipc/schemas/agent'

/** Lite edition: local agent runtimes are removed, so preview only resolves instructions. */
export function resolveAgentPromptInstructions({
  instructions,
  modelId
}: AgentPromptInstructionsDraft): string {
  const modelName = modelId
    ? modelService.getNamesByUniqueIdsTx(application.get('DbService').getDb(), [modelId]).get(modelId)
    : undefined
  return replacePromptVariables(instructions, modelName)
}

export async function previewAgentSystemPrompt(draft: AgentSystemPromptDraft): Promise<AgentSystemPromptPreview> {
  const text = draft.instructions ? resolveAgentPromptInstructions(draft) : ''
  return {
    blocks: text ? [{ key: 'instructions', kind: 'instructions', text }] : []
  }
}
