const db = require("../../db");
const jwt = require("jsonwebtoken");

const tenantMiddleware = async (req, res, next) => {
  try {
    // 🧭 1. Extract Tenant ID from headers
    // const tenantUUID = req.headers['tenantid'];
    // if (!tenantUUID) {
    //   return res.status(400).json({ error: 'Tenant ID is required in the headers.' });
    // }

    // // 🧭 2. Validate Tenant
    // const tenantQuery = `
    //   SELECT id 
    //   FROM tenants 
    //   WHERE uuid = $1 AND isactive = true AND isdeleted = false;
    // `;
    // const { rows: tenantRows } = await db.buildQuery(tenantQuery, [tenantUUID]);
    // if (tenantRows.length === 0) {
    //   return res.status(404).json({ error: 'Invalid or inactive tenant ID.' });
    // }
    // req.tenantId = tenantRows[0].id;

    // 🧠 3. Extract Token from Authorization Header
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token missing or invalid.' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, 'V9jT6Tz6o5wOYOwsF3Gc_rVX1_e8OtFHFzFhXAfF1xM');
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }

    // ✅ 4. Attach user info to req
    req.user = {
      id: decoded?.userid || decoded?.id,
      role: decoded?.rolename ?.toLowerCase(),
      email: decoded?.email,
    };

    // 🧠 Additional optional validations
    if (!req.user.id || !req.user.role) {
      return res.status(401).json({ error: 'Invalid token payload.' });
    }

    // 🆕 NEW LOGIC: SINGLE DEVICE LOGIN CHECK
    // const { rows } = await db.buildQuery(
    //   `SELECT active_token FROM users WHERE id = $1`,
    //   [req.user.id]
    // );

    // if (!rows.length) {
    //   return res.status(401).json({ error: 'User not found.' });
    // }

    // const activeToken = rows[0].active_token;

    // // 🔴 If token does NOT match → logged in from another device
    // if (!activeToken || activeToken !== token) {
    //   return res.status(401).json({
    //     error: 'Session expired. Logged in from another device.',
    //     forceLogout: true
    //   });
    // }
    
    next();
  } catch (error) {
    console.error('❌ Error in tenant middleware:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = tenantMiddleware;
