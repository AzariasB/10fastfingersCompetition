import { afterEach, describe, expect, test, vi } from 'vitest'
import { StorageService } from '../src/background/StorageService'
import { DEFAULT_CONFIG, type Config } from '../src/common'

async function load(settings: Partial<Config>) {
  const sync = { get: vi.fn().mockResolvedValue(settings), set: vi.fn() }
  vi.stubGlobal('chrome', { storage: { sync } })
  const storage = new StorageService()
  await storage.init()
  return { storage, sync }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Automatic competition language', () => {
  test('follows the website language for existing settings without rewriting them', async () => {
    const { storage, sync } = await load({ version: 1, websiteLanguage: 'french' })
    expect(storage.creationLanguage).toBe('french')
    expect(sync.set).not.toHaveBeenCalled()

    storage.updateConfig({ websiteLanguage: { newValue: 'italian' } })
    expect(storage.creationLanguage).toBe('italian')
  })

  test('keeps an explicit choice independent of watched and website languages', async () => {
    const { storage } = await load({
      version: 1,
      websiteLanguage: 'french',
      langWatch: ['italian'],
      creationLanguage: 'spanish',
    })
    storage.updateConfig({ websiteLanguage: { newValue: 'german' } })
    expect(storage.creationLanguage).toBe('spanish')
    expect(storage.websiteLanguage).toBe('german')
    expect(storage.langWatch).toEqual(['italian'])

    storage.updateConfig({ creationLanguage: { newValue: 'website' } })
    expect(storage.creationLanguage).toBe('german')
  })

  test('applies live changes and restores the fallback when the key is removed', async () => {
    const { storage, sync } = await load({})
    expect(sync.set).toHaveBeenCalledWith(DEFAULT_CONFIG)
    storage.updateConfig({
      creationLanguage: { newValue: 'chinese simplified' },
      createIfPossible: { newValue: false },
    })
    expect(storage.creationLanguage).toBe('chinese simplified')
    expect(storage.createIfPossible).toBe(false)
    storage.updateConfig({ creationLanguage: { oldValue: 'chinese simplified' } })
    expect(storage.creationLanguage).toBe('english')
    expect(DEFAULT_CONFIG.createIfPossible).toBe(true)
  })
})
