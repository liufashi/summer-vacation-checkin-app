<script setup lang="ts">
defineProps<{
  title: string
  showBack?: boolean
}>()

function goBack() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="page-header">
    <view v-if="showBack" class="page-header__back" @tap="goBack">
      <text>‹</text>
    </view>
    <view class="page-header__main">
      <text class="page-header__title">{{ title }}</text>
      <slot name="subtitle" />
    </view>
    <view class="page-header__right">
      <slot name="right" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.page-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx 0 16rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
}

.page-header__back {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: #fff;
  box-shadow: $card-shadow;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  color: $orange;
  flex-shrink: 0;
}

.page-header__main {
  flex: 1;
  min-width: 0;
}

.page-header__title {
  font-size: 40rpx;
  font-weight: 800;
  color: $text-primary;
}

.page-header__right {
  flex-shrink: 0;
}
</style>
