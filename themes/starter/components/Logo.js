/* eslint-disable @next/next/no-img-element */
/* eslint-disable @next/next/no-html-link-for-pages */
import LazyImage from '@/components/LazyImage'
import { starterConfig } from '../config'
import { useGlobal } from '@/lib/global'
import throttle from 'lodash.throttle'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

/**
 * 站点图标
 * @returns
 */
export const Logo = props => {
  const { white, NOTION_CONFIG } = props
  const router = useRouter()
  const logoWhite = starterConfig('STARTER_LOGO_WHITE')
  const logoNormal = starterConfig('STARTER_LOGO')
  const footerLogo = starterConfig('STARTER_FOOTER_LOGO')
  const siteTitle = starterConfig('TITLE')
  const { isDarkMode } = useGlobal()
  const [logo, setLogo] = useState(logoWhite)
  const [logoTextColor, setLogoTextColor] = useState('text-white')

  useEffect(() => {
    // 滚动监听
    const throttleMs = 200
    const navBarScrollListener = throttle(() => {
      const scrollY = window.scrollY
      // 何时显示浅色或白底的logo
      const homePageNavBar = router.route === '/' && scrollY < 10 // 在首页并且视窗在页面顶部

      if (white || isDarkMode || homePageNavBar) {
        setLogo(logoWhite)
        setLogoTextColor('text-white')
      } else {
        setLogo(logoNormal)
        setLogoTextColor('text-black')
      }
    }, throttleMs)

    navBarScrollListener()
    window.addEventListener('scroll', navBarScrollListener, { passive: true })
    return () => {
      window.removeEventListener('scroll', navBarScrollListener)
    }
  }, [isDarkMode, router])

  const displayLogo = props.footer && footerLogo ? footerLogo : logo
  const logoHeightClass = props.footer
    ? 'max-h-9 sm:max-h-10'
    : 'max-h-7 sm:max-h-8'

  return (
    <div
      className={`${props.footer ? 'w-auto' : 'w-60'} max-w-full px-4`}>
      <div className='navbar-logo flex items-center w-full py-5 cursor-pointer'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {displayLogo && (
          <LazyImage
            priority
            onClick={() => {
              router.push('/')
            }}
            src={displayLogo}
            alt={siteTitle || 'PaisoTech'}
            className={`header-logo mr-0 h-auto w-auto max-w-full ${logoHeightClass}`}
          />
        )}
        {/* 未配置图片时才展示文字 Logo，避免与完整字标重复 */}
        {!displayLogo && (
          <span
            onClick={() => {
              router.push('/')
            }}
            className={`${logoTextColor} logo dark:text-white py-1.5 header-logo-text whitespace-nowrap text-2xl font-semibold`}>
            {siteTitle}
          </span>
        )}
      </div>
    </div>
  )
}
