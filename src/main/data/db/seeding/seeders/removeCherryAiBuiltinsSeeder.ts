import { and, eq, inArray, like, or } from 'drizzle-orm'

import { agentTable } from '@data/db/schemas/agent'
import { assistantTable } from '@data/db/schemas/assistant'
import { knowledgeBaseTable } from '@data/db/schemas/knowledge'
import { preferenceTable } from '@data/db/schemas/preference'
import { userModelTable } from '@data/db/schemas/userModel'
import { userProviderTable } from '@data/db/schemas/userProvider'
import { CHERRY_CLOUD_PROVIDER_ID, CHERRYAI_PROVIDER_ID } from '@shared/data/presets/cherryai'

import type { DbType, ISeeder } from '../../types'

const MANAGED_CHERRY_PROVIDER_IDS = [CHERRYAI_PROVIDER_ID, CHERRY_CLOUD_PROVIDER_ID]
const MANAGED_MODEL_PREFIXES = ['cherryai::', 'cherryai-subscription::']
const STRING_EMPTY_FALLBACK_KEYS = new Set(['feature.voice.recognition.model_id', 'feature.voice.speech.model_id'])

function isManagedCherryModelRef(value: unknown): value is string {
  return typeof value === 'string' && MANAGED_MODEL_PREFIXES.some((prefix) => value.startsWith(prefix))
}

/**
 * Lite edition removes the built-in CherryAI / Cherry Cloud providers and models
 * (both on fresh installs and when upgrading an older database).
 */
export class RemoveCherryAiBuiltinsSeeder implements ISeeder {
  readonly name = 'removeCherryAiBuiltins'
  readonly description = 'Remove built-in CherryAI and Cherry Cloud providers, models, and default model preferences'
  readonly version = '1'

  run(db: DbType): void {
    db.transaction((tx) => {
      // 1. Reset model preferences pointing at managed Cherry models.
      const prefRows = tx
        .select({ scope: preferenceTable.scope, key: preferenceTable.key, value: preferenceTable.value })
        .from(preferenceTable)
        .all()
      for (const row of prefRows) {
        let nextValue: unknown = row.value
        if (isManagedCherryModelRef(row.value)) {
          nextValue = STRING_EMPTY_FALLBACK_KEYS.has(row.key) ? '' : null
        } else if (Array.isArray(row.value)) {
          const filtered = row.value.filter((item) => !isManagedCherryModelRef(item))
          if (filtered.length !== row.value.length) nextValue = filtered
        }
        if (!Object.is(nextValue, row.value)) {
          tx.update(preferenceTable)
            .set({ value: nextValue })
            .where(and(eq(preferenceTable.scope, row.scope), eq(preferenceTable.key, row.key)))
            .run()
        }
      }

      // 2. Null out references on assistants / agents before deleting model rows.
      tx.update(assistantTable)
        .set({ modelId: null })
        .where(
          or(like(assistantTable.modelId, 'cherryai::%'), like(assistantTable.modelId, 'cherryai-subscription::%'))
        )
        .run()

      tx.update(agentTable)
        .set({ model: null })
        .where(or(like(agentTable.model, 'cherryai::%'), like(agentTable.model, 'cherryai-subscription::%')))
        .run()
      tx.update(agentTable)
        .set({ planModel: null })
        .where(or(like(agentTable.planModel, 'cherryai::%'), like(agentTable.planModel, 'cherryai-subscription::%')))
        .run()
      tx.update(agentTable)
        .set({ smallModel: null })
        .where(or(like(agentTable.smallModel, 'cherryai::%'), like(agentTable.smallModel, 'cherryai-subscription::%')))
        .run()

      // 3. embeddingModelId on knowledge_base has a NO ACTION foreign key (not ON DELETE SET NULL).
      // Clear any managed-model references first so deleting user_model never violates FK constraints.
      const managedModelIds = tx
        .select({ id: userModelTable.id })
        .from(userModelTable)
        .where(inArray(userModelTable.providerId, MANAGED_CHERRY_PROVIDER_IDS))
        .all()
        .map((r) => r.id)

      if (managedModelIds.length > 0) {
        tx.update(knowledgeBaseTable)
          .set({ embeddingModelId: null })
          .where(inArray(knowledgeBaseTable.embeddingModelId, managedModelIds))
          .run()
        tx.update(knowledgeBaseTable)
          .set({ rerankModelId: null })
          .where(inArray(knowledgeBaseTable.rerankModelId, managedModelIds))
          .run()
      }

      // 4. Remove models then providers (remaining FKs have ON DELETE SET NULL / CASCADE).
      tx.delete(userModelTable).where(inArray(userModelTable.providerId, MANAGED_CHERRY_PROVIDER_IDS)).run()
      tx.delete(userProviderTable)
        .where(inArray(userProviderTable.providerId, MANAGED_CHERRY_PROVIDER_IDS))
        .run()
    })
  }
}
