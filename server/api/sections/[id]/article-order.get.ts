import { asc, eq } from 'drizzle-orm'
import { articles, sections } from '../../../database/schema'

export default defineEventHandler(async event => {
  await requireUser(event)
  const sectionId = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(sectionId) || sectionId <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category id' })
  }

  const rows = await useDb().select({
    id: articles.id,
    title: articles.title,
    status: articles.status
  }).from(sections)
    .leftJoin(articles, eq(articles.sectionId, sections.id))
    .where(eq(sections.id, sectionId))
    .orderBy(asc(articles.position), asc(articles.id))

  if (!rows.length) throw createError({ statusCode: 404, statusMessage: 'Category not found' })
  return rows.filter(row => row.id !== null)
})
