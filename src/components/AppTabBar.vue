<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'

const tabs = [
  { path: '/pages/index/index', text: '首页', icon: '🏠' },
  { path: '/pages/checkin/checkin', text: '打卡', icon: '✓' },
  { path: '/pages/progress/progress', text: '进度', icon: '📊' },
  { path: '/pages/profile/profile', text: '我的', icon: '👤' },
]

const current = ref(0)

onShow(() => {
  const pages = getCurrentPages()
  const route = '/' + (pages[pages.length - 1]?.route || '')
  const idx = tabs.findIndex((t) => t.path === route)
  if (idx >= 0) current.value = idx
})

function switchTab(index: number) {
  if (index === current.value) return
  uni.reLaunch({ url: tabs[index].path })
}
</script>

<template>
  <view class="tabbar">
    <view class="tabbar__pill">
      <view
        v-for="(tab, i) in tabs"
        :key="tab.path"
        class="tabbar__item"
        :class="{ active: current === i }"
        @tap="switchTab(i)"
      >
        <text class="tabbar__icon">{{ tab.icon }}</text>
        <text class="tabbar__text">{{ tab.text }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12rpx 24rpx calc(12rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, transparent, $bg-cream 30%);
  z-index: 100;
}

.tabbar__pill {
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  background: #fff;
  border: 2rpx solid #fed7aa;
  border-radius: 999rpx;
  padding: 8rpx;
  box-shadow: $card-shadow;
}

.tabbar__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12rpx 0;
  border-radius: 999rpx;
  color: $text-muted;
}

.tabbar__item.active {
  background: $orange;
  color: #fff;
}

.tabbar__icon {
  font-size: 28rpx;
  line-height: 1.2;
}

.tabbar__text {
  font-size: 20rpx;
  font-weight: 700;
  margin-top: 4rpx;
}
</style>
