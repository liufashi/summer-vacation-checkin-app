<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    fieldId: string
    placeholder?: string
    multiline?: boolean
    minHeight?: string
    mode?: 'compact' | 'work'
  }>(),
  {
    placeholder: '点击手写或输入',
    multiline: false,
    minHeight: '72rpx',
    mode: 'compact',
  },
)

const emit = defineEmits<{
  openHandwriting: [fieldId: string]
}>()

const store = useAppStore()

const answer = computed(() => store.getAnswer(props.fieldId))
const hasHandwriting = computed(() => !!answer.value.handwritingDataUrl)
const hasText = computed(() => !!answer.value.text?.trim())

function onTap() {
  emit('openHandwriting', props.fieldId)
}

function readInputValue(e: unknown): string {
  const event = e as { detail?: { value?: string } }
  return event.detail?.value ?? ''
}

function onInput(e: unknown) {
  store.setAnswer(props.fieldId, { text: readInputValue(e) })
}
</script>

<template>
  <view class="answer-field" :class="[mode, { filled: hasText || hasHandwriting }]" @tap="onTap">
    <image
      v-if="hasHandwriting"
      class="answer-field__thumb"
      :src="answer.handwritingDataUrl"
      mode="aspectFit"
    />
    <input
      v-if="!multiline"
      class="answer-field__input"
      :value="answer.text"
      :placeholder="placeholder"
      placeholder-class="answer-field__ph"
      @input="onInput"
      @tap.stop
    />
    <textarea
      v-else
      class="answer-field__textarea"
      :style="{ minHeight }"
      :value="answer.text"
      :placeholder="placeholder"
      placeholder-class="answer-field__ph"
      auto-height
      @input="onInput"
      @tap.stop
    />
    <view class="answer-field__pen" @tap.stop="onTap">
      <text>✎</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.answer-field {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: #fff;
  border: 2rpx solid #fed7aa;
  border-radius: 12rpx;
  padding: 8rpx 56rpx 8rpx 12rpx;
  min-height: 72rpx;
  box-sizing: border-box;
}

.answer-field.work {
  min-height: 160rpx;
  align-items: flex-start;
  padding-top: 12rpx;
}

.answer-field.filled {
  border-color: #fdba74;
  background: #fffaf5;
}

.answer-field__thumb {
  width: 80rpx;
  height: 56rpx;
  border-radius: 8rpx;
  background: #fff7ed;
  flex-shrink: 0;
}

.answer-field__input,
.answer-field__textarea {
  flex: 1;
  font-size: 28rpx;
  color: $text-primary;
  width: 100%;
}

.answer-field__textarea {
  line-height: 1.6;
}

.answer-field__ph {
  color: $text-muted;
  font-size: 26rpx;
}

.answer-field__pen {
  position: absolute;
  right: 8rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: $orange-light;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $orange;
  font-size: 28rpx;
}

.answer-field.work .answer-field__pen {
  top: 16rpx;
  transform: none;
}
</style>
