<template>
  <ul class="home-entry">
    <li v-for="item in items" :key="item.key">
      <button type="button" @click="$emit('select', item)">
        <img :src="item.icon" alt="" />
        <span>{{ item.label[locale] }}</span>
      </button>
    </li>
  </ul>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  locale: {
    type: String,
    default: "zh",
  },
});

defineEmits(["select"]);
</script>

<style scoped lang="less">
.home-entry {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px 8px;
  padding: 8px 12px 14px;

  > li {
    min-width: 0;
  }

  button {
    width: 100%;
    min-height: 58px;
    border: 0;
    background: transparent;
    color: #222222;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    font-size: 15px;
    line-height: 18px;
  }

  img {
    width: 28px;
    height: 28px;
    object-fit: contain;
    flex-shrink: 0;
  }

  span {
    max-width: 100%;
    text-align: center;
    word-break: break-word;
  }
}
</style>
