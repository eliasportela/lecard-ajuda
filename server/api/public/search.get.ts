import { and, asc, eq, like, or } from 'drizzle-orm'
import { articles, spaces } from '../../database/schema'

export default defineEventHandler(async event => {
  const { q: query, space } = getQuery(event)
  const q = typeof query === 'string' ? query.trim().slice(0, 100) : ''
  if (q.length < 2) return []
  if (space !== undefined && (typeof space !== 'string' || !space)) return []

  const db = useDb()
  const firstPublicSpace = db.select({ id: spaces.id }).from(spaces)
    .where(eq(spaces.visibility, 'PUBLIC')).orderBy(asc(spaces.position), asc(spaces.id)).limit(1)
  const spaceFilter = space === undefined ? eq(spaces.id, firstPublicSpace) : eq(spaces.slug, space)

  return db.select({ id: articles.id, title: articles.title, slug: articles.slug, summary: articles.summary, spaceSlug: spaces.slug })
    .from(articles).innerJoin(spaces, eq(articles.spaceId, spaces.id))
    .where(and(spaceFilter, eq(articles.status, 'PUBLISHED'), eq(spaces.visibility, 'PUBLIC'), or(like(articles.title, `%${q}%`), like(articles.markdown, `%${q}%`)))).limit(30)
})
