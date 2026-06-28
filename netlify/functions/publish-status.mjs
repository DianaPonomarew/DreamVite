import { getStore } from "@netlify/blobs";

export default async (request) => {
  const draftId = new URL(request.url).searchParams.get("draft");
  const accessKey = new URL(request.url).searchParams.get("key");
  if (!draftId) return Response.json({ error: "Draft id missing" }, { status: 400 });
  const drafts = getStore("invitation-drafts");
  const draft = await drafts.get(draftId, { type: "json" });
  if (!draft) return Response.json({ error: "Invitation not found" }, { status: 404 });
  if (!accessKey || accessKey !== draft.accessKey) {
    return Response.json({ error: "Private access link is invalid" }, { status: 403 });
  }
  return Response.json({
    status: draft.status,
    url: draft.url || "",
    dashboardUrl: draft.status === "published"
      ? `/guest-list.html?draft=${encodeURIComponent(draftId)}&key=${encodeURIComponent(accessKey)}&lang=${encodeURIComponent(draft.locale || "en")}`
      : "",
    error: draft.status === "failed" ? draft.error || "Publishing failed" : ""
  });
};
