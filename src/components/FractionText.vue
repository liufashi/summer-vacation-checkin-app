<script setup lang="ts">
defineProps<{
  expr: string
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <text class="frac" :class="size || 'md'">
    <template v-for="(part, i) in expr.split(/(\s+)/)" :key="i">
      <template v-if="part.includes('/') && !part.includes(' ')">
        <text class="frac__pair">
          <text class="frac__num">{{ part.split('/')[0] }}</text>
          <text class="frac__line" />
          <text class="frac__den">{{ part.split('/')[1] }}</text>
        </text>
      </template>
      <text v-else class="frac__plain">{{ part }}</text>
    </template>
  </text>
</template>

<style scoped lang="scss">
.frac {
  display: inline;
  color: inherit;
  font-weight: 600;
}

.frac.sm { font-size: 26rpx; }
.frac.md { font-size: 30rpx; }
.frac.lg { font-size: 34rpx; }

.frac__pair {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  vertical-align: middle;
  margin: 0 4rpx;
  min-width: 36rpx;
}

.frac__num,
.frac__den {
  line-height: 1.1;
  text-align: center;
}

.frac__line {
  width: 100%;
  height: 2rpx;
  background: currentColor;
  margin: 2rpx 0;
}

.frac__plain {
  white-space: pre;
}
</style>
