-- `{ flex }` → `{ width: flex * 300 }`; every column now scales in proportion to its width
UPDATE "boards"
SET "table_setting" = (
  SELECT jsonb_agg(
    CASE
      WHEN "column"->'size' ? 'flex'
        THEN jsonb_set("column", '{size}', jsonb_build_object('width', ("column"->'size'->>'flex')::int * 300))
      ELSE "column"
    END
    ORDER BY "position"
  )
  FROM jsonb_array_elements("table_setting") WITH ORDINALITY AS "entry"("column", "position")
)
WHERE jsonb_array_length("table_setting") > 0;
