import { getStore } from "@netlify/blobs";

export default async (request) => {
  const draftId = new URL(request.url).searchParams.get("draft");
  if (!draftId) return Response.json({ error: "Draft id missing" }, { status: 400 });
  const drafts = getStore("invitation-drafts");
  const draft = await drafts.get(draftId, { type: "json" });
  if (!draft) return Response.json({ error: "Invitation not found" }, { status: 404 });
  return Response.json({
    status: draft.status,
    url: draft.url || "",
    error: draft.status === "failed" ? draft.error || "Publishing failed" : ""
  });
};
