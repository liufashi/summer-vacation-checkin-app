<script setup lang="ts">
import { computed } from 'vue'
import { TOTAL_WORKSHEET_PAGES, getWorksheet } from '@/data/worksheets'
import { useAppStore } from '@/stores/app'
import PageHeader from '@/components/PageHeader.vue'
import AppTabBar from '@/components/AppTabBar.vue'

const store = useAppStore()
const weekBars = [60, 100, 72, 88, 40]
const weekLabels = ['一', '二', '三', '四', '五']

const pages = computed(() =>
  Array.from({ length: TOTAL_WORKSHEET_PAGES }, (_, i) => {
    const dayId = i + 1
    return { dayId, status: getPageStatus(dayId) }
  }),
)

const doneCount = computed(() => store.completedDays.length)
const draftCount = computed(() => pages.value.filter((p) => p.status === 'draft').length)

type PageStatus = 'done' | 'draft' | 'empty'

function getPageStatus(dayId: number): PageStatus {
  if (store.completedDaySet.has(dayId)) return 'done'
  const sheet = getWorksheet(dayId)
  if (!sheet) return 'empty'
  const hasContent = sheet.answerFieldIds.some((id) => {
    const a = store.getAnswer(id)
    return !!a.text?.trim() || !!a.handwritingDataUrl
  })
  return hasContent ? 'draft' : 'empty'
}

function openPractice(dayId: number) {
  uni.navigateTo({ url: `/pages/practice/practice?dayId=${dayId}` })
}
</script>

<template>
  <view class="page app-shell">
    <PageHeader title="打卡进度" :show-back="false" />

    <view class="stats">
      <view class="stat-card">
        <text class="stat-card__num orange">{{ store.totalCheckins }}</text>
        <text class="stat-card__label">累计打卡</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__num green">{{ store.attendanceRate }}%</text>
        <text class="stat-card__label">完成率</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__num blue">{{ store.badgeCount }}</text>
        <text class="stat-card__label">获得徽章</text>
      </view>
    </view>

    <view class="record-card">
      <view class="record-card__head">
        <text class="record-card__title">📚 练习记录</text>
        <text class="record-card__sub">已提交 {{ doneCount }} 页 · 草稿 {{ draftCount }} 页</text>
      </view>

      <view v-if="doneCount === 0 && draftCount === 0" class="record-empty">
        <text class="record-empty__text">还没有练习记录，去首页开始第一页吧</text>
      </view>

      <view class="record-grid">
        <view
          v-for="item in pages"
          :key="item.dayId"
          class="record-cell"
          :class="item.status"
          @tap="openPractice(item.dayId)"
        >
          <text class="record-cell__num">{{ item.dayId }}</text>
          <text v-if="item.status === 'done'" class="record-cell__mark">✓</text>
          <text v-else-if="item.status === 'draft'" class="record-cell__dot">·</text>
        </view>
      </view>

      <view class="record-legend">
        <view class="record-legend__item"><view class="record-legend__box done" /><text>已提交</text></view>
        <view class="record-legend__item"><view class="record-legend__box draft" /><text>有草稿</text></view>
        <view class="record-legend__item"><view class="record-legend__box empty" /><text>未开始</text></view>
      </view>
    </view>

    <view class="chart-card">
      <text class="chart-card__title">📊 本周打卡趋势</text>
      <view class="chart">
        <view v-for="(h, i) in weekBars" :key="i" class="chart__col">
          <view class="chart__bar" :style="{ height: h + '%', opacity: i === 4 ? 0.35 : 1 }" />
          <text class="chart__label">{{ weekLabels[i] }}</text>
        </view>
      </view>
    </view>

    <AppTabBar />
  </view>
</template>

<style scoped lang="scss">
.page {
  padding: 0 32rpx 180rpx;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.stat-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 24rpx 12rpx;
  text-align: center;
  box-shadow: $card-shadow;
}

.stat-card__num {
  display: block;
  font-size: 48rpx;
  font-weight: 800;
}

.stat-card__num.orange { color: $orange; }
.stat-card__num.green { color: $green; }
.stat-card__num.blue { color: $blue; }

.stat-card__label {
  font-size: 22rpx;
  color: $text-secondary;
  margin-top: 8rpx;
}

.record-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: $card-shadow;
}

.record-card__head {
  margin-bottom: 20rpx;
}

.record-card__title {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
}

.record-card__sub {
  display: block;
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 6rpx;
}

.record-empty {
  padding: 24rpx 0 8rpx;
  text-align: center;
}

.record-empty__text {
  font-size: 26rpx;
  color: $text-muted;
}

.record-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12rpx;
}

@media (min-width: 768px) {
  .record-grid {
    grid-template-columns: repeat(10, 1fr);
  }
}

.record-cell {
  position: relative;
  aspect-ratio: 1;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #f3f4f6;
  background: #fafafa;
}

.record-cell.done {
  background: #fff7ed;
  border-color: #fdba74;
}

.record-cell.draft {
  background: #eff6ff;
  border-color: #93c5fd;
}

.record-cell__num {
  font-size: 28rpx;
  font-weight: 800;
  color: $text-primary;
}

.record-cell.done .record-cell__num {
  color: $orange-dark;
}

.record-cell__mark {
  position: absolute;
  right: 6rpx;
  top: 2rpx;
  font-size: 20rpx;
  color: $green;
  font-weight: 800;
}

.record-cell__dot {
  position: absolute;
  right: 8rpx;
  top: 0;
  font-size: 36rpx;
  line-height: 1;
  color: $blue;
  font-weight: 800;
}

.record-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-top: 20rpx;
  padding-top: 16rpx;
  border-top: 2rpx solid #f3f4f6;
}

.record-legend__item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 22rpx;
  color: $text-secondary;
}

.record-legend__box {
  width: 24rpx;
  height: 24rpx;
  border-radius: 6rpx;
  border: 2rpx solid #f3f4f6;
  background: #fafafa;
}

.record-legend__box.done {
  background: #fff7ed;
  border-color: #fdba74;
}

.record-legend__box.draft {
  background: #eff6ff;
  border-color: #93c5fd;
}

.chart-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 24rpx;
  box-shadow: $card-shadow;
}

.chart-card__title {
  font-size: 30rpx;
  font-weight: 800;
  margin-bottom: 20rpx;
}

.chart {
  display: flex;
  align-items: flex-end;
  gap: 16rpx;
  height: 220rpx;
}

.chart__col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
}

.chart__bar {
  width: 100%;
  max-width: 64rpx;
  background: linear-gradient(180deg, #fa7317, #fdba74);
  border-radius: 12rpx 12rpx 4rpx 4rpx;
  min-height: 16rpx;
}

.chart__label {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: $text-muted;
}
</style>
