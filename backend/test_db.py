import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from backend.models import User
from backend.config import settings
from backend.security import hash_password

async def test():
    engine = create_async_engine(settings.database_url)
    session_maker = async_sessionmaker(engine)
    async with session_maker() as session:
        user = User(email='test_script@example.com', hashed_password=hash_password('test'))
        session.add(user)
        try:
            await session.commit()
            print('Success')
        except Exception as e:
            print(f'Error: {e}')

asyncio.run(test())
