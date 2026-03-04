import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv("backend/.env")

async def test():
    try:
        conn = await asyncpg.connect(
            host=os.getenv("DB_HOST"),
            port=int(os.getenv("DB_PORT", 5432)),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
            database="tai_data_api_db",
        )
        schemas = await conn.fetch("SELECT schema_name FROM information_schema.schemata;")
        print([s["schema_name"] for s in schemas if s["schema_name"] not in ("pg_catalog", "information_schema", "pg_toast")])
        await conn.close()
    except Exception as e:
        print(f"FAILED: {repr(e)}")

asyncio.run(test())
