import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  request: vi.fn(),
  search: {} as Record<string, unknown>,
  showDoctor: vi.fn()
}))

vi.mock('@renderer/components/doctor', () => ({
  DoctorPopup: { show: (...args: unknown[]) => mocks.showDoctor(...args) }
}))

vi.mock('@renderer/ipc', () => ({
  ipcApi: { request: mocks.request }
}))

vi.mock('@tanstack/react-router', () => ({
  useLocation: () => ({ pathname: '/settings/about' }),
  useNavigate: () => mocks.navigate,
  useSearch: () => mocks.search
}))

vi.mock('@renderer/hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'light' })
}))

import { AboutSettings } from '..'

beforeEach(() => {
  vi.clearAllMocks()
  mocks.search = {}
  mocks.request.mockImplementation(async (route: string) => {
    if (route === 'app.get_info') return { isPortable: false, version: '2.2.12' }
    return undefined
  })
})

afterEach(() => {
  cleanup()
})

describe('AboutSettings Lite page', () => {
  it('renders only version info and GitHub Releases download (no Help group or Feedback)', async () => {
    render(<AboutSettings />)
    await screen.findByText('v2.2.12')
    expect(screen.getByText('Cherry Studio Lite')).toBeVisible()
    expect(screen.getByText('下载与安装')).toBeVisible()
    expect(screen.queryByText('common.help')).not.toBeInTheDocument()
    expect(screen.queryByText('settings.about.feedback.button')).not.toBeInTheDocument()
    expect(screen.queryByText('settings.doctor.title')).not.toBeInTheDocument()
  })

  it('opens GitHub Releases for manual download', async () => {
    const user = userEvent.setup()
    render(<AboutSettings />)
    const btn = screen.getByRole('button', { name: /GitHub Releases/ })
    await user.click(btn)
    expect(mocks.request).toHaveBeenCalledWith(
      'system.shell.open_external_website',
      'https://github.com/leesocool/cherry-studio-my/releases'
    )
  })

  it('still handles native menu doctor deep link without rendering help rows', async () => {
    mocks.search = { doctor: 'checks' }
    render(<AboutSettings />)
    await waitFor(() =>
      expect(mocks.showDoctor).toHaveBeenCalledWith({ initialPanel: 'checks', settingsLayout: true })
    )
    expect(mocks.navigate).toHaveBeenCalled()
    expect(screen.queryByText('settings.doctor.title')).not.toBeInTheDocument()
  })
})
