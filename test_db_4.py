import asyncio
from dotenv import load_dotenv

load_dotenv("backend/.env")

from database import init_pool, get_pool

async def test():
    try:
        pool = await init_pool()
        if pool is None:
            print("init_pool returned None, meaning it caught an error internally.")
        else:
            print("init_pool succeeded.")
            print(f"Pool state: {pool}")
    except Exception as e:
        print(f"FAILED: {repr(e)}")

asyncio.run(test())
