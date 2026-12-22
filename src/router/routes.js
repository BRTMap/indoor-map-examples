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
  {
    path: "/empty-parking-nav",
    name: "empty-parking-nav",
    meta: { titleKey: "emptyParking.title" },
    component: () => import("@/views/empty-parking-nav/Index.vue"),
  },
  {
    path: "/empty-parking-nav/nearby",
    meta: { titleKey: "emptyParking.nearbyTitle" },
    props: { mode: "nearby" },
    component: () => import("@/views/empty-parking-nav/ParkingList.vue"),
  },
  {
    path: "/empty-parking-nav/facility",
    meta: { titleKey: "emptyParking.facilityTitle" },
    props: { mode: "facility" },
    component: () => import("@/views/empty-parking-nav/ParkingList.vue"),
  },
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

  {
    path: "/live",
    name: "live-vr",
    component: () => import("@/views/live/Index.vue"),
  },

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
