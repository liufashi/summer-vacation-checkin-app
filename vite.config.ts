import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// GitHub Pages 项目站：https://liufashi.github.io/summer-vacation-checkin-app/
const repoBase = '/summer-vacation-checkin-app/'

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? repoBase : '/',
  plugins: [uni()],
})
