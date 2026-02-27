import sqlite3

conn = sqlite3.connect('data/grievance.db')
cur = conn.cursor()

cur.execute('PRAGMA table_info(complaints)')
cols = {row[1] for row in cur.fetchall()}
print('Existing columns:', sorted(cols))

# Add missing columns if they don't exist
migrations = [
    ('user_id', 'INTEGER'),
    ('location_source', 'TEXT DEFAULT "manual"'),
    ('location_accuracy', 'REAL'),
    ('municipality', 'TEXT DEFAULT "Amravati Municipal Corporation"'),
    ('supporters', 'INTEGER DEFAULT 1'),
]

for col, typedef in migrations:
    if col not in cols:
        print(f'Adding missing column: {col}')
        cur.execute(f'ALTER TABLE complaints ADD COLUMN {col} {typedef}')
    else:
        print(f'Column already exists: {col}')

conn.commit()

# Verify final schema
cur.execute('PRAGMA table_info(complaints)')
print('Final columns:', [row[1] for row in cur.fetchall()])
conn.close()
print('Migration complete.')
