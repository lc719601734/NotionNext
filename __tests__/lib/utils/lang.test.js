import {
  getMatchingLanguagePrefix,
  getRedirectLanguagePrefix
} from '@/lib/utils/lang'

describe('getMatchingLanguagePrefix', () => {
  const pageIds = 'default-page,en:english-page,zh:chinese-page'

  it('matches a browser language with a region to its path prefix', () => {
    expect(getMatchingLanguagePrefix('en-US', pageIds)).toBe('en')
    expect(getMatchingLanguagePrefix('zh-CN', pageIds)).toBe('zh')
  })

  it('matches case-insensitively and returns an empty string when unavailable', () => {
    expect(getMatchingLanguagePrefix('EN_us', pageIds)).toBe('en')
    expect(getMatchingLanguagePrefix('fr-FR', pageIds)).toBe('')
  })
})

describe('getRedirectLanguagePrefix', () => {
  const pageIds = 'default-page,en:english-page'

  it('redirects matched browser languages to their prefix', () => {
    expect(getRedirectLanguagePrefix('en-US', pageIds)).toBe('en')
  })

  it('keeps Chinese browsers on the default homepage', () => {
    expect(getRedirectLanguagePrefix('zh-CN', pageIds)).toBe('')
  })

  it('falls back to English for other non-Chinese browsers', () => {
    expect(getRedirectLanguagePrefix('de-DE', pageIds)).toBe('en')
    expect(getRedirectLanguagePrefix('ja-JP', pageIds)).toBe('en')
    expect(getRedirectLanguagePrefix('ru-RU', pageIds)).toBe('en')
  })

  it('does not override an explicit language query parameter', () => {
    expect(getRedirectLanguagePrefix('zh', pageIds, true)).toBe('')
  })
})
