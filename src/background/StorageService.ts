/*
 * The MIT License
 *
 * Copyright 2023 AzariasB.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

import { type Config, OpenOption, DEFAULT_CONFIG } from '../common/common'
import type { ValidLanguage } from '@/common'

/**
 * Service used to interface with chrome sync storage
 * has the default configuration saved when none is found
 * will merge this default configu with anything that's already
 * saved
 * Has a direct accessor for each config element
 */
export class StorageService {
  private config: Config = { ...DEFAULT_CONFIG }

  public async init(): Promise<void> {
    const items = await this.getConfig()
    this.config = { ...DEFAULT_CONFIG, ...items }
    if (!items?.version) await this.saveConfig(this.config)
  }

  /**
   * Retrieves the config in the sync memory
   */
  private async getConfig(): Promise<Config> {
    return (await chrome.storage.sync.get()) as Config
  }

  /**
   * Saves the config in the sync storage
   */
  private async saveConfig(item: Config): Promise<Config> {
    await chrome.storage.sync.set(item)
    return item
  }

  /** Apply sync changes, restoring defaults for removed keys. */
  public updateConfig(changes: Record<string, chrome.storage.StorageChange>) {
    for (const key of Object.keys(DEFAULT_CONFIG) as (keyof Config)[]) {
      const change = changes[key]
      if (change) Object.assign(this.config, { [key]: change.newValue ?? DEFAULT_CONFIG[key] })
    }
  }

  /**
   * Accessor for each config element
   */

  public get checkTimeout(): number {
    return this.config.checkTimeout
  }

  public get langWatch(): ValidLanguage[] {
    return this.config.langWatch
  }

  public get openOption(): OpenOption {
    return this.config.openOption
  }

  public get notifyOnCreation(): boolean {
    return this.config.notifyOnCreation
  }

  public get websiteLanguage(): ValidLanguage {
    return this.config.websiteLanguage
  }

  public get creationLanguage(): ValidLanguage {
    const language = this.config.creationLanguage
    return language === 'website' ? this.websiteLanguage : language
  }

  public get createIfPossible(): boolean {
    return this.config.createIfPossible
  }
}
