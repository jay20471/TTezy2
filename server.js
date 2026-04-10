const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ===== SQL SERVER CONFIG =====
const dbConfig = {
    user: 'myuser',
    password: '123',
    server: 'localhost',
    port: 1433,
    database: 'ttezyerp_db',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};
app.get('/api/erp/import', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const usersResult = await pool.request().query('SELECT * FROM Users');
        const ticketsResult = await pool.request().query('SELECT * FROM Tickets');

        res.json({
            users: usersResult.recordset,
            tickets: ticketsResult.recordset
            // remove comments since no table exists
        });
    } catch (err) {
        console.error("DB Import Error:", err);
        res.status(500).json({ error: err.message });
    }
});
// =====================================
// EXPORT API
// =====================================
app.post('/api/erp/export', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const { tickets, users, comments } = req.body;

        // ================= INSERT USERS =================
        for (const u of users || []) {
            await pool.request()
                .input('id', sql.VarChar, u.id)
                .input('name', sql.NVarChar, u.name)
                .input('fullName', sql.NVarChar, u.fullName)
                .input('email', sql.NVarChar, u.email)
                .input('phone', sql.NVarChar, u.phone)
                .input('address', sql.NVarChar, u.address)
                .input('role', sql.NVarChar, u.role)
                .input('password', sql.NVarChar, u.password)
                .query(`
                    IF NOT EXISTS (SELECT 1 FROM Users WHERE id = @id)
                    INSERT INTO Users
                    (id, name, fullName, email, phone, address, role, password)
                    VALUES
                    (@id, @name, @fullName, @email, @phone, @address, @role, @password)
                `);
        }

        // ================= INSERT TICKETS =================
        for (const t of tickets || []) {

            const commentCount = (comments || [])
                .filter(c => c.ticketId === t.id).length;

            await pool.request()
                .input('id', sql.VarChar, t.id)
                .input('title', sql.NVarChar, t.title)
                .input('description', sql.NVarChar, t.description)
                .input('priority', sql.NVarChar, t.priority)
                .input('status', sql.NVarChar, t.status)
                .input('createdBy', sql.VarChar, t.createdBy)
                .input('assignedTo', sql.VarChar, t.assignedTo)
                .input('createdAt', sql.DateTime, t.createdAt)
                .input('comments', sql.Int, commentCount)
                .query(`
                    IF NOT EXISTS (SELECT 1 FROM Tickets WHERE id = @id)
                    INSERT INTO Tickets
                    (id, title, description, priority, status,
                     createdBy, assignedTo, createdAt, comments)
                    VALUES
                    (@id, @title, @description, @priority, @status,
                     @createdBy, @assignedTo, @createdAt, @comments)
                `);
        }

        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Export failed' });
    }
});

// ===== START =====
app.listen(3000, () => {
    console.log('🚀 ERP API running at http://localhost:3000');
});