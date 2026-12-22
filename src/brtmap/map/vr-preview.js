import vrIconUrl from "@/assets/map/vr-icon.png";

export function getVrMarkerPoint(item) {
  const point = item.extendStr?.point || item.point;
  const floor = item.floorNumber ?? point?.floor;
  if (item.id == null || item.id === "" || !point) return null;
  const values = [point.lng, point.lat, floor];
  if (!values.every((value) => ["string", "number"].includes(typeof value) &&
    String(value).trim() && Number.isFinite(Number(value)))) return null;
  return { lng: Number(point.lng), lat: Number(point.lat), floor: Number(floor) };
}

export function createVrPreviewMarkers(map, points, onSelect) {
  let visible = false;
  let shouldFocus = true;
  let canFocus = false;
  let floorListener = null;
  const markers = points.map(({ item, point }) => {
    const icon = document.createElement("i");
    icon.style.backgroundImage = `url("${vrIconUrl}")`;
    const marker = new window.brtmap.Symbol.DivMarker({
      content: icon,
      className: "map-vr-preview-point-marker",
      clickable: true,
    }).addTo(map).setCoords({ lng: point.lng, lat: point.lat }, point.floor, item.buildingId);
    marker.hide();
    marker.on("click", () => {
      if (visible) onSelect(item);
    });
    return { marker, item, point };
  });

  function cancelFloorWait() {
    if (floorListener) map.off("floorChanged", floorListener);
    floorListener = null;
  }

  function waitForFloorChange(callback) {
    floorListener = (info) => {
      cancelFloorWait();
      if (canFocus && shouldFocus) callback(info);
    };
    map.on("floorChanged", floorListener);
  }

  function focusMarkers() {
    if (!canFocus || !shouldFocus || !markers.length) return;
    cancelFloorWait();
    const currentFloor = map.getCurrentFloorInfo();
    if (!currentFloor?.floorID) {
      waitForFloorChange(focusMarkers);
      return;
    }

    const floorMarkers = markers.filter(({ item, point }) =>
      item.buildingId === currentFloor.buildingID && point.floor === Number(currentFloor.floorNumber),
    );
    if (!floorMarkers.length) return;

    shouldFocus = false;
    const { point: firstPoint } = floorMarkers[0];
    const bounds = floorMarkers.reduce(([min, max], { point }) => [
      { lng: Math.min(min.lng, point.lng), lat: Math.min(min.lat, point.lat) },
      { lng: Math.max(max.lng, point.lng), lat: Math.max(max.lat, point.lat) },
    ], [firstPoint, firstPoint]).map(({ lng, lat }) => ({ lng, lat }));
    map.fitBounds(bounds, {
      zoomFactor: -1.5,
      padding: { top: 300, bottom: 300, left: 50, right: 50 },
    });
  }

  return {
    update(nextVisible, focusAllowed) {
      if (visible !== nextVisible) {
        visible = nextVisible;
        markers.forEach(({ marker }) => visible ? marker.show() : marker.hide());
      }

      const nextCanFocus = visible && focusAllowed;
      if (canFocus === nextCanFocus) return;
      canFocus = nextCanFocus;
      if (canFocus) focusMarkers();
      else cancelFloorWait();
    },
    destroy() {
      visible = false;
      canFocus = false;
      cancelFloorWait();
      markers.forEach(({ marker }) => marker.remove());
    },
  };
}
