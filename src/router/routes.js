//
export const routes = [
  //
  {
    path: "/",
    redirect: "/home",
  },
  // Home
  {
    path: "/home",
    component: () => import("@/views/home/Index.vue"),
  },
  // Nursing Room
  {
    path: "/nursing-room",
    component: () => import("@/views/nursing-room/Index.vue"),
  },
  { path: "/empty-parking-nav/:pathMatch(.*)*", redirect: "/find-car" },
  // Brand List
  {
    path: "/brand-list",
    component: () => import("@/views/brand-list/Index.vue"),
  },
  // Map
  {
    path: "/map",
    component: () => import("@/views/map/Index.vue"),
  },

  { path: "/live", redirect: "/map" },

  // Collection
  {
    path: "/find-car",
    component: () => import("@/views/find-car/Index.vue"),
  },
  {
    path: "/collection",
    component: () => import("@/views/collection/Index.vue"),
  },
  // Find Car
];
