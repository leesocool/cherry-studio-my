import type { SettingsSearchEntry } from '../settingsSearch/types'

export const route = '/settings/model'

export const entries: SettingsSearchEntry[] = [
  {
    anchorId: 'default-assistant-model',
    titleKey: 'settings.models.default_assistant_model',
    groupKey: 'settings.model',
    descriptionKey: 'settings.models.default_assistant_model_description'
  },
  {
    anchorId: 'quick-model',
    titleKey: 'settings.models.quick_model.label',
    groupKey: 'settings.model',
    descriptionKey: 'settings.models.quick_model.description'
  },
  {
    anchorId: 'translate-model',
    titleKey: 'settings.models.translate_model',
    groupKey: 'settings.model',
    descriptionKey: 'settings.models.translate_model_description'
  }
]
