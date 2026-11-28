/**
 * TEARS Foundation — Express REST API Server
 * Port: 3000  |  Storage: PostgreSQL (with in-memory fallback)
 *
 * Routes:
 *  GET    /api/health
 *
 *  Volunteers
 *    GET    /api/volunteers
 *    GET    /api/volunteers/:id
 *    POST   /api/volunteers
 *    PUT    /api/volunteers/:id
 *    DELETE /api/volunteers/:id
 *
 *  Supplies Donations
 *    GET    /api/donations
 *    GET    /api/donations/:id
 *    POST   /api/donations
 *    PUT    /api/donations/:id
 *    DELETE /api/donations/:id
 *
 *  Memberships
 *    GET    /api/memberships
 *    GET    /api/memberships/:id
 *    POST   /api/memberships
 *    PUT    /api/memberships/:id
 *    DELETE /api/memberships/:id
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── PostgreSQL Connection & Schema Init ──────────────────────────────────────
const POSTGRES_URI = process.env.POSTGRES_URI || process.env.DATABASE_URL || '';
const pool = new Pool({
  connectionString: POSTGRES_URI,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});
let dbConnected = false;

pool.on('error', (err) => {
  console.error('❌  PostgreSQL pool error:', err.message);
  dbConnected = false;
});

async function initDatabase() {
  if (!POSTGRES_URI) {
    console.warn('⚠️  POSTGRES_URI is not set in server/.env. Running in in-memory mode.');
    return;
  }
  try {
    await pool.query('SELECT 1');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS volunteers (
        id SERIAL PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        mobile TEXT NOT NULL,
        dob TEXT,
        city TEXT NOT NULL,
        occupation TEXT,
        motivation TEXT NOT NULL,
        contribution_areas TEXT,
        preferred_days TEXT,
        hours_per_week TEXT,
        experience TEXT,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS supply_pledges (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(120) NOT NULL,
        mobile VARCHAR(20) NOT NULL,
        email VARCHAR(150) NOT NULL,
        city VARCHAR(120) NOT NULL,
        address TEXT NOT NULL,
        item_categories TEXT NOT NULL,
        quantity VARCHAR(255) NOT NULL,
        item_condition VARCHAR(100),
        handover_method VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS memberships (
        id SERIAL PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        mobile TEXT NOT NULL,
        dob TEXT,
        address TEXT,
        pincode VARCHAR(10),
        city TEXT,
        state TEXT,
        occupation TEXT,
        pan_number VARCHAR(20),
        member_code VARCHAR(50),
        amount INTEGER DEFAULT 1000,
        payment_method TEXT,
        transaction_id TEXT,
        payment_status TEXT DEFAULT 'pending',
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`
      ALTER TABLE memberships
        ADD COLUMN IF NOT EXISTS pincode VARCHAR(10),
        ADD COLUMN IF NOT EXISTS state TEXT,
        ADD COLUMN IF NOT EXISTS pan_number VARCHAR(20),
        ADD COLUMN IF NOT EXISTS member_code VARCHAR(50),
        ADD COLUMN IF NOT EXISTS amount INTEGER DEFAULT 1000;
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS monetary_donations (
        id SERIAL PRIMARY KEY,
        amount INTEGER NOT NULL,
        full_name VARCHAR(120) NOT NULL,
        email VARCHAR(150) NOT NULL,
        mobile VARCHAR(20) NOT NULL,
        address TEXT NOT NULL,
        pincode VARCHAR(10) NOT NULL,
        city VARCHAR(120) NOT NULL,
        state VARCHAR(120) NOT NULL,
        pan_number VARCHAR(20),
        citizen_declared BOOLEAN DEFAULT TRUE,
        payment_status VARCHAR(50) DEFAULT 'pending',
        transaction_id VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    dbConnected = true;
    console.log('✅  Connected to PostgreSQL (tables ready)');
  } catch (err) {
    dbConnected = false;
    console.error('❌  PostgreSQL connection error:', err.message);
  }
}

initDatabase();


// ─── Serve static website (client/) ──────────────────────────────────────────
const staticPath = path.resolve(__dirname, '..', 'client');
app.use(express.static(staticPath));

// Root → homepage
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// ─── In-Memory Stores ─────────────────────────────────────────────────────────
let volunteers = [];
let donations = [];
let monetaryDonations = [];
let memberships = [];
let nextId = { volunteers: 1, donations: 1, monetaryDonations: 1, memberships: 1 };

// ─── Helpers ──────────────────────────────────────────────────────────────────
const stamp = () => new Date().toISOString();
const notFound = (res, entity, id) =>
  res.status(404).json({ success: false, message: `${entity} with id ${id} not found.` });

// ══════════════════════════════════════════════════════════════════════════════
//  HEALTH
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/health', async (_req, res) => {
  if (dbConnected) {
    try {
      const [v, d, md, m] = await Promise.all([
        pool.query('SELECT COUNT(*)::int AS count FROM volunteers'),
        pool.query('SELECT COUNT(*)::int AS count FROM supply_pledges'),
        pool.query('SELECT COUNT(*)::int AS count FROM monetary_donations'),
        pool.query('SELECT COUNT(*)::int AS count FROM memberships'),
      ]);
      return res.json({
        status: 'ok',
        database: 'postgresql',
        message: 'TEARS Foundation API is running (PostgreSQL connected).',
        port: PORT,
        counts: {
          volunteers: v.rows[0].count,
          donations: d.rows[0].count,
          monetaryDonations: md.rows[0].count,
          memberships: m.rows[0].count,
        },
      });
    } catch (err) {
      console.error('PostgreSQL health check error:', err.message);
    }
  }
  res.json({
    status: 'ok',
    database: 'in-memory',
    message: 'TEARS Foundation API is running (in-memory fallback mode).',
    port: PORT,
    counts: {
      volunteers: volunteers.length,
      donations: donations.length,
      memberships: memberships.length,
    },
  });
});

// ══════════════════════════════════════════════════════════════════════════════
//  VOLUNTEERS
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/volunteers', async (_req, res) => {
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM volunteers ORDER BY id DESC');
      return res.json({ success: true, count: rows.length, data: rows });
    } catch (e) {
      console.error('PostgreSQL fetch volunteers error:', e.message);
    }
  }
  res.json({ success: true, count: volunteers.length, data: [...volunteers].reverse() });
});

app.get('/api/volunteers/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      if (rows.length === 0) return notFound(res, 'Volunteer', id);
      return res.json({ success: true, data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL fetch volunteer error:', e.message);
    }
  }
  const record = volunteers.find(v => v.id === id);
  if (!record) return notFound(res, 'Volunteer', id);
  res.json({ success: true, data: record });
});

app.post('/api/volunteers', async (req, res) => {
  const body = req.body || {};
  // Support both camelCase (client/js/volunteer.js) and snake_case payloads
  const full_name = (body.full_name ?? body.fullName ?? '').trim();
  const email = (body.email ?? '').trim().toLowerCase();
  const mobile = (body.mobile ?? '').trim();
  const dob = body.dob ? String(body.dob).trim() : null;
  const city = (body.city ?? '').trim();
  const occupation = body.occupation ? String(body.occupation).trim() : null;
  const motivation = (body.motivation ?? '').trim();
  const rawAreas = body.contribution_areas ?? body.interests;
  const contribution_areas = Array.isArray(rawAreas)
    ? rawAreas.join(', ')
    : (rawAreas ? String(rawAreas).trim() : null);
  const preferred_days = (body.preferred_days ?? body.preferredDays)
    ? String(body.preferred_days ?? body.preferredDays).trim()
    : null;
  const hours_per_week = (body.hours_per_week ?? body.hours)
    ? String(body.hours_per_week ?? body.hours).trim()
    : null;
  const experience = body.experience ? String(body.experience).trim() : null;

  if (!full_name || !email || !mobile || !city || !motivation) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in all required fields marked with an asterisk (*).',
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email address.' });
  }

  if (dbConnected) {
    try {
      const query = `
        INSERT INTO volunteers (
          full_name, email, mobile, dob, city, occupation,
          motivation, contribution_areas, preferred_days, hours_per_week, experience
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *;
      `;
      const values = [
        full_name, email, mobile, dob, city, occupation,
        motivation, contribution_areas, preferred_days, hours_per_week, experience,
      ];
      const result = await pool.query(query, values);
      const inserted = result.rows[0];
      console.log(`📋  New volunteer #${inserted.id} (PostgreSQL): ${inserted.full_name}`);
      return res.status(201).json({
        success: true,
        message: 'Volunteer registered successfully!',
        data: inserted,
        volunteer: inserted,
      });
    } catch (err) {
      console.error('Database insertion error (volunteers):', err.message);
      return res.status(500).json({
        success: false,
        message: 'Server database error: ' + err.message,
      });
    }
  }

  // In-memory fallback when PostgreSQL is unavailable
  const record = {
    id: nextId.volunteers++,
    full_name,
    email,
    mobile,
    dob,
    city,
    occupation,
    motivation,
    contribution_areas,
    preferred_days,
    hours_per_week,
    experience,
    submitted_at: stamp(),
  };
  volunteers.push(record);
  console.log(`📋  New volunteer #${record.id} (in-memory): ${record.full_name}`);
  res.status(201).json({
    success: true,
    message: 'Application received (in-memory mode).',
    data: record,
    volunteer: record,
  });
});

app.put('/api/volunteers/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const allowed = [
        'full_name', 'email', 'mobile', 'dob', 'city', 'occupation',
        'motivation', 'contribution_areas', 'preferred_days', 'hours_per_week', 'experience',
      ];
      const fields = Object.keys(req.body || {}).filter(k => allowed.includes(k));
      if (fields.length === 0) {
        return res.status(400).json({ success: false, message: 'No valid fields to update.' });
      }
      const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
      const values = [id, ...fields.map(f => req.body[f])];
      const { rows } = await pool.query(
        `UPDATE volunteers SET ${setClause} WHERE id = $1 RETURNING *`,
        values
      );
      if (rows.length === 0) return notFound(res, 'Volunteer', id);
      return res.json({ success: true, message: 'Updated.', data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL update volunteer error:', e.message);
      return res.status(500).json({ success: false, message: 'Database update error.' });
    }
  }
  const idx = volunteers.findIndex(v => v.id === id);
  if (idx === -1) return notFound(res, 'Volunteer', id);
  volunteers[idx] = { ...volunteers[idx], ...req.body, id: volunteers[idx].id };
  res.json({ success: true, message: 'Updated.', data: volunteers[idx] });
});

app.delete('/api/volunteers/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rowCount } = await pool.query('DELETE FROM volunteers WHERE id = $1', [id]);
      if (rowCount === 0) return notFound(res, 'Volunteer', id);
      return res.json({ success: true, message: `Volunteer #${id} deleted.` });
    } catch (e) {
      console.error('PostgreSQL delete volunteer error:', e.message);
      return res.status(500).json({ success: false, message: 'Database delete error.' });
    }
  }
  const idx = volunteers.findIndex(v => v.id === id);
  if (idx === -1) return notFound(res, 'Volunteer', id);
  volunteers.splice(idx, 1);
  res.json({ success: true, message: `Volunteer #${id} deleted.` });
});

// ══════════════════════════════════════════════════════════════════════════════
//  SUPPLIES DONATIONS (supply_pledges)
// ══════════════════════════════════════════════════════════════════════════════
app.get(['/api/donations', '/api/supply-pledges'], async (_req, res) => {
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM supply_pledges ORDER BY id DESC');
      return res.json({ success: true, count: rows.length, data: rows });
    } catch (e) {
      console.error('PostgreSQL fetch supply_pledges error:', e.message);
    }
  }
  res.json({ success: true, count: donations.length, data: [...donations].reverse() });
});

app.get(['/api/donations/:id', '/api/supply-pledges/:id'], async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM supply_pledges WHERE id = $1', [id]);
      if (rows.length === 0) return notFound(res, 'Supply pledge', id);
      return res.json({ success: true, data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL fetch supply_pledge error:', e.message);
    }
  }
  const record = donations.find(d => d.id === id);
  if (!record) return notFound(res, 'Supply pledge', id);
  res.json({ success: true, data: record });
});

app.post(['/api/donations', '/api/supply-pledges'], async (req, res) => {
  const body = req.body || {};
  const full_name = (body.full_name ?? body.fullName ?? '').trim();
  const mobile = (body.mobile ?? '').trim();
  const email = (body.email ?? '').trim().toLowerCase();
  const city = (body.city ?? '').trim();
  const address = (body.address ?? '').trim();
  const rawCats = body.item_categories ?? body.itemCategories ?? body.donationItems;
  const item_categories = Array.isArray(rawCats)
    ? rawCats.map(c => (typeof c === 'string' ? c : c.item)).filter(Boolean).join(', ')
    : (rawCats ? String(rawCats).trim() : '');
  const quantity = (body.quantity ?? '').trim();
  const item_condition = (body.item_condition ?? body.itemCondition ?? body.condition)
    ? String(body.item_condition ?? body.itemCondition ?? body.condition).trim()
    : null;
  const handover_method = (body.handover_method ?? body.handoverMethod ?? body.handover)
    ? String(body.handover_method ?? body.handoverMethod ?? body.handover).trim()
    : null;
  const notes = (body.notes ?? body.additionalNote ?? body.additional_note)
    ? String(body.notes ?? body.additionalNote ?? body.additional_note).trim()
    : null;

  if (!full_name || !mobile || !email || !city || !address || !item_categories || !quantity) {
    return res.status(400).json({
      success: false,
      message: 'Required: full_name, mobile, email, city, address, item_categories, quantity',
    });
  }

  if (dbConnected) {
    try {
      const { rows } = await pool.query(
        `INSERT INTO supply_pledges (
           full_name, mobile, email, city, address,
           item_categories, quantity, item_condition, handover_method, notes
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          full_name, mobile, email, city, address,
          item_categories, quantity, item_condition, handover_method, notes,
        ]
      );
      console.log(`📦  New supply pledge #${rows[0].id} (PostgreSQL): ${rows[0].full_name}`);
      return res.status(201).json({
        success: true,
        message: 'Supply pledge registered. We will contact you soon.',
        data: rows[0],
      });
    } catch (e) {
      console.error('PostgreSQL insert supply_pledges error:', e.message);
      return res.status(500).json({ success: false, message: 'Server database error: ' + e.message });
    }
  }

  const record = {
    id: nextId.donations++,
    full_name,
    mobile,
    email,
    city,
    address,
    item_categories,
    quantity,
    item_condition,
    handover_method,
    notes,
    created_at: stamp(),
  };

  donations.push(record);
  console.log(`📦  New supply pledge #${record.id} (in-memory): ${record.full_name}`);
  res.status(201).json({
    success: true,
    message: 'Supply pledge registered. We will contact you soon.',
    data: record,
  });
});

app.put(['/api/donations/:id', '/api/supply-pledges/:id'], async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const allowed = [
        'full_name', 'mobile', 'email', 'city', 'address',
        'item_categories', 'quantity', 'item_condition', 'handover_method', 'notes',
      ];
      const fields = Object.keys(req.body || {}).filter(k => allowed.includes(k));
      if (fields.length === 0) {
        return res.status(400).json({ success: false, message: 'No valid fields to update.' });
      }
      const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
      const values = [id, ...fields.map(f => req.body[f])];
      const { rows } = await pool.query(
        `UPDATE supply_pledges SET ${setClause} WHERE id = $1 RETURNING *`,
        values
      );
      if (rows.length === 0) return notFound(res, 'Supply pledge', id);
      return res.json({ success: true, message: 'Updated.', data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL update supply_pledges error:', e.message);
      return res.status(500).json({ success: false, message: 'Database update error.' });
    }
  }
  const idx = donations.findIndex(d => d.id === id);
  if (idx === -1) return notFound(res, 'Supply pledge', id);
  donations[idx] = { ...donations[idx], ...req.body, id: donations[idx].id };
  res.json({ success: true, message: 'Updated.', data: donations[idx] });
});

app.delete(['/api/donations/:id', '/api/supply-pledges/:id'], async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rowCount } = await pool.query('DELETE FROM supply_pledges WHERE id = $1', [id]);
      if (rowCount === 0) return notFound(res, 'Supply pledge', id);
      return res.json({ success: true, message: `Supply pledge #${id} deleted.` });
    } catch (e) {
      console.error('PostgreSQL delete supply_pledges error:', e.message);
      return res.status(500).json({ success: false, message: 'Database delete error.' });
    }
  }
  const idx = donations.findIndex(d => d.id === id);
  if (idx === -1) return notFound(res, 'Supply pledge', id);
  donations.splice(idx, 1);
  res.json({ success: true, message: `Supply pledge #${id} deleted.` });
});

// ══════════════════════════════════════════════════════════════════════════════
//  MEMBERSHIPS
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/memberships', async (_req, res) => {
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM memberships ORDER BY id DESC');
      return res.json({ success: true, count: rows.length, data: rows });
    } catch (e) {
      console.error('PostgreSQL fetch memberships error:', e.message);
    }
  }
  res.json({ success: true, count: memberships.length, data: [...memberships].reverse() });
});

app.get('/api/memberships/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM memberships WHERE id = $1', [id]);
      if (rows.length === 0) return notFound(res, 'Membership', id);
      return res.json({ success: true, data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL fetch membership error:', e.message);
    }
  }
  const record = memberships.find(m => m.id === id);
  if (!record) return notFound(res, 'Membership', id);
  res.json({ success: true, data: record });
});

app.post('/api/memberships', async (req, res) => {
  const body = req.body || {};
  const fullName = (body.fullName ?? body.full_name ?? '').trim();
  const email = (body.email ?? '').trim().toLowerCase();
  const mobile = (body.mobile ?? '').trim();
  const dob = body.dob ? String(body.dob).trim() : null;
  const address = body.address ? String(body.address).trim() : null;
  const pincode = body.pincode ? String(body.pincode).trim() : null;
  const city = body.city ? String(body.city).trim() : null;
  const state = body.state ? String(body.state).trim() : null;
  const occupation = body.occupation ? String(body.occupation).trim() : null;
  const panNumber = (body.panNumber ?? body.pan_number)
    ? String(body.panNumber ?? body.pan_number).trim().toUpperCase()
    : null;
  const memberCode = (body.memberCode ?? body.member_code)
    ? String(body.memberCode ?? body.member_code).trim()
    : null;
  const amount = Number(body.amount) || 1000;
  const paymentMethod = body.paymentMethod ?? body.payment_method ?? null;
  const transactionId = body.transactionId ?? body.transaction_id ?? null;

  if (!fullName || !email || !mobile) {
    return res.status(400).json({ success: false, message: 'Required: fullName, email, mobile' });
  }

  if (dbConnected) {
    try {
      const { rows } = await pool.query(
        `INSERT INTO memberships (
           full_name, email, mobile, dob, address, pincode, city, state,
           occupation, pan_number, member_code, amount, payment_method, transaction_id, payment_status
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending')
         RETURNING *`,
        [
          fullName, email, mobile, dob, address, pincode, city, state,
          occupation, panNumber, memberCode, amount, paymentMethod, transactionId,
        ]
      );
      console.log(`🤝  New membership #${rows[0].id} (PostgreSQL): ${rows[0].full_name}`);
      return res.status(201).json({
        success: true,
        message: 'Membership application received.',
        data: rows[0],
      });
    } catch (e) {
      console.error('PostgreSQL insert membership error:', e.message);
      return res.status(500).json({ success: false, message: 'Server database error: ' + e.message });
    }
  }

  const record = {
    id: nextId.memberships++,
    fullName,
    email,
    mobile,
    dob,
    address,
    pincode,
    city,
    state,
    occupation,
    panNumber,
    memberCode,
    amount,
    paymentMethod,
    transactionId,
    paymentStatus: 'pending',
    submittedAt: stamp(),
  };

  memberships.push(record);
  console.log(`🤝  New membership #${record.id}: ${record.fullName}`);
  res.status(201).json({ success: true, message: 'Membership application received.', data: record });
});

app.put('/api/memberships/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const allowed = [
        'full_name', 'email', 'mobile', 'dob', 'address', 'pincode', 'city', 'state',
        'occupation', 'pan_number', 'member_code', 'amount', 'payment_method', 'transaction_id', 'payment_status',
      ];
      const fields = Object.keys(req.body || {}).filter(k => allowed.includes(k));
      if (fields.length === 0) {
        return res.status(400).json({ success: false, message: 'No valid fields to update.' });
      }
      const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
      const values = [id, ...fields.map(f => req.body[f])];
      const { rows } = await pool.query(
        `UPDATE memberships SET ${setClause} WHERE id = $1 RETURNING *`,
        values
      );
      if (rows.length === 0) return notFound(res, 'Membership', id);
      return res.json({ success: true, message: 'Updated.', data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL update membership error:', e.message);
      return res.status(500).json({ success: false, message: 'Database update error.' });
    }
  }
  const idx = memberships.findIndex(m => m.id === id);
  if (idx === -1) return notFound(res, 'Membership', id);
  memberships[idx] = { ...memberships[idx], ...req.body, id: memberships[idx].id };
  res.json({ success: true, message: 'Updated.', data: memberships[idx] });
});

app.delete('/api/memberships/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rowCount } = await pool.query('DELETE FROM memberships WHERE id = $1', [id]);
      if (rowCount === 0) return notFound(res, 'Membership', id);
      return res.json({ success: true, message: `Membership #${id} deleted.` });
    } catch (e) {
      console.error('PostgreSQL delete membership error:', e.message);
      return res.status(500).json({ success: false, message: 'Database delete error.' });
    }
  }
  const idx = memberships.findIndex(m => m.id === id);
  if (idx === -1) return notFound(res, 'Membership', id);
  memberships.splice(idx, 1);
  res.json({ success: true, message: `Membership #${id} deleted.` });
});

// ══════════════════════════════════════════════════════════════════════════════
//  MONETARY DONATIONS (donate.html gateway)
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/monetary-donations', async (_req, res) => {
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM monetary_donations ORDER BY id DESC');
      return res.json({ success: true, count: rows.length, data: rows });
    } catch (e) {
      console.error('PostgreSQL fetch monetary_donations error:', e.message);
    }
  }
  res.json({ success: true, count: monetaryDonations.length, data: [...monetaryDonations].reverse() });
});

app.get('/api/monetary-donations/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rows } = await pool.query('SELECT * FROM monetary_donations WHERE id = $1', [id]);
      if (rows.length === 0) return notFound(res, 'Monetary donation', id);
      return res.json({ success: true, data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL fetch monetary_donation error:', e.message);
    }
  }
  const record = monetaryDonations.find(d => d.id === id);
  if (!record) return notFound(res, 'Monetary donation', id);
  res.json({ success: true, data: record });
});

app.post('/api/monetary-donations', async (req, res) => {
  const body = req.body || {};
  const amount = parseInt(body.amount, 10);
  const full_name = (body.full_name ?? body.fullName ?? '').trim();
  const email = (body.email ?? '').trim().toLowerCase();
  const mobile = (body.mobile ?? '').trim();
  const address = (body.address ?? '').trim();
  const pincode = (body.pincode ?? '').trim();
  const city = (body.city ?? '').trim();
  const state = (body.state ?? '').trim();
  const pan_number = (body.pan_number ?? body.panNumber)
    ? String(body.pan_number ?? body.panNumber).trim().toUpperCase()
    : null;
  const citizen_declared = body.citizen_declared !== false;

  if (!amount || amount <= 0 || !full_name || !email || !mobile || !address || !pincode || !city || !state) {
    return res.status(400).json({
      success: false,
      message: 'Required: amount, full_name, email, mobile, address, pincode, city, state',
    });
  }

  if (dbConnected) {
    try {
      const { rows } = await pool.query(
        `INSERT INTO monetary_donations (
           amount, full_name, email, mobile, address, pincode, city, state,
           pan_number, citizen_declared, payment_status
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')
         RETURNING *`,
        [amount, full_name, email, mobile, address, pincode, city, state, pan_number, citizen_declared]
      );
      console.log(`💛  New monetary donation #${rows[0].id} (PostgreSQL): ₹${rows[0].amount} by ${rows[0].full_name}`);
      return res.status(201).json({
        success: true,
        message: 'Donation details saved. Ready for gateway.',
        data: rows[0],
      });
    } catch (e) {
      console.error('PostgreSQL insert monetary_donations error:', e.message);
      return res.status(500).json({ success: false, message: 'Server database error: ' + e.message });
    }
  }

  const record = {
    id: nextId.monetaryDonations++,
    amount,
    full_name,
    email,
    mobile,
    address,
    pincode,
    city,
    state,
    pan_number,
    citizen_declared,
    payment_status: 'pending',
    transaction_id: null,
    created_at: stamp(),
  };
  monetaryDonations.push(record);
  console.log(`💛  New monetary donation #${record.id} (in-memory): ₹${record.amount} by ${record.full_name}`);
  res.status(201).json({
    success: true,
    message: 'Donation details saved. Ready for gateway.',
    data: record,
  });
});

app.put('/api/monetary-donations/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const allowed = ['payment_status', 'transaction_id'];
      const fields = Object.keys(req.body || {}).filter(k => allowed.includes(k));
      if (fields.length === 0) {
        return res.status(400).json({ success: false, message: 'No valid fields to update.' });
      }
      const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
      const values = [id, ...fields.map(f => req.body[f])];
      const { rows } = await pool.query(
        `UPDATE monetary_donations SET ${setClause} WHERE id = $1 RETURNING *`,
        values
      );
      if (rows.length === 0) return notFound(res, 'Monetary donation', id);
      return res.json({ success: true, message: 'Updated.', data: rows[0] });
    } catch (e) {
      console.error('PostgreSQL update monetary_donations error:', e.message);
      return res.status(500).json({ success: false, message: 'Database update error.' });
    }
  }
  const idx = monetaryDonations.findIndex(d => d.id === id);
  if (idx === -1) return notFound(res, 'Monetary donation', id);
  monetaryDonations[idx] = { ...monetaryDonations[idx], ...req.body, id: monetaryDonations[idx].id };
  res.json({ success: true, message: 'Updated.', data: monetaryDonations[idx] });
});

app.delete('/api/monetary-donations/:id', async (req, res) => {
  const id = +req.params.id;
  if (dbConnected) {
    try {
      const { rowCount } = await pool.query('DELETE FROM monetary_donations WHERE id = $1', [id]);
      if (rowCount === 0) return notFound(res, 'Monetary donation', id);
      return res.json({ success: true, message: `Monetary donation #${id} deleted.` });
    } catch (e) {
      console.error('PostgreSQL delete monetary_donations error:', e.message);
      return res.status(500).json({ success: false, message: 'Database delete error.' });
    }
  }
  const idx = monetaryDonations.findIndex(d => d.id === id);
  if (idx === -1) return notFound(res, 'Monetary donation', id);
  monetaryDonations.splice(idx, 1);
  res.json({ success: true, message: `Monetary donation #${id} deleted.` });
});

// ─── 404 catch-all ────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  TEARS Foundation API  →  http://localhost:${PORT}`);
  console.log('   GET  /api/health');
  console.log('   GET|POST|PUT|DELETE  /api/volunteers/:id?');
  console.log('   GET|POST|PUT|DELETE  /api/donations/:id?');
  console.log('   GET|POST|PUT|DELETE  /api/memberships/:id?\n');
});
