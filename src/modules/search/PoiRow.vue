<template>
  <div class="result-poi" @click="$emit('select')">
    <button type="button" class="poi-main" @click.stop="$emit('select')">
      <i class="brt-icon brt-dingwei location-icon" aria-hidden="true"></i>
      <span class="result-info">
        <span class="result-name">{{ name }}</span>
        <span class="result-meta">
          <span v-if="category" class="category">{{ category }}</span>
          <span v-if="poi.FLOOR_NAME">{{ poi.FLOOR_NAME }}</span>
        </span>
      </span>
    </button>
    <button type="button" class="destination-button" :aria-label="`${endLabel}: ${name}`" @click.stop="$emit('end')">
      <i class="brt-icon brt-daozhequ direction-icon" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup>
defineProps({ poi: Object, name: String, category: String, endLabel: String });
defineEmits(['select', 'end']);
</script>

<style scoped lang="less">
.result-poi {
  width: 100%;
  min-height: 73px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 14px 0;
  border: 0;
  border-bottom: 1px solid #f2f2f2;
  background: transparent;
  color: #555555;
  text-align: left;
  &:last-child { border-bottom: 0; }
  .location-icon {
    align-self: flex-start;
    font-size: 12px;
    line-height: 20px;
  }
  .direction-icon {
    flex-shrink: 0;
    margin-left: 10px;
    font-size: 25px;
  }
}

.result-info {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 20px;
}

.result-name {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 4px;
  .category {
    padding: 0 8px;
    border: 1px solid #cccccc;
    border-radius: 3px;
    color: #888888;
    font-size: 12px;
    line-height: 18px;
  }
}


.poi-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  align-self: stretch;
  gap: 6px;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  .location-icon { align-self: center; margin-top: -24px; }
}
.destination-button {
  align-self: stretch;
  display: flex;
  align-items: center;
  border: 0;
  background: transparent;
  color: inherit;
}
</style>
