import asyncio, os, sys
sys.path.insert(0, r"h:\movies\New folder\backend")
os.environ['LOGFIRE_IGNORE_NO_CONFIG'] = '1'
import database

async def main():
    await database.init_pool()
    pool = database.get_pool()

    # Test the EXTRACT approach for "march"
    rows = await pool.fetch("""
        SELECT 
            id,
            payload::json->>'SalesOrder' AS sales_order,
            to_timestamp(
                NULLIF(regexp_replace(payload::json->>'CreationDate','[^0-9]','','g'),'')::bigint / 1000
            )::date AS creation_date,
            payload::json->>'TotalNetAmount' AS total_amount
        FROM sap_sap.sap_data
        WHERE EXTRACT(MONTH FROM to_timestamp(
            NULLIF(regexp_replace(payload::json->>'CreationDate','[^0-9]','','g'),'')::bigint / 1000
        )) = 3
        ORDER BY creation_date
        LIMIT 5
    """)
    print(f"=== Orders in March (any year) — {len(rows)} found ===")
    for r in rows:
        print(f"  Order: {r['sales_order']}, Date: {r['creation_date']}, Amount: {r['total_amount']}")

asyncio.run(main())
