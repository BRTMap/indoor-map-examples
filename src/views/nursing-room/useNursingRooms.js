import { computed, onMounted, ref } from 'vue';
import { useAppStore } from '@/pinia';
import { getNursingRoomsFromMap } from '@/api/snapshot';
import { getNursingRoomDistance } from '@/brtmap/map/nursing-room-distance';

function toRoom(poi) {
  const point = { x: poi.LABEL_X, y: poi.LABEL_Y };
  // 通用版演示配置：L1 两个哺乳间均已占用，其他楼层各一个空闲。
  const isL1 = poi.FLOOR_NAME === 'L1';
  return {
    mapPoiId: poi.POI_ID,
    floorName: poi.FLOOR_NAME,
    name: poi.NAME,
    nameEn: poi.NAME_EN || poi.CATEGORY_EN || poi.NAME,
    distance: Number.isFinite(point.x) && Number.isFinite(point.y)
      ? getNursingRoomDistance(point) : undefined,
    compartments: Array.from({ length: isL1 ? 2 : 1 }, (_, index) => ({
      number: String(index + 1),
      occupied: isL1,
    })),
  };
}

export function useNursingRooms() {
  const appStore = useAppStore();
  const loading = ref(false);
  const error = ref(false);
  const rooms = ref([]);
  const filters = ref({});
  const compartments = computed(() => rooms.value.flatMap(room => room.compartments));
  const total = computed(() => error.value || loading.value ? null : compartments.value.length);
  const occupied = computed(() => total.value == null ? null : compartments.value.filter(item => item.occupied).length);
  const available = computed(() => total.value == null ? null : total.value - occupied.value);
  const visibleRooms = computed(() => {
    const { floorName, status, roomNumber } = filters.value;
    const matches = (filter, value) => !filter || filter === 'all' || filter === value;
    return rooms.value
      .filter(room => matches(floorName, room.floorName))
      .map(room => ({
        ...room,
        compartments: room.compartments.filter(item =>
          matches(roomNumber, item.number) && matches(status, item.occupied ? '2' : '1')
        ),
      }))
      .filter(room => room.compartments.length);
  });

  async function refresh() {
    if (loading.value) return;
    loading.value = true;
    error.value = false;
    try {
      const pois = await getNursingRoomsFromMap(appStore.project?.building?.id);
      rooms.value = pois.map(toRoom);
    } catch {
      rooms.value = [];
      error.value = true;
    } finally {
      loading.value = false;
    }
  }

  onMounted(refresh);
  return { rooms, visibleRooms, total, available, occupied, filters, refresh, loading, error };
}
