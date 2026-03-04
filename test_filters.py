import asyncio, os, sys
sys.path.insert(0, r"h:\movies\New folder\backend")
os.environ['LOGFIRE_IGNORE_NO_CONFIG'] = '1'
import database

async def main():
    await database.init_pool()
    pool = database.get_pool()

    rows = await pool.fetch("""
        SELECT DISTINCT service_name, entity_name 
        FROM sap_sap.sap_data
    """)
    print("Available service_name / entity_name combinations:")
    for r in rows:
        print(f"  {r['service_name']} / {r['entity_name']}")

    rows = await pool.fetch("""
        SELECT COUNT(*) 
        FROM sap_sap.sap_data 
        WHERE service_name = 'SalesOrder'
    """)
    print(f"\nRows where service_name is 'SalesOrder': {rows[0][0]}")
    
asyncio.run(main())
