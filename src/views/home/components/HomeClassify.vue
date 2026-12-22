<template>
  <section v-if="items.length || loading" class="home-classify">
    <h2>{{ title }}</h2>
    <div v-if="loading" class="state">{{ loadingText }}</div>
    <ul v-else>
      <li v-for="item in items" :key="item.key || item.ID">
        <button type="button" @click="$emit('select', item)">
          <img :src="item.icon || item.IMAGE_URL" alt="" />
          <span>{{ item.label?.[locale] || item[locale === 'en' ? 'CATEGORY_EN' : 'CATEGORY_NAME'] }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
  loadingText: {
    type: String,
    default: "Loading",
  },
  items: {
    type: Array,
    default: () => [],
  },
  locale: {
    type: String,
    default: "zh",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["select"]);
</script>

<style scoped lang="less">
.home-classify {
  border-radius: 16px;
  background: rgba(249, 247, 243, 0.82);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  overflow: hidden;

  h2 {
    margin: 0;
    padding: 12px;
    color: #333333;
    font-weight: 600;
    font-size: 16px;
    line-height: 20px;
  }

  .state {
    min-height: 96px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666666;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px 10px;
    padding: 5px 10px 22px;
  }

  button {
    width: 100%;
    min-height: 56px;
    border: 0;
    background: transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    color: #222222;
    font-size: 15px;
    line-height: 18px;
  }

  img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }

  span {
    max-width: 100%;
    text-align: center;
    word-break: break-word;
  }
}
</style>
