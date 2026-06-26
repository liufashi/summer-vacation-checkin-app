<script setup lang="ts">
import { computed } from 'vue'
import { TOTAL_WORKSHEET_PAGES } from '@/data/worksheets'
import { useAppStore } from '@/stores/app'
import PageHeader from '@/components/PageHeader.vue'
import AppTabBar from '@/components/AppTabBar.vue'

const store = useAppStore()

const mathDone = computed(() => store.taskProgress.math?.done || 0)
const progressPercent = computed(() =>
  Math.round((mathDone.value / TOTAL_WORKSHEET_PAGES) * 100),
)

function openPractice(dayId?: number) {
  const page = dayId ?? Math.min(mathDone.value + 1, TOTAL_WORKSHEET_PAGES)
  uni.navigateTo({ url: `/pages/practice/practice?dayId=${page}` })
}
</script>

<template>
  <view class="page app-shell">
    <PageHeader title="今日打卡" :show-back="false" />

    <view class="tip-bar">
      <text>☀️ 完成今日数学练习即可打卡成功！</text>
    </view>

    <view class="subject-card">
      <view class="subject-card__top">
        <view>
          <text class="subject-card__name">➗ 数学</text>
          <text class="subject-card__progress">
            已完成 {{ mathDone }} / {{ TOTAL_WORKSHEET_PAGES }} 页
          </text>
        </view>
        <view class="subject-card__badge">🔢</view>
      </view>
      <view class="subject-card__bar">
        <view class="subject-card__fill" :style="{ width: `${progressPercent}%` }" />
      </view>
      <button class="subject-card__btn" @tap="openPractice()">去完成练习任务</button>
    </view>

    <AppTabBar />
  </view>
</template>

<style scoped lang="scss">
.page {
  padding: 0 32rpx 180rpx;
}

.tip-bar {
  background: rgba(249, 115, 22, 0.08);
  color: $orange;
  padding: 20rpx 24rpx;
  border-radius: $radius-md;
  font-size: 26rpx;
  font-weight: 700;
  margin-bottom: 20rpx;
}

.subject-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: $card-shadow;
}

.subject-card__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16rpx;
}

.subject-card__name {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
}

.subject-card__progress {
  display: block;
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 8rpx;
}

.subject-card__badge {
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  background: #dbeafe;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
}

.subject-card__bar {
  height: 12rpx;
  background: #f3f4f6;
  border-radius: 999rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}

.subject-card__fill {
  height: 100%;
  border-radius: 999rpx;
  background: #2563eb;
}

.subject-card__btn {
  background: linear-gradient(135deg, #fa7317, #f5ab61);
  color: #fff;
  border: none;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 700;
}
</style>
