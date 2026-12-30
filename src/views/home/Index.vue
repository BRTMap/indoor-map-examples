<template>
  <main class="home-page">
    <div v-if="bannerLoading || bannerError || banners.length" class="banner" :aria-busy="bannerLoading">
      <div v-if="bannerLoading" class="state">{{ t("home.loading") }}</div>
      <PageError v-else-if="bannerError">{{ t("home.bannerError") }}</PageError>
      <Swiper
        v-else-if="banners.length"
        :modules="[Autoplay]"
        :autoplay="{ delay: 4000, disableOnInteraction: false }"
        :loop="banners.length > 1"
      >
        <SwiperSlide v-for="banner in banners" :key="banner.id"
          ><img :src="banner.previewImgUrl" alt=""
        /></SwiperSlide>
      </Swiper>
    </div>
    <div class="content">
      <button class="search-box" type="button" @click="openSearch">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="8" />
          <path d="m16.5 16.5 5 5" />
        </svg>
        <span>{{ t("home.searchPlaceholder") }}</span>
      </button>
      <section class="card functions">
        <h2>
          <span>{{ t("home.functions") }}</span>
          <small v-if="i18n.global.locale !== 'en'">COMMON FUNCTIONS</small>
        </h2>
        <ul class="menu-grid">
          <li v-for="item in commonFunctions" :key="item.key">
            <button type="button" @click="openFunction(item)">
              <img :src="item.icon" alt="" /><span>{{ t(item.label) }}</span>
            </button>
          </li>
        </ul>
      </section>
      <section v-if="facilitiesLoading || facilitiesError || facilities.length" class="card facilities" :aria-busy="facilitiesLoading">
        <h2>
          <span>{{ t("home.facilities") }}</span>
          <small v-if="i18n.global.locale !== 'en'">SERVICE FACILITIES</small>
        </h2>
        <div v-if="facilitiesLoading" class="state">
          {{ t("home.loading") }}
        </div>
        <PageError v-else-if="facilitiesError">{{ t("home.facilitiesError") }}</PageError>
        <ul v-else-if="facilities.length" class="menu-grid">
          <li v-for="item in facilities" :key="item.ID">
            <button type="button" @click="openCategory(item)">
              <img :src="item.IMAGE_URL" alt="" /><span>{{
                categoryName(item)
              }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { getHomeBanners, getHotSelected } from "@/api";
import { useAppStore } from "@/pinia";
import i18n from "@/i18n";
import { commonFunctions } from "./homeConfig";

const router = useRouter();
const appStore = useAppStore();
const t = i18n.global.t;
const banners = ref([]);
const bannerLoading = ref(true);
const bannerError = ref(false);
const facilities = ref([]);
const facilitiesLoading = ref(true);
const facilitiesError = ref(false);
const categoryName = (item) =>
  i18n.global.locale === "en"
    ? item.CATEGORY_EN || item.CATEGORY_NAME
    : item.CATEGORY_NAME;
const openSearch = () =>
  router.push({
    path: "/map",
    query: { searchVisible: "1", pageSource: "home", t: Date.now() },
  });
const openFunction = (item) => {
  if (item.path && router.resolve(item.path).matched.length)
    router.push(item.path);
};
const openCategory = (item) =>
  router.push({
    path: "/map",
    query: {
      searchVisible: "1",
      pageSource: "home",
      searchText: categoryName(item),
      categoryId: item.ID,
      uniqueKey: item.KEY,
      searchType: "3",
      t: Date.now(),
    },
  });
const loadBanners = async () => {
  try {
    const res = await getHomeBanners(appStore.productId);
    if (res?.code !== 0) throw new Error("Banner request failed");
    banners.value = Array.isArray(res.result)
      ? res.result.filter((item) => item.previewImgUrl)
      : [];
  } catch {
    bannerError.value = true;
  } finally {
    bannerLoading.value = false;
  }
};
const loadFacilities = async () => {
  try {
    if (!appStore.projectId || !appStore.project?.building?.id) return;
    const res = await getHotSelected(
      appStore.projectId,
      appStore.project.building.id,
      "home",
    );
    if (res?.code !== 0) throw new Error("Facilities request failed");
    facilities.value = Array.isArray(res.result?.RECOMMENDS)
      ? res.result.RECOMMENDS
      : [];
  } catch {
    facilitiesError.value = true;
  } finally {
    facilitiesLoading.value = false;
  }
};
onMounted(() => {
  loadBanners();
  loadFacilities();
});
</script>

<style scoped lang="less">
.home-page {
  height: 100%;
  overflow-y: auto;
  background: var(--home-background);
  color: #333;
}
.banner {
  position: relative;
  height: 289px;
  background: var(--home-background);
  &::after {
    content: "";
    position: absolute;
    z-index: 1;
    inset: auto 0 0;
    height: 55px;
    background: linear-gradient(transparent, var(--home-background));
  }
  .swiper {
    height: 100%;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .state {
    height: 100%;
  }
}
.content {
  position: relative;
  z-index: 2;
  margin-top: -39px;
  padding: 0 12px 24px;
}
.search-box {
  display: flex;
  align-items: center;
  width: calc(100% - 4px);
  height: 37px;
  margin: 0 2px 13px;
  padding: 0 11px;
  gap: 8px;
  border: 0;
  border-radius: 13px;
  background: #fff;
  color: #999;
  font-size: 15px;
  text-align: left;
  svg {
    width: 17px;
    height: 17px;
    flex-shrink: 0;
    stroke: #555;
    stroke-width: 1.7;
  }
  span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}
.card {
  border-radius: 13px;
  background: #fff;
  h2 {
    position: relative;
    width: max-content;
    height: 26px;
    margin: 0 0 19px;
    padding-bottom: 7px;
    border-bottom: 1px solid var(--home-heading-line);
    color: var(--home-heading);
    font-size: 15px;
    font-weight: 400;
    line-height: 18px;
    small {
      display: block;
      margin-top: -11px;
      color: var(--home-heading-line);
      font-size: 15px;
      line-height: 15px;
      font-weight: 400;
    }
  }
}
.functions {
  padding: 22px 18px 30px;
  margin-bottom: 15px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.08);
  .menu-grid img {
    width: 40px;
    height: 40px;
  }
  .menu-grid button {
    color: #000;
  }
}
.facilities {
  padding: 20px 13px 26px;
  h2 {
    margin-bottom: 18px;
  }
}
.menu-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px 0;
  button {
    display: flex;
    align-items: center;
    flex-direction: column;
    gap: 7px;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: 14px;
    line-height: 18px;
  }
  img {
    width: 34px;
    height: 34px;
    object-fit: contain;
  }
  span {
    max-width: 100%;
    text-align: center;
    overflow-wrap: anywhere;
  }
}
.state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 110px;
  color: #999;
  font-size: 14px;
}
</style>
