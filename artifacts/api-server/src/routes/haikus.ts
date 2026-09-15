import { Router, type IRouter } from "express";
import { count, desc, max } from "drizzle-orm";
import {
  CreateHaikuBody,
  CreateHaikuResponse,
  GetHaikuStatsResponse,
  ListHaikusQueryParams,
  ListHaikusResponse,
} from "@workspace/api-zod";
import { db, haikusTable, type Haiku } from "@workspace/db";

const router: IRouter = Router();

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

  const { title, authorName, lines } = parsedBody.data;
  const [created] = await db
    .insert(haikusTable)
    .values({
      title: title.trim(),
      authorName: authorName?.trim() || null,
      lineOne: lines[0].trim(),
      lineTwo: lines[1].trim(),
      lineThree: lines[2].trim(),
    })
    .returning();

  res.status(201).json(CreateHaikuResponse.parse(toApiHaiku(created)));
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