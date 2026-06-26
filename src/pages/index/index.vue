<script setup lang="ts">
import { computed } from 'vue'
import { TOTAL_WORKSHEET_PAGES } from '@/data/worksheets'
import { useAppStore } from '@/stores/app'
import PageHeader from '@/components/PageHeader.vue'
import AppTabBar from '@/components/AppTabBar.vue'
import { formatToday, greeting } from '@/utils/date'

const store = useAppStore()
const today = formatToday()

const mathDone = computed(() => store.taskProgress.math?.done || 0)
const mathTotal = TOTAL_WORKSHEET_PAGES

function openPractice(dayId?: number) {
  const page = dayId ?? Math.min(mathDone.value + 1, mathTotal)
  uni.navigateTo({ url: `/pages/practice/practice?dayId=${page}` })
}

function goCheckin() {
  uni.reLaunch({ url: '/pages/checkin/checkin' })
}
</script>

<template>
  <view class="page app-shell">
    <PageHeader :title="greeting()">
      <template #subtitle>
        <text class="sub">{{ today }}</text>
      </template>
    </PageHeader>

    <view class="streak-card">
      <view>
        <text class="streak-card__label">🔥 连续打卡</text>
        <text class="streak-card__num">{{ store.streak }} 天</text>
        <text class="streak-card__tip">太棒了！继续保持！</text>
      </view>
      <text class="streak-card__emoji">🔥</text>
    </view>

    <view class="section-head">
      <text class="section-head__title">📋 今日打卡任务</text>
      <text class="section-head__link" @tap="goCheckin">查看详情</text>
    </view>

    <view class="task-card" @tap="openPractice()">
      <view class="task-card__icon">🔢</view>
      <view class="task-card__body">
        <text class="task-card__title">数学暑假作业</text>
        <text class="task-card__desc">五升六 · 共 {{ mathTotal }} 页 · 已完成 {{ mathDone }} 页</text>
      </view>
      <view v-if="mathDone >= mathTotal" class="task-card__done">✓</view>
      <text v-else class="task-card__arrow">›</text>
    </view>

    <AppTabBar />
  </view>
</template>

<style scoped lang="scss">
.page {
  padding: 0 32rpx 180rpx;
}

.sub {
  display: block;
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 4rpx;
}

.streak-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 32rpx;
  border-radius: $radius-lg;
  background: linear-gradient(135deg, #fa7317, #f5ab61);
  color: #fff;
  margin-bottom: 24rpx;
  box-shadow: 0 12rpx 32rpx rgba(250, 115, 22, 0.25);
}

.streak-card__label {
  display: block;
  font-size: 24rpx;
  opacity: 0.9;
}

.streak-card__num {
  display: block;
  font-size: 56rpx;
  font-weight: 800;
  margin: 8rpx 0;
}

.streak-card__tip {
  font-size: 22rpx;
  opacity: 0.85;
}

.streak-card__emoji {
  font-size: 64rpx;
  opacity: 0.85;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.section-head__title {
  font-size: 32rpx;
  font-weight: 800;
}

.section-head__link {
  font-size: 24rpx;
  color: $orange;
  font-weight: 700;
}

.task-card {
  display: flex;
  align-items: center;
  gap: 20rpx;
  background: #fff;
  border-radius: $radius-md;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: $card-shadow;
}

.task-card__icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #dcfce7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
}

.task-card__body {
  flex: 1;
}

.task-card__title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
}

.task-card__desc {
  display: block;
  font-size: 22rpx;
  color: $text-secondary;
  margin-top: 6rpx;
}

.task-card__done {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: $green;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-card__arrow {
  color: $orange;
  font-size: 40rpx;
}
</style>
