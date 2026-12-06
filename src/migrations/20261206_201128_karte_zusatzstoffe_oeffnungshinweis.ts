import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`menu_items\` ADD \`additives\` text;`)
  await db.run(sql`ALTER TABLE \`opening_hours\` ADD \`note\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`menu_items\` DROP COLUMN \`additives\`;`)
  await db.run(sql`ALTER TABLE \`opening_hours\` DROP COLUMN \`note\`;`)
}
