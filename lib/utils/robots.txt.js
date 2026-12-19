import fs from 'fs'

export function generateRobotsTxt(props) {
  const { siteInfo } = props
  const LINK = siteInfo?.link || ''
  // LINK 可能带语言前缀（例如 https://www.example.com/en），robots.txt 需要使用站点根域名
  let origin = LINK
  try {
    origin = new URL(LINK).origin
  } catch (error) {
    origin = String(LINK)
      .replace(/\/(en|zh|zh-cn|zh-tw|ja|fr|tr|tr-tr)(\/)?$/i, '')
      .replace(/\/+$/, '')
  }
  // 统一使用 https 作为网页索引地址（本地调试环境除外）
  if (/^http:\/\/(?!localhost|127\.0\.0\.1)/i.test(origin)) {
    origin = origin.replace(/^http:\/\//i, 'https://')
  }
  const content = `# *
User-agent: *
Allow: /

# Host
Host: ${origin}

# Sitemaps
Sitemap: ${origin}/sitemap.xml
`
  try {
    fs.mkdirSync('./public', { recursive: true })
    fs.writeFileSync('./public/robots.txt', content)
  } catch (error) {
    // 在vercel运行环境是只读的，这里会报错；
    // 但在vercel编译阶段、或VPS等其他平台这行代码会成功执行
  }
}
