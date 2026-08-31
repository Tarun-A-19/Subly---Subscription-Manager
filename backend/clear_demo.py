import psycopg2
conn = psycopg2.connect('postgresql://postgres:my_server_password@localhost:5432/subly_db')
cur = conn.cursor()
cur.execute("DELETE FROM users WHERE email='demo@subly.com'")
conn.commit()
print('Demo user hard-deleted from Postgres')
