import asyncio, os, sys
sys.path.insert(0, r"h:\movies\New folder\backend")
os.environ['LOGFIRE_IGNORE_NO_CONFIG'] = '1'
import database

async def main():
    await database.init_pool()
    pool = database.get_pool()

    # Check actual date ranges in the data
    rows = await pool.fetch("""
        SELECT 
            MIN(to_timestamp(NULLIF(regexp_replace(payload::json->>'CreationDate','[^0-9]','','g'),'')::bigint / 1000)) AS min_creation,
            MAX(to_timestamp(NULLIF(regexp_replace(payload::json->>'CreationDate','[^0-9]','','g'),'')::bigint / 1000)) AS max_creation,
            MIN(synced_at) AS min_synced,
            MAX(synced_at) AS max_synced,
            COUNT(*) AS total
        FROM sap_sap.sap_data
    """)
    print("=== sap_data date range ===")
    for r in rows:
        print(f"CreationDate range: {r['min_creation']} to {r['max_creation']}")
        print(f"synced_at range:    {r['min_synced']} to {r['max_synced']}")
        print(f"Total rows:         {r['total']}")

    # Check unique months in CreationDate
    rows2 = await pool.fetch("""
        SELECT 
            DATE_TRUNC('month', to_timestamp(
                NULLIF(regexp_replace(payload::json->>'CreationDate','[^0-9]','','g'),'')::bigint / 1000
            )) AS month,
            COUNT(*) as cnt
        FROM sap_sap.sap_data
        WHERE payload::json->>'CreationDate' IS NOT NULL
          AND payload::json->>'CreationDate' != ''
        GROUP BY 1
        ORDER BY 1
    """)
    print("\n=== Months available in CreationDate ===")
    for r in rows2:
        print(f"  {r['month'].strftime('%Y-%m') if r['month'] else 'NULL'}: {r['cnt']} rows")

asyncio.run(main())
