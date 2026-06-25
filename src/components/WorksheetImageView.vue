<script setup lang="ts">
import AnswerField from '@/components/AnswerField.vue'

defineProps<{
  dayId: number
  imageSrc: string
  pageLabel: string
}>()

const emit = defineEmits<{
  openHandwriting: [fieldId: string]
}>()
</script>

<template>
  <view class="sheet-image">
    <view class="sheet-image__edition">26 春五升六© 人教版 · {{ pageLabel }}</view>
    <image class="sheet-image__page" :src="imageSrc" mode="widthFix" />
    <view class="sheet-image__work">
      <text class="sheet-image__work-title">✎ 本页手写答题区</text>
      <text class="sheet-image__work-tip">可在下方手写解题过程，或点击 ✎ 全屏书写</text>
      <AnswerField
        :field-id="`page-${dayId}-work`"
        mode="work"
        multiline
        min-height="240rpx"
        placeholder="手写或输入本页答案"
        @open-handwriting="emit('openHandwriting', $event)"
      />
    </view>
  </view>
</template>

<style scoped lang="scss">
.sheet-image {
  background: #fff;
  border-radius: $radius-lg;
  padding: 24rpx;
  box-shadow: $card-shadow;
}

.sheet-image__edition {
  text-align: right;
  font-size: 22rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.sheet-image__page {
  width: 100%;
  display: block;
  border: 2rpx solid #f3f4f6;
  border-radius: $radius-sm;
}

.sheet-image__work {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 2rpx dashed #fed7aa;
}

.sheet-image__work-title {
  display: block;
  font-size: 28rpx;
  font-weight: 800;
  color: $text-primary;
  margin-bottom: 8rpx;
}

.sheet-image__work-tip {
  display: block;
  font-size: 22rpx;
  color: $text-muted;
  margin-bottom: 16rpx;
}
</style>
