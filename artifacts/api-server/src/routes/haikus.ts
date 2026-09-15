import { Router, type IRouter } from "express";
import { createHash } from "node:crypto";
import { count, desc, eq, max } from "drizzle-orm";
import {
  CreateHaikuBody,
  CreateHaikuResponse,
  DeleteHaikuBody,
  DeleteHaikuParams,
  GetHaikuStatsResponse,
  ListOwnedHaikuIdsBody,
  ListOwnedHaikuIdsResponse,
  ListHaikusQueryParams,
  ListHaikusResponse,
} from "@workspace/api-zod";
import { db, haikusTable, type Haiku } from "@workspace/db";

const router: IRouter = Router();

function hashOwnerToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function toApiHaiku(haiku: Haiku) {
  return {
    id: haiku.id,
    title: haiku.title,
    authorName: haiku.authorName,
    lines: [haiku.lineOne, haiku.lineTwo, haiku.lineThree],
    createdAt: haiku.createdAt.toISOString(),
  };
}

router.get("/haikus", async (req, res) => {
  const parsedQuery = ListHaikusQueryParams.safeParse(req.query);
  if (!parsedQuery.success) {
    res.status(400).json({ error: "Invalid list parameters" });
    return;
  }

  const limit = parsedQuery.data.limit ?? 50;
  const rows = await db
    .select()
    .from(haikusTable)
    .orderBy(desc(haikusTable.createdAt), desc(haikusTable.id))
    .limit(limit);

  res.json(ListHaikusResponse.parse(rows.map(toApiHaiku)));
});

router.post("/haikus", async (req, res) => {
  const parsedBody = CreateHaikuBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: "Add a title and three lines to publish." });
    return;
  }

  const { title, authorName, lines, ownerToken } = parsedBody.data;
  const [created] = await db
    .insert(haikusTable)
    .values({
      title: title.trim(),
      authorName: authorName?.trim() || null,
      lineOne: lines[0].trim(),
      lineTwo: lines[1].trim(),
      lineThree: lines[2].trim(),
      ownerTokenHash: hashOwnerToken(ownerToken),
    })
    .returning();

  res.status(201).json(CreateHaikuResponse.parse(toApiHaiku(created)));
});

router.post("/haikus/owned", async (req, res) => {
  const parsedBody = ListOwnedHaikuIdsBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: "Invalid ownership request." });
    return;
  }

  const rows = await db
    .select({ id: haikusTable.id })
    .from(haikusTable)
    .where(eq(haikusTable.ownerTokenHash, hashOwnerToken(parsedBody.data.ownerToken)));

  res.json(ListOwnedHaikuIdsResponse.parse(rows.map((row) => row.id)));
});

router.delete("/haikus/:id", async (req, res): Promise<void> => {
  const parsedParams = DeleteHaikuParams.safeParse(req.params);
  const parsedBody = DeleteHaikuBody.safeParse(req.body);
  if (!parsedParams.success || !parsedBody.success) {
    res.status(400).json({ error: "Invalid deletion request." });
    return;
  }

  const [haiku] = await db
    .select({ id: haikusTable.id, ownerTokenHash: haikusTable.ownerTokenHash })
    .from(haikusTable)
    .where(eq(haikusTable.id, parsedParams.data.id))
    .limit(1);

  if (!haiku) {
    res.status(404).json({ error: "This poem is no longer in the archive." });
    return;
  }

  if (!haiku.ownerTokenHash || haiku.ownerTokenHash !== hashOwnerToken(parsedBody.data.ownerToken)) {
    res.status(403).json({ error: "Only the browser that submitted this poem can delete it." });
    return;
  }

  await db.delete(haikusTable).where(eq(haikusTable.id, haiku.id));
  res.status(204).send();
});

router.get("/haikus/stats", async (_req, res) => {
  const [summary] = await db
    .select({
      count: count(haikusTable.id),
      latestCreatedAt: max(haikusTable.createdAt),
    })
    .from(haikusTable);

  res.json(
    GetHaikuStatsResponse.parse({
      count: Number(summary?.count ?? 0),
      latestCreatedAt: summary?.latestCreatedAt?.toISOString() ?? null,
    }),
  );
});

export default router;