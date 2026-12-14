DROP INDEX "categories_user_id_name_unique";--> statement-breakpoint
CREATE UNIQUE INDEX "categories_user_id_lower_name_unique" ON "categories" USING btree ("user_id",lower("name"));