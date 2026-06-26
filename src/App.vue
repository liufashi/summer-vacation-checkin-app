<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { useAppStore } from '@/stores/app'

onLaunch(() => {
  useAppStore().hydrate()
})
</script>

<style lang="scss">
@import './uni.scss';

page {
  background-color: $bg-cream;
  font-family: 'PingFang SC', 'Helvetica Neue', sans-serif;
  color: $text-primary;
  min-height: 100%;
}

/* iPad 居中内容区 */
.app-shell {
  max-width: 820px;
  margin: 0 auto;
  min-height: 100vh;
}

@media (min-width: 768px) {
  .app-shell {
    padding-left: 24px;
    padding-right: 24px;
  }
}
</style>
