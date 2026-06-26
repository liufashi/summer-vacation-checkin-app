<script setup lang="ts">
import { getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'

interface CanvasTouchPoint {
  x: number
  y: number
  clientX?: number
  clientY?: number
}

interface CanvasTouchEvent {
  touches: CanvasTouchPoint[]
  changedTouches: CanvasTouchPoint[]
}

const props = defineProps<{
  visible: boolean
  fieldId: string
  title?: string
}>()

const emit = defineEmits<{
  close: []
  save: [payload: { text: string; handwritingDataUrl: string }]
}>()

const noteText = ref('')
const canvasW = ref(300)
const canvasH = ref(400)
const drawing = ref(false)
const lastPoint = ref<{ x: number; y: number } | null>(null)
const strokes = ref<Array<Array<{ x: number; y: number }>>>([])
const currentStroke = ref<Array<{ x: number; y: number }>>([])

let canvasNode: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
const instance = getCurrentInstance()

watch(
  () => props.visible,
  async (v) => {
    if (v) {
      noteText.value = ''
      strokes.value = []
      currentStroke.value = []
      lastPoint.value = null
      await nextTick()
      initCanvas()
    }
  },
)

onMounted(() => {
  const sys = uni.getSystemInfoSync()
  canvasW.value = sys.windowWidth
  canvasH.value = sys.windowHeight - 120
})

function initCanvas() {
  const query = instance
    ? uni.createSelectorQuery().in(instance)
    : uni.createSelectorQuery()

  query
    .select('#hw-canvas')
    .fields({ node: true, size: true }, () => {})
    .exec((res) => {
      const item = res?.[0] as { node?: HTMLCanvasElement; width?: number; height?: number } | undefined
      if (!item?.node) return

      const canvas = item.node
      const dpr = uni.getSystemInfoSync().pixelRatio || 2
      canvasNode = canvas
      canvas.width = (item.width ?? canvasW.value) * dpr
      canvas.height = (item.height ?? canvasH.value) * dpr
      ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 3
      ctx.strokeStyle = '#9a3412'
      redraw()
    })
}

function getTouchPoint(e: CanvasTouchEvent): { x: number; y: number } {
  const touch = e.touches?.[0] ?? e.changedTouches?.[0]
  if (!touch) return { x: 0, y: 0 }

  const rect = canvasNode?.getBoundingClientRect()
  if (rect && touch.clientX != null && touch.clientY != null) {
    return { x: touch.clientX - rect.left, y: touch.clientY - rect.top }
  }

  return { x: touch.x, y: touch.y }
}

function readTouchEvent(e: unknown): CanvasTouchEvent {
  const event = e as CanvasTouchEvent
  return {
    touches: event.touches ?? [],
    changedTouches: event.changedTouches ?? [],
  }
}

function onTouchStart(e: unknown) {
  drawing.value = true
  const p = getTouchPoint(readTouchEvent(e))
  lastPoint.value = p
  currentStroke.value = [p]
}

function onTouchMove(e: unknown) {
  if (!drawing.value || !ctx || !lastPoint.value) return
  const p = getTouchPoint(readTouchEvent(e))
  ctx.beginPath()
  ctx.moveTo(lastPoint.value.x, lastPoint.value.y)
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
  lastPoint.value = p
  currentStroke.value.push(p)
}

function onTouchEnd() {
  if (currentStroke.value.length) {
    strokes.value.push([...currentStroke.value])
  }
  drawing.value = false
  lastPoint.value = null
  currentStroke.value = []
}

function redraw() {
  if (!ctx) return
  ctx.clearRect(0, 0, canvasW.value, canvasH.value)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 3
  ctx.strokeStyle = '#9a3412'
  for (const stroke of strokes.value) {
    if (stroke.length < 2) continue
    ctx.beginPath()
    ctx.moveTo(stroke[0].x, stroke[0].y)
    for (let i = 1; i < stroke.length; i++) {
      ctx.lineTo(stroke[i].x, stroke[i].y)
    }
    ctx.stroke()
  }
}

function clearCanvas() {
  strokes.value = []
  if (ctx) ctx.clearRect(0, 0, canvasW.value, canvasH.value)
}

function onSave() {
  let dataUrl = ''
  if (canvasNode) {
    dataUrl = canvasNode.toDataURL('image/png')
  }
  emit('save', { text: noteText.value, handwritingDataUrl: dataUrl })
  emit('close')
}

function onClose() {
  emit('close')
}
</script>

<template>
  <view v-if="visible" class="hw-modal">
    <view class="hw-modal__header">
      <text class="hw-modal__title">{{ title || '手写答题' }}</text>
      <text class="hw-modal__sub">支持手写演算，完成后同步到答题框</text>
    </view>

    <view class="hw-modal__toolbar">
      <button class="hw-btn hw-btn--ghost" @tap="clearCanvas">清空</button>
      <button class="hw-btn hw-btn--ghost" @tap="onClose">取消</button>
      <button class="hw-btn hw-btn--primary" @tap="onSave">完成</button>
    </view>

    <canvas
      id="hw-canvas"
      canvas-id="hw-canvas"
      type="2d"
      class="hw-modal__canvas"
      :style="{ width: canvasW + 'px', height: canvasH + 'px' }"
      @touchstart.prevent="onTouchStart"
      @touchmove.prevent="onTouchMove"
      @touchend="onTouchEnd"
    />

    <view class="hw-modal__note">
      <text class="hw-modal__note-label">文字补充（可选）</text>
      <input v-model="noteText" class="hw-modal__note-input" placeholder="也可输入最终答案" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.hw-modal {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #fffdf8;
  display: flex;
  flex-direction: column;
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}

.hw-modal__header {
  padding: 24rpx 32rpx 8rpx;
}

.hw-modal__title {
  display: block;
  font-size: 36rpx;
  font-weight: 800;
  color: $text-primary;
}

.hw-modal__sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $text-muted;
}

.hw-modal__toolbar {
  display: flex;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  justify-content: flex-end;
}

.hw-btn {
  margin: 0;
  font-size: 28rpx;
  border-radius: 999rpx;
  padding: 0 32rpx;
  line-height: 64rpx;
  height: 64rpx;
}

.hw-btn--ghost {
  background: #fff;
  color: $text-secondary;
  border: 2rpx solid #fed7aa;
}

.hw-btn--primary {
  background: linear-gradient(135deg, #fa7317, #f5ab61);
  color: #fff;
  border: none;
}

.hw-modal__canvas {
  flex: 1;
  width: 100%;
  background: #fff;
  border-top: 2rpx solid #ffedd5;
  border-bottom: 2rpx solid #ffedd5;
  touch-action: none;
}

.hw-modal__note {
  padding: 20rpx 32rpx;
  background: $bg-cream;
}

.hw-modal__note-label {
  display: block;
  font-size: 24rpx;
  color: $text-muted;
  margin-bottom: 8rpx;
}

.hw-modal__note-input {
  background: #fff;
  border: 2rpx solid #fed7aa;
  border-radius: 12rpx;
  padding: 16rpx 20rpx;
  font-size: 28rpx;
}
</style>
