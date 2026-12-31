import * as z from 'zod'

export const DATA_PANEL_KEYS = [
  'data',
  'local_backup',
  'import_settings',
  'export_menu',
  'markdown_export'
] as const

export type DataPanelKey = (typeof DATA_PANEL_KEYS)[number]

export const DEFAULT_DATA_PANEL: DataPanelKey = 'data'

export const dataPanelSearchSchema = z.object({
  panel: z.enum(DATA_PANEL_KEYS).optional().catch(undefined)
})
