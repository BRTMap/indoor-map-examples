<template>
  <transition name="fade">
    <div class="brt-preload" v-if="instance.visible">
      <div class="box">
        <div class="icon">
          <i class="circle"></i>
          <img class="logo" src="@/assets/common/logo.png" alt="">
        </div>
        <div class="content">
          <span>{{ i18n.global.t({
            zh: "加载中...",
            en: "Loading..."
          }) }}</span>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
// instance
import instance from "./index.js";
// i18n
import i18n from "@/i18n";

</script>

<style scoped lang="less">
@keyframes loading {
  0% {
    transform: rotate(0);
  }

  100% {
    transform: rotate(360deg);
  }
}
//
.brt-preload {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: var(--brt-loading-mask-bg, transparent);
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;

  >.box {
    width: 132PX;
    height: 132PX;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--brt-loading-main-bg, #FFFFFF);
    border-radius: 6PX;

    >.icon {
      position: relative;

      >.logo {
        display: block;
        width: 55PX;
        height: 55PX;
        border-radius: 50%;
      }

      >.circle {
        position: absolute;
        left: -8PX;
        right: -8PX;
        top: -8PX;
        bottom: -8PX;
        display: block;
        border-radius: 50%;
        border: 1PX solid fade(#999999, 20%);
        animation: loading 2s linear infinite;

        &::before {
          content: "";
          display: block;
          width: 10PX;
          height: 10PX;
          border-radius: 50%;
          border: 2PX solid #FFFFFF;
          background-color: var(--brt-primary, #0099FF);
          box-shadow: 0 0 3PX #BBBBBB;
          position: absolute;
          top: -5PX;
          left: 50%;
        }
      }
    }

    >.content {
      margin-top: 16PX;
      font-size: 15PX;
      color: var(--brt-text-color, #333333);
    }
  }

  &.fade-enter-from,
  &.fade-leave-to {
    opacity: 0;
  }

  &.fade-enter-active,
  &.fade-leave-active {
    transition: opacity .2s;
  }
}
</style>
