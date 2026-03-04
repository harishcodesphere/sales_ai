import asyncio, os, sys
sys.path.insert(0, r"h:\movies\New folder\backend")
os.environ['LOGFIRE_IGNORE_NO_CONFIG'] = '1'
import database

async def main():
    await database.init_pool()
    rows = await database.get_pool().fetch("""
        SELECT 
            payload::json->>'CreationDate' AS raw_date,
            to_timestamp(
                NULLIF(regexp_replace(payload::json->>'CreationDate','[^0-9]','','g'),'')::bigint / 1000
            ) AS parsed_date
        FROM sap_sap.sap_data
        LIMIT 3
    """)
    for r in rows:
        print(f"Raw: {r['raw_date']}  =>  Parsed: {r['parsed_date']}")

asyncio.run(main())
