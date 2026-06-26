<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import PageHeader from '@/components/PageHeader.vue'
import AppTabBar from '@/components/AppTabBar.vue'

const store = useAppStore()

function onMenuTap(item: { label: string; action?: string }) {
  if (item.action === 'progress') {
    uni.reLaunch({ url: '/pages/progress/progress' })
  }
}

const menus = [
  { icon: '📚', label: '我的练习', bg: '#FFEDD5', action: 'progress' },
  { icon: '✏️', label: '编辑资料', bg: '#FEF3C7' },
  { icon: '🔔', label: '打卡提醒', bg: '#DBEAFE' },
  { icon: '⭐', label: '我的成就', bg: '#DCFCE7' },
  { icon: '⚙️', label: '设置', bg: '#FFEDD5' },
  { icon: '🎁', label: '邀请好友', bg: '#FCE7F3' },
]
</script>

<template>
  <view class="page app-shell">
    <PageHeader title="我的" :show-back="false" />

    <view class="profile-card">
      <view class="profile-card__avatar">
        <text>{{ store.profile.name.slice(0, 2) }}</text>
      </view>
      <view>
        <text class="profile-card__name">{{ store.profile.name }}</text>
        <text class="profile-card__meta">{{ store.profile.grade }} · 累计打卡 {{ store.totalCheckins }} 天</text>
      </view>
    </view>

    <view class="menu-card">
      <view v-for="item in menus" :key="item.label" class="menu-row" @tap="onMenuTap(item)">
        <view class="menu-row__icon" :style="{ background: item.bg }">{{ item.icon }}</view>
        <text class="menu-row__label">{{ item.label }}</text>
        <text class="menu-row__arrow">›</text>
      </view>
    </view>

    <button class="logout-btn">退出登录</button>
    <AppTabBar />
  </view>
</template>

<style scoped lang="scss">
.page {
  padding: 0 32rpx 180rpx;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  background: #fff;
  border-radius: $radius-lg;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: $card-shadow;
}

.profile-card__avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #fa7317, #f5ab61);
  color: #fff;
  font-size: 36rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-card__name {
  display: block;
  font-size: 36rpx;
  font-weight: 800;
}

.profile-card__meta {
  display: block;
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 8rpx;
}

.menu-card {
  background: #fff;
  border-radius: $radius-md;
  padding: 8rpx;
  box-shadow: $card-shadow;
}

.menu-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 16rpx;
}

.menu-row__icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.menu-row__label {
  flex: 1;
  font-size: 28rpx;
  font-weight: 700;
}

.menu-row__arrow {
  color: $text-muted;
}

.logout-btn {
  margin-top: 24rpx;
  background: #fee2e2;
  color: #dc2626;
  border: none;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 700;
}
</style>
