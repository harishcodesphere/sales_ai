import asyncio
import sys

sys.path.append(".")
from database import init_pool, execute_query, close_pool


async def main():
    await init_pool()
    r = await execute_query(
        "SELECT DISTINCT entity_name, service_name FROM sap_sap.sap_data"
    )
    print(r[0])
    r2 = await execute_query(
        "SELECT payload FROM sap_sap.sap_data WHERE entity_name = 'PurchaseOrder' LIMIT 1"
    )
    if r2[0]:
        print("PO:", r2[0][0])
    await close_pool()


asyncio.run(main())
