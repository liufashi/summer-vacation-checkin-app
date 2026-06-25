<script setup lang="ts">
import { computed } from 'vue'
import type { WorksheetDay } from '@/types/worksheet'
import FractionText from '@/components/FractionText.vue'
import AnswerField from '@/components/AnswerField.vue'

const props = defineProps<{
  sheet: WorksheetDay
}>()

const emit = defineEmits<{
  openHandwriting: [fieldId: string]
}>()

const titleBlock = computed(() => props.sheet.blocks.find((b) => b.type === 'title'))

function exprText(item: { parts: string[]; display?: string }) {
  return item.display || item.parts.join(' ')
}
</script>

<template>
  <view class="worksheet">
    <view class="worksheet__edition">{{ sheet.edition }}</view>

    <view class="worksheet__title-row">
      <text v-if="titleBlock" class="worksheet__title">
        {{ titleBlock.text.split(titleBlock.highlight || '')[0] }}
        <text v-if="titleBlock.highlight" class="worksheet__hl">{{ titleBlock.highlight }}</text>
        {{ titleBlock.highlight ? titleBlock.text.slice(titleBlock.text.indexOf(titleBlock.highlight) + titleBlock.highlight.length) : '' }}
      </text>
      <text v-else class="worksheet__title">{{ sheet.title }}</text>
    </view>

    <view class="worksheet__meta">
      <view v-for="f in sheet.blocks.find((b) => b.type === 'meta')?.fields || []" :key="f.id" class="worksheet__meta-item">
        <text>{{ f.label }}：</text>
        <AnswerField :field-id="f.id" placeholder="" mode="compact" @open-handwriting="emit('openHandwriting', $event)" />
      </view>
    </view>

    <template v-for="(block, idx) in sheet.blocks" :key="idx">
      <view v-if="block.type === 'section-title'" class="section-title">
        <text class="section-title__num">{{ block.number }}</text>
        <text class="section-title__label">{{ block.label }}</text>
        <text v-if="block.hint" class="section-title__hint">{{ block.hint }}</text>
      </view>

      <view v-else-if="block.type === 'calc-grid'" class="calc-grid">
        <view v-for="item in block.items" :key="item.id" class="calc-item">
          <FractionText :expr="`${item.left} ${item.operator} ${item.right}`" size="sm" />
          <text class="calc-item__eq">＝</text>
          <AnswerField :field-id="item.id" @open-handwriting="emit('openHandwriting', $event)" />
        </view>
      </view>

      <view v-else-if="block.type === 'expression-row'" class="expr-row">
        <view v-for="item in block.items" :key="item.id" class="expr-card">
          <view class="expr-card__expr">
            <FractionText :expr="exprText(item)" />
          </view>
          <AnswerField :field-id="item.id" mode="work" multiline min-height="120rpx" placeholder="手写脱式计算过程" @open-handwriting="emit('openHandwriting', $event)" />
        </view>
      </view>

      <view v-else-if="block.type === 'equation-row'" class="eq-row">
        <view v-for="item in block.items" :key="item.id" class="eq-card">
          <view class="eq-card__expr">
            <FractionText :expr="item.display" />
          </view>
          <AnswerField :field-id="item.id" @open-handwriting="emit('openHandwriting', $event)" />
        </view>
      </view>

      <view v-else-if="block.type === 'drawing-grid'" class="draw-block">
        <text class="draw-block__title">{{ block.title }}</text>
        <view class="draw-grid" :style="{ gridTemplateColumns: `repeat(${block.cols}, 1fr)` }">
          <view
            v-for="n in block.cols * block.rows"
            :key="n"
            class="draw-grid__cell"
          />
          <view
            v-for="p in block.triangle.points"
            :key="p.label"
            class="draw-grid__point"
            :style="{
              left: `calc(${(p.col - 1) * (100 / block.cols)}% + ${50 / block.cols}%)`,
              top: `calc(${(p.row - 1) * (100 / block.rows)}% + ${50 / block.rows}%)`,
            }"
          >
            <text>{{ p.label }}</text>
          </view>
        </view>
        <AnswerField field-id="draw1" mode="work" multiline min-height="200rpx" placeholder="在下方手写旋转后的图形或补充作图" @open-handwriting="emit('openHandwriting', $event)" />
      </view>

      <view v-else-if="block.type === 'word-problem'" class="problem">
        <view class="problem__head">
          <text v-if="block.tag" class="problem__tag">{{ block.tag }}</text>
          <text class="problem__index">{{ block.index }}.</text>
          <text class="problem__text">{{ block.text }}</text>
        </view>
        <image v-if="block.image" class="problem__img" :src="block.image" mode="widthFix" />
        <AnswerField
          :field-id="block.workAreaId"
          mode="work"
          multiline
          min-height="200rpx"
          placeholder="手写解题过程与答案"
          @open-handwriting="emit('openHandwriting', $event)"
        />
      </view>

      <view v-else-if="block.type === 'task-work'" class="task-work">
        <text class="task-work__title">{{ block.title }}</text>
        <image
          v-for="(src, ti) in block.images?.length ? block.images : block.image ? [block.image] : []"
          :key="ti"
          class="task-work__img"
          :src="src"
          mode="widthFix"
        />
        <AnswerField
          :field-id="block.workAreaId"
          mode="work"
          multiline
          min-height="240rpx"
          placeholder="手写计算过程与答案"
          @open-handwriting="emit('openHandwriting', $event)"
        />
      </view>

      <view v-else-if="block.type === 'rich-section'" class="rich-section">
        <text v-if="block.title" class="rich-section__title">{{ block.title }}</text>
        <text v-for="(p, pi) in block.paragraphs" :key="pi" class="rich-section__p">{{ p }}</text>
        <image v-if="block.image" class="rich-section__img" :src="block.image" mode="widthFix" />
        <AnswerField
          :field-id="block.workAreaId"
          mode="work"
          multiline
          min-height="240rpx"
          placeholder="手写答题"
          @open-handwriting="emit('openHandwriting', $event)"
        />
      </view>
    </template>

    <view class="worksheet__footer">{{ sheet.pageLabel }}</view>
  </view>
</template>

<style scoped lang="scss">
.worksheet {
  background: #fff;
  border-radius: $radius-lg;
  padding: 32rpx 28rpx 40rpx;
  box-shadow: $card-shadow;
}

.worksheet__edition {
  text-align: right;
  font-size: 22rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.worksheet__title-row {
  text-align: center;
  margin-bottom: 20rpx;
}

.worksheet__title {
  font-size: 34rpx;
  font-weight: 800;
  color: #111;
}

.worksheet__hl {
  color: #e11;
}

.worksheet__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.worksheet__meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex: 1;
  min-width: 200rpx;
  font-size: 26rpx;
}

.section-title {
  margin: 20rpx 0 12rpx;
  font-size: 30rpx;
  font-weight: 700;
}

.section-title__num {
  margin-right: 4rpx;
}

.section-title__hint {
  font-size: 24rpx;
  font-weight: 400;
  color: #666;
}

.calc-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx 20rpx;
}

@media (min-width: 768px) {
  .calc-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.calc-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
}

.calc-item__eq {
  margin: 0 4rpx;
}

.expr-row,
.eq-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16rpx;
}

@media (min-width: 768px) {
  .expr-row,
  .eq-row {
    grid-template-columns: repeat(3, 1fr);
  }
}

.expr-card,
.eq-card {
  border: 2rpx solid #f3f4f6;
  border-radius: $radius-sm;
  padding: 16rpx;
}

.expr-card__expr,
.eq-card__expr {
  margin-bottom: 12rpx;
  min-height: 48rpx;
}

.draw-block__title {
  display: block;
  font-size: 28rpx;
  margin-bottom: 12rpx;
}

.draw-grid {
  position: relative;
  display: grid;
  gap: 0;
  border: 2rpx solid #333;
  background: #fff;
  aspect-ratio: 15 / 7;
  max-width: 100%;
  margin-bottom: 16rpx;
}

.draw-grid__cell {
  border: 1rpx solid #ddd;
  aspect-ratio: 1;
}

.draw-grid__point {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #111;
  color: #fff;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.problem {
  margin-bottom: 20rpx;
}

.problem__head {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  font-size: 28rpx;
  line-height: 1.7;
  margin-bottom: 12rpx;
}

.problem__tag {
  background: #fef3c7;
  color: #b45309;
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.problem__img {
  width: 72%;
  max-width: 520rpx;
  margin: 8rpx 0 16rpx;
}

.task-work,
.rich-section {
  margin-bottom: 20rpx;
}

.task-work__title,
.rich-section__title {
  display: block;
  font-size: 28rpx;
  line-height: 1.7;
  margin-bottom: 12rpx;
}

.rich-section__p {
  display: block;
  font-size: 28rpx;
  line-height: 1.7;
  margin-bottom: 8rpx;
}

.task-work__img,
.rich-section__img {
  width: 80%;
  max-width: 560rpx;
  margin: 8rpx 0 16rpx;
}

.worksheet__footer {
  text-align: center;
  margin-top: 28rpx;
  font-size: 24rpx;
  color: #666;
}
</style>
