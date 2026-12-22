import Config from "@/config";
import request from "@/api/request";

const imageDirectories = ["vr", "vr-preview", "vr-detail"];

async function getVrResource(buildingId, directory, filename, timestamp) {
  if (!buildingId) throw new Error("项目信息中缺少 buildingId");

  const environment = "p";
  const root = `${Config.filesURL}/resource/editor/${encodeURIComponent(buildingId)}`;
  const url = `${root}/${directory}/${environment}/${filename}`;
  const data = await request(url, {
    params: timestamp ? { t: timestamp } : undefined,
    preserveHttpError: true,
    timeout: 15000,
  });
  return { data, root, environment };
}

function normalizePoint(item, buildingId, root, environment) {
  let { extendStr, image } = item;
  if (typeof extendStr === "string") {
    try {
      extendStr = JSON.parse(extendStr);
    } catch {
      extendStr = null;
    }
  }
  if (typeof image !== "string" || !image.trim()) image = null;
  if (image && !/^(https?:)?\/\//.test(image)) {
    const directory = imageDirectories[Math.max(Number(item.genre || 1) - 1, 0)] || imageDirectories[0];
    image = `${root}/${directory}/${environment}/${image.replace(/^\/+/, "")}`;
  }
  return { ...item, buildingId: item.buildingId || buildingId, extendStr, image };
}

export async function getVrPreviewPoints(buildingId, timestamp) {
  const { data, root, environment } = await getVrResource(buildingId, "vr-preview", "map-vr-ps.json", timestamp);
  return Array.isArray(data)
    ? data.filter(Boolean).map((item) => normalizePoint(item, buildingId, root, environment))
    : [];
}

export async function getVrLivePoint(buildingId, { id, poiId, timestamp }) {
  let points;
  if (poiId) {
    const { data, root, environment } = await getVrResource(buildingId, "vr-detail", "poi-details.json", timestamp);
    const records = data?.[poiId];
    points = Array.isArray(records)
      ? records.filter(Boolean).map((item) => normalizePoint(item, buildingId, root, environment))
      : [];
  } else {
    points = await getVrPreviewPoints(buildingId, timestamp);
  }
  const available = points.filter((item) => item.image);
  return id ? available.find((item) => String(item.id) === String(id)) : available[0];
}
