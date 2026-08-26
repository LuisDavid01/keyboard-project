import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { db } from '#/server/db'
import { admin } from "better-auth/plugins"
import * as schema from '#/server/schema.ts'

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema: schema
	}),
	emailAndPassword: {
		enabled: true,
	},
	plugins: [
		admin(),
		tanstackStartCookies(),

	],
})
