const KEY = "ptd_canned_responses";

export interface CannedResponse {
  id: string;
  name: string;
  body: string;
}

export function getCannedResponses(): CannedResponse[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveCannedResponse(cr: CannedResponse): void {
  const all = getCannedResponses();
  const idx = all.findIndex((c) => c.id === cr.id);
  if (idx >= 0) {
    all[idx] = cr;
  } else {
    all.push(cr);
  }
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function deleteCannedResponse(id: string): void {
  const all = getCannedResponses().filter((c) => c.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
}
