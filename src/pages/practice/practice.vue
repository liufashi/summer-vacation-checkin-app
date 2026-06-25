<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  clampPage,
  getPageLabel,
  getWorksheet,
  TOTAL_WORKSHEET_PAGES,
} from '@/data/worksheets'
import { useAppStore } from '@/stores/app'
import PageHeader from '@/components/PageHeader.vue'
import WorksheetView from '@/components/WorksheetView.vue'
import HandwritingModal from '@/components/HandwritingModal.vue'

const store = useAppStore()
const dayId = ref(1)
const hwVisible = ref(false)
const hwFieldId = ref('')
const hwTitle = ref('手写答题')

const sheet = computed(() => getWorksheet(dayId.value))
const pageLabel = computed(() => getPageLabel(dayId.value))
const canPrev = computed(() => dayId.value > 1)
const canNext = computed(() => dayId.value < TOTAL_WORKSHEET_PAGES)

onLoad((query) => {
  if (query?.dayId) {
    dayId.value = clampPage(Number(query.dayId) || 1)
  }
})

function openHandwriting(fieldId: string) {
  hwFieldId.value = fieldId
  hwTitle.value = `第 ${dayId.value} 页 · 手写答题`
  hwVisible.value = true
}

function onHwSave(payload: { text: string; handwritingDataUrl: string }) {
  store.setAnswer(hwFieldId.value, payload)
}

function goPage(next: number) {
  dayId.value = clampPage(next)
  uni.pageScrollTo({ scrollTop: 0, duration: 0 })
}

function prevPage() {
  if (canPrev.value) goPage(dayId.value - 1)
}

function nextPage() {
  if (canNext.value) goPage(dayId.value + 1)
}

function onPickerChange(e: unknown) {
  const index = (e as { detail: { value: number } }).detail.value
  goPage(index + 1)
}

function submitPractice() {
  store.completeWorksheetDay(dayId.value)
  uni.showToast({ title: `第 ${dayId.value} 页已提交`, icon: 'success' })
  if (canNext.value) {
    setTimeout(() => nextPage(), 600)
  }
}
</script>

<template>
  <view class="page app-shell practice-page">
    <PageHeader title="每日练习" :show-back="true">
      <template #subtitle>
        <text class="sub">五升六 · 数学暑假作业 · {{ pageLabel }}</text>
      </template>
    </PageHeader>

    <view class="pager">
      <button class="pager__btn" :disabled="!canPrev" @tap="prevPage">上一页</button>
      <picker
        mode="selector"
        :range="Array.from({ length: TOTAL_WORKSHEET_PAGES }, (_, i) => `第 ${i + 1} 页`)"
        :value="dayId - 1"
        @change="onPickerChange"
      >
        <view class="pager__indicator">{{ dayId }} / {{ TOTAL_WORKSHEET_PAGES }}</view>
      </picker>
      <button class="pager__btn" :disabled="!canNext" @tap="nextPage">下一页</button>
    </view>

    <scroll-view scroll-y class="practice-scroll">
      <WorksheetView
        v-if="sheet"
        :sheet="sheet"
        @open-handwriting="openHandwriting"
      />
      <button class="submit-btn" @tap="submitPractice">提交本页练习</button>
    </scroll-view>

    <HandwritingModal
      :visible="hwVisible"
      :field-id="hwFieldId"
      :title="hwTitle"
      @close="hwVisible = false"
      @save="onHwSave"
    />
  </view>
</template>

<style scoped lang="scss">
.practice-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.sub {
  display: block;
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 4rpx;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
  padding: 12rpx 16rpx;
  background: #fff;
  border-radius: 999rpx;
  box-shadow: $card-shadow;
}

.pager__btn {
  margin: 0;
  padding: 0 28rpx;
  height: 64rpx;
  line-height: 64rpx;
  font-size: 26rpx;
  border-radius: 999rpx;
  background: $orange-light;
  color: $orange-dark;
  border: none;
}

.pager__btn[disabled] {
  opacity: 0.35;
}

.pager__indicator {
  min-width: 140rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 800;
  color: $text-primary;
  padding: 12rpx 20rpx;
  border-radius: 999rpx;
  background: #fff7ed;
}

.practice-scroll {
  flex: 1;
  height: 0;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.submit-btn {
  margin: 24rpx 0 40rpx;
  background: linear-gradient(135deg, #fa7317, #f5ab61);
  color: #fff;
  border: none;
  border-radius: 999rpx;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 88rpx;
}

@media (min-width: 768px) {
  .practice-page {
    padding: 0 40rpx;
  }

  .practice-scroll {
    max-width: 820px;
    margin: 0 auto;
    width: 100%;
  }

  .pager {
    max-width: 520px;
    margin: 0 auto 16rpx;
  }
}
</style>
