import { app } from 'electron'

/**
 * Lite edition: no external IP geolocation requests (no ipinfo.io / ip2location / internetdata).
 * Infers region locally from system timezone / locale country code.
 */
const MAINLAND_TIME_ZONES = new Set([
  'Asia/Shanghai',
  'Asia/Chongqing',
  'Asia/Chungking',
  'Asia/Harbin',
  'Asia/Kashgar',
  'Asia/Urumqi',
  'PRC'
])

function inferLocalCountry(): string {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (MAINLAND_TIME_ZONES.has(tz)) return 'CN'
  const country = app.getLocaleCountryCode()
  if (country) return country
  return 'CN'
}

class RegionService {
  async getCountry(signal?: AbortSignal): Promise<string> {
    signal?.throwIfAborted()
    return inferLocalCountry()
  }

  async detectIsInChina(signal?: AbortSignal): Promise<boolean> {
    return (await this.getCountry(signal)).toLowerCase() === 'cn'
  }

  async isInChina(signal?: AbortSignal): Promise<boolean> {
    try {
      return await this.detectIsInChina(signal)
    } catch {
      signal?.throwIfAborted()
      return false
    }
  }

  getCachedCountry(): string | null {
    return inferLocalCountry()
  }
}

export const regionService = new RegionService()
