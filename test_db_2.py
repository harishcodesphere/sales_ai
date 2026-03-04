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
            database="postgres",
        )
        databases = await conn.fetch("SELECT datname FROM pg_database WHERE datistemplate = false;")
        print([db["datname"] for db in databases])
        await conn.close()
    except Exception as e:
        print(f"FAILED: {repr(e)}")

asyncio.run(test())
