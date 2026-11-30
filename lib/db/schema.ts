import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const userAnime = pgTable(
  'user_anime',
  {
    id: text('id').primaryKey(),
    userId: text('userId').notNull(),
    animeId: text('animeId').notNull(),
    title: text('title').notNull(),
    coverImage: text('coverImage'),
    synopsis: text('synopsis'),
    addedAt: timestamp('addedAt').notNull().defaultNow(),
  },
  (table) => [uniqueIndex('user_anime_user_id_anime_id_key').on(table.userId, table.animeId)],
)

export const animeWordProgress = pgTable(
  'anime_word_progress',
  {
    userId: text('userId').notNull(),
    animeId: text('animeId').notNull(),
    word: text('word').notNull(),
    level: integer('level').notNull().default(0),
    occurrences: integer('occurrences').notNull().default(1),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.animeId, table.word] })],
)
