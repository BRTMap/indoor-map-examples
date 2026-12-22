import { onMounted, reactive, ref } from 'vue';
import { useAppStore } from '@/pinia';
import { getNursingRooms, getNursingRoomConfig } from '@/api';
import { getNursingRoomDistance } from '@/brtmap/map/nursing-room-distance';

export function useNursingRooms() {
  const appStore = useAppStore();
  const loading = ref(false);
  const error = ref(false);
	let Lactation = ref(null);
	let freeLactation = ref(null);
	let occupyLactation = ref(null);

	let finfantData = reactive({
		id: appStore.project?.functions?.find(item => item.code === "infant-room")?.id,
		RoomList: [],
		OriginList: [],
		imgUrl: "",
		option: null,
		fresh: () => {

			finfantData.getList(() => {
				finfantData.Change(finfantData.option);
			});
		},
		Change: (e) => {
            if (!e) return;
			finfantData.option = e;
			finfantData.RoomList = finfantData.OriginList.filter((item) => {
				if (e.floorName != "all") {
					if (e.status != "all") {
						return item.floorName == e.floorName && item.status.includes(`${e.status}`);
					} else {
						return item.floorName == e.floorName;
					}
				} else {
					if (e.status != "all") {
						return item.status.includes(`${e.status}`);
					} else {
						if (e.roomName != "all" && e.roomName) {
							if (e.roomName == "1") {
								console.log(1, item.cribCount, "1");
								return item.cribCount > 0;
							} else {
								console.log(2, "1");

								return !item.cribCount;
							}
						}
					}
				}

				return true;
			});
		},
		content: "",
		getConfig: () => {
			getNursingRoomConfig(finfantData.id).then((res) => {
				finfantData.imgUrl = JSON.parse(res[0]?.content || "{}")?.imgUrl;
				finfantData.content = JSON.parse(res[0]?.content || "{}")?.content;
			}).catch(() => {});
		},

		getList: (callback) => {
			if (loading.value) return;
            loading.value = true;
            error.value = false;
			getNursingRooms(finfantData.id).then((res) => {
                Lactation.value = 0;
                freeLactation.value = 0;
                occupyLactation.value = 0;
				res.forEach((item) => {
                    if (item.point) item.distance = getNursingRoomDistance(item.point);
					item.cribCount = 0;
					if (item.compartments.length) {
						item.status = "";
						item.compartments.forEach((v) => {
							Lactation.value++;
							if (v.cribCount) {
								item.cribCount += v.cribCount;
							}
							if (!v.underMaintenance) {
								if (v.occupied) {
									if (!item.status.includes("2")) {
										item.status = item.status + "2";
									}
									occupyLactation.value++;
								} else {
									if (!item.status.includes("1")) {
										item.status = item.status + "1";
									}
									freeLactation.value++;
								}
							} else {
								if (!item.status.includes("3")) {
									item.status = item.status + "3";
								}
							}
						});
					} else {
						item.status = "1";
						if (item.occupied) {
							item.status = "2";
						}
						if (item.underMaintenance) {
							item.status = "3";
						}
						Lactation.value++;
						if (item.occupied && !item.underMaintenance) {
							occupyLactation.value++;
						} else {
							freeLactation.value++;
						}
					}
				});
				console.log(res, "res");
				Reflect.set(finfantData, "RoomList", res);
				Reflect.set(finfantData, "OriginList", res);
				callback && callback();
            }).catch(() => {
                error.value = true;
                Lactation.value = null;
                freeLactation.value = null;
                occupyLactation.value = null;
            }).finally(() => { loading.value = false; });
		},
	});

  onMounted(() => { finfantData.getConfig(); finfantData.getList(); });
  return { finfantData, Lactation, freeLactation, occupyLactation, loading, error };
}
