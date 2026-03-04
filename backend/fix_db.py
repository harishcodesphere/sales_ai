import asyncio, asyncpg, os
from dotenv import load_dotenv
load_dotenv()

async def run():
    try:
        conn = await asyncpg.connect(
            host=os.getenv('DB_HOST', '4.240.80.20'),
            user=os.getenv('DB_USER', 'postgres_admin'),
            password=os.getenv('DB_PASSWORD', ''),
            database=os.getenv('DB_NAME', 'stagging_db'),
            port=5432
        )
        print("Connected")
        
        # Create Tables
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS sap_sap."Themes" (
                id      SERIAL PRIMARY KEY,
                name    VARCHAR(100) NOT NULL,
                primary_color   VARCHAR(20) NOT NULL,
                secondary_color VARCHAR(20) NOT NULL,
                is_active       BOOLEAN DEFAULT FALSE,
                lmt     TIMESTAMP DEFAULT NOW()
            )
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS sap_sap."Widgets" (
                id      SERIAL PRIMARY KEY,
                name    VARCHAR(100) NOT NULL,
                type    VARCHAR(50) NOT NULL,
                size    VARCHAR(50) NOT NULL,
                config  JSONB,
                lmt     TIMESTAMP DEFAULT NOW()
            )
        """)
        print("Tables created successfully")
        
        await conn.close()
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    asyncio.run(run())
