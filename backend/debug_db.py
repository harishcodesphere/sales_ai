import asyncio, asyncpg, os, json
from dotenv import load_dotenv

load_dotenv()


async def run():
    try:
        conn = await asyncpg.connect(
            host=os.getenv("DB_HOST", "4.240.80.20"),
            user=os.getenv("DB_USER", "postgres_admin"),
            password=os.getenv("DB_PASSWORD", ""),
            database=os.getenv("DB_NAME", "stagging_db"),
            port=5432,
        )
        print("Connected")

        # Check tables
        tables = await conn.fetch(
            "SELECT table_name FROM information_schema.tables WHERE table_schema = 'sap_sap'"
        )
        print("Tables:", [t["table_name"] for t in tables])

        await conn.close()
    except Exception as e:
        print("Error:", e)


if __name__ == "__main__":
    asyncio.run(run())
