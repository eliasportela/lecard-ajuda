import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { articles, sections } from '../../../database/schema'

const schema = z.object({ ids: z.array(z.number().int().positive()).min(1) })

export default defineEventHandler(async event => {
  await requireUser(event)
  const sectionId = Number(getRouterParam(event, 'id'))
  const input = schema.safeParse(await readBody(event))
  if (!Number.isSafeInteger(sectionId) || sectionId <= 0 || !input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid article order' })
  }

  const { ids } = input.data
  const requestedIds = new Set(ids)
  if (requestedIds.size !== ids.length) {
    throw createError({ statusCode: 422, statusMessage: 'Duplicate article ids' })
  }

  await useDb().transaction(async tx => {
    const [category] = await tx.select({ id: sections.id }).from(sections)
      .where(eq(sections.id, sectionId)).for('update')
    if (!category) throw createError({ statusCode: 404, statusMessage: 'Category not found' })

    const currentArticles = await tx.select({ id: articles.id, position: articles.position })
      .from(articles).where(eq(articles.sectionId, sectionId)).for('update')
    if (currentArticles.length !== ids.length || currentArticles.some(article => !requestedIds.has(article.id))) {
      throw createError({ statusCode: 409, statusMessage: 'Category articles have changed' })
    }

    const currentPositions = new Map(currentArticles.map(article => [article.id, article.position]))
    for (const [position, id] of ids.entries()) {
      if (currentPositions.get(id) === position) continue
      await tx.update(articles).set({ position, updatedAt: sql`${articles.updatedAt}` })
        .where(and(eq(articles.id, id), eq(articles.sectionId, sectionId)))
    }
  })

  await invalidatePublicContentCache()
  return { ok: true }
})
