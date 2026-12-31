import type { ComponentType, RefObject } from 'react'

import { lazy } from 'react'

import type { BasicPreviewHandles, BasicPreviewProps } from '@renderer/components/Preview/types'

type SpecialViewProps = BasicPreviewProps & { ref?: RefObject<BasicPreviewHandles | null> }

export interface SpecialViewDefinition {
  component: ComponentType<SpecialViewProps>
  supportsImageActions: boolean
}

/**
 * Lite edition keeps only lightweight formula/vector previews (LaTeX, SVG).
 * Mermaid / PlantUML / Graphviz / ECharts WASM/diagram renderers are removed.
 */
export const SPECIAL_VIEW_COMPONENTS = {
  latex: {
    component: lazy(() => import('@renderer/components/Preview/LatexPreview')),
    supportsImageActions: false
  },
  svg: {
    component: lazy<ComponentType<SpecialViewProps>>(() => import('@renderer/components/Preview/SvgPreview')),
    supportsImageActions: true
  }
} satisfies Record<string, SpecialViewDefinition>

export const SPECIAL_VIEWS = Object.keys(SPECIAL_VIEW_COMPONENTS)

export const MAX_COLLAPSED_CODE_HEIGHT = 350
