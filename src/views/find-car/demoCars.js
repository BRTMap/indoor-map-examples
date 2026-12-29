const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const characters = letters + "0123456789";
const pickIndex = (length) => Math.floor(Math.random() * length);

// 保留用户已输入的部分，最后一位不重复，即使已输入六位也能给出五个不同车牌。
function completePlates(keyword) {
  if (keyword.length >= 7) return [keyword];
  const endings = [...characters];
  return Array.from({ length: 5 }, () => {
    let plate = keyword || "渝";
    if (plate.length === 1) plate += letters[pickIndex(letters.length)];
    while (plate.length < 6) plate += characters[pickIndex(characters.length)];
    return plate + endings.splice(pickIndex(endings.length), 1)[0];
  });
}

// 演示车辆只在当前页面实例中保存。再次查询完整车牌时沿用此前分配的地图车位。
export function createDemoCarSearch() {
  const records = new Map();
  return (keyword, spaces) => {
    const plates = completePlates(keyword);
    const used = new Set();
    const matches = [];
    const available = spaces.filter(({ poi, spaceNo }) =>
      spaceNo && poi?.POI_ID && poi.FLOOR_ID &&
      Number.isFinite(poi.LABEL_X) && Number.isFinite(poi.LABEL_Y)
    );
    for (const plateNo of plates) {
      let car = records.get(plateNo);
      if (!car || used.has(car.poi.POI_ID)) {
        const choices = available.filter(({ poi }) => !used.has(poi.POI_ID));
        if (!choices.length) break;
        const { spaceNo, poi } = choices[pickIndex(choices.length)];
        car = {
          plateNo, spaceNo, poi,
          floorName: poi.FLOOR_NAME, parkName: poi.BUILDING_NAME, parkNameEn: poi.BUILDING_EN,
          parkingTime: Date.now() - (1 + pickIndex(3 * 1440)) * 60000,
        };
        records.set(plateNo, car);
      }
      used.add(car.poi.POI_ID);
      matches.push(car);
    }
    return matches;
  };
}
