# Prisma Production Database Runbook

This runbook documents the Obrive production database incident and the safe process for adding Prisma schema changes without deleting existing data.

## Incident Summary

The production PostgreSQL database already contained application tables and data, but it did not contain Prisma's `_prisma_migrations` table. The repository contained historical migration files, while the database had been changed partly through direct SQL/setup scripts and possibly `prisma db push`. As a result, `prisma migrate deploy` stopped with `P3005` instead of applying migrations.

The database was backed up with PostgreSQL 16 tools and synchronized to the current Prisma schema with:

```bash
pnpm exec prisma db push --skip-generate
```

This repaired the schema for the current application, but it did not create migration history.

## What the Prisma Commands Do

```bash
pnpm exec prisma migrate status
```

Read-only check of database connectivity, migration files, and migration history.

```bash
pnpm exec prisma migrate deploy
```

Runs migration SQL files that are not recorded as applied. It expects a new/managed database or a correctly baselined existing database. It does not infer that an existing table came from a migration.

```bash
pnpm exec prisma db push --skip-generate
```

Synchronizes the database directly to `schema.prisma`. It does not run migration files and does not create normal migration history. Do not use it as the routine production deployment mechanism.

```bash
pnpm exec prisma generate
```

Regenerates the Prisma Client package from `schema.prisma`; it does not change database tables or data.

## Safe Production Procedure

Run these commands from the backend directory:

```bash
cd /var/www/obrive-backend/backend
```

### 1. Confirm the database target

Prisma reads `backend/.env`. For PostgreSQL CLI tools, remove Prisma's `schema=public` URL parameter because `pg_dump` does not accept it:

```bash
url=$(sed -n 's/^DATABASE_URL=//p' .env)
url="${url#\"}"
url="${url%\"}"
url="${url%%\?*}"

psql "$url" -c 'SELECT current_database(), current_user;'
```

Do not run `psql "$url"` in a new shell before defining `url`; shell variables do not persist between shell sessions.

### 2. Create and verify a backup

Use a `pg_dump` version equal to or newer than the server. In this incident the server was PostgreSQL 16.14, so `/usr/pgsql-16/bin/pg_dump` was required:

```bash
/usr/pgsql-16/bin/pg_dump \
  --dbname="$url" \
  --format=custom \
  --file=/root/obrive_db_before_prisma_change.dump

ls -lh /root/obrive_db_before_prisma_change.dump
/usr/pgsql-16/bin/pg_restore \
  --list /root/obrive_db_before_prisma_change.dump | head -20
```

A zero-byte dump is not a valid backup. Never continue to schema changes until a non-zero backup exists.

### 3. Inspect before changing

```bash
pnpm exec prisma migrate status
psql "$url" -c '\dt'
psql "$url" -c "SELECT to_regclass('_prisma_migrations');"
```

If the database is non-empty and `_prisma_migrations` is absent, do not blindly run `migrate deploy`. If the database is already in production, do not use `migrate dev`, `--accept-data-loss`, or `--force-reset`.

### 4. Preferred path for a healthy migration history

On a development copy of the production database, reconcile the schema and migration history. Review every generated SQL statement. Once the database is correctly baselined, commit migration files and deploy them on production:

```bash
pnpm exec prisma migrate deploy
pnpm exec prisma generate
pm2 restart <backend-process-name> --update-env
```

`migrate resolve --applied <migration>` is metadata-only, but it is safe only when the complete effect of that migration already exists in the target database. Never mark a migration applied merely because one or two of its tables exist.

### 5. Emergency schema synchronization

If the current database is backed up and the immediate requirement is to make the running application match the committed schema, use:

```bash
pnpm exec prisma db push --skip-generate
pnpm exec prisma generate
pm2 restart <backend-process-name> --update-env
```

Review the command output. Stop if it reports data loss, dropping tables/columns, resetting the database, or recreating objects unexpectedly. Never add `--accept-data-loss` or `--force-reset` in production.

After an emergency `db push`, migration history still needs a deliberate baseline. Do not assume that `migrate deploy` will work immediately, and do not mark all historical migrations applied without comparing their complete SQL effects with the database.

## PostgreSQL CLI Details

`DATABASE_URL` may contain Prisma's parameter:

```text
?schema=public
```

Prisma accepts it; `pg_dump` does not. Strip the query string for PostgreSQL CLI tools. Also, `.env` is loaded by Prisma, not by the shell; an unset `$DATABASE_URL` or `$url` can make `psql` try the Linux user `root`.

The repository also contains direct SQL setup code such as `apply_migration.js`. Such scripts can create tables without recording Prisma migration history. Treat them as migration drift and review them before using them again.

## Future Development and Deployment Workflow

Create migrations locally:

```bash
cd backend
pnpm exec prisma migrate dev --name describe_the_change
pnpm exec prisma generate
```

Review the generated `migration.sql`, especially any `DROP`, destructive `ALTER`, enum replacement, or non-null column added to a populated table. Commit `schema.prisma` and the migration directory:

```bash
git add backend/prisma/schema.prisma backend/prisma/migrations
git commit -m "Add database migration"
git push origin naman-feature
```

Deploy on the server:

```bash
cd /var/www/obrive-backend/backend
git pull origin naman-feature
pnpm install --frozen-lockfile
pnpm exec prisma migrate status
pnpm exec prisma migrate deploy
pnpm exec prisma generate
pm2 restart <backend-process-name> --update-env
```

Use `pnpm exec` when pnpm manages the project. `npx` is not required.

## Security Notes

Never commit `.env`, database URLs, passwords, tokens, or password hashes. A database password exposed in chat, shell history, logs, or a ticket must be rotated. When changing a user password, store a bcrypt hash, never plaintext:

```js
const hash = await bcrypt.hash(newPassword, 10);
```

## Incident Lessons

1. Schema synchronization and migration history are separate concerns.
2. A partially applied historical migration must not be marked applied until every table, column, index, enum, and foreign key from that migration is verified.
3. Production backups must use a compatible PostgreSQL client.
4. Direct SQL scripts and `db push` can cause migration drift.
5. PM2-managed services should be restarted, not started a second time with `pnpm start`.
