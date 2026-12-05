import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL || process.env.STORAGE_URL || process.env.POSTGRES_URL);

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await sql`SELECT * FROM versions ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    }
    if (req.method === 'POST') {
      const { project_name, version, changes } = req.body;
      const rows = await sql`
        INSERT INTO versions (project_name, version, changes)
        VALUES (${project_name}, ${version}, ${changes})
        RETURNING *`;
      return res.status(201).json(rows[0]);
    }
    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM versions WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
