import { query, queryOne } from '../config/db.js';

function generateBookingCode() {
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  const numStr = Math.floor(1000 + Math.random() * 9000);
  return `BK-${randomStr}${numStr}`;
}

function normalizeDateYMD(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  return String(val).trim().slice(0, 10);
}

const GUIDE_CONFLICT_MESSAGE = 'This guide is already booked on that date. Please pick another guide or date.';

async function findGuideDateConflict(guideId, travelDateYMD, excludeBookingId = 0) {
  if (!guideId || !travelDateYMD) return null;
  return queryOne(
    `SELECT id, booking_code, travel_date
     FROM bookings
     WHERE guide_id = ?
       AND status = 'CONFIRMED'
       AND id != ?
       AND SUBSTR(travel_date, 1, 10) = ?
     LIMIT 1`,
    [Number(guideId), Number(excludeBookingId) || 0, travelDateYMD]
  );
}

export async function createBooking(req, res, next) {
  try {
    const { package_id, guide_id, travel_date, travelers_count, special_notes } = req.body;

    if (!package_id || !travel_date) {
      return res.status(400).json({ success: false, message: 'Package and travel date are required' });
    }

    const normalizedDate = normalizeDateYMD(travel_date);
    const assignedGuideId = guide_id ? Number(guide_id) : null;

    if (assignedGuideId) {
      const conflict = await findGuideDateConflict(assignedGuideId, normalizedDate, 0);
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: GUIDE_CONFLICT_MESSAGE
        });
      }
    }

    const pkg = await queryOne('SELECT id, price, title FROM packages WHERE id = ?', [package_id]);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    const count = Number(travelers_count) || 1;
    const total_amount = Number(pkg.price) * count;
    const booking_code = generateBookingCode();

    const result = await query(
      `INSERT INTO bookings (booking_code, user_id, package_id, guide_id, travel_date, travelers_count, total_amount, status, payment_status, special_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', 'DEMO_PAID', ?)`,
      [booking_code, req.user.id, package_id, assignedGuideId, normalizedDate, count, total_amount, special_notes || '']
    );

    // Trigger Notification (matches frontend unitINR * count rounding)
    const unitINR = Math.round((Number(pkg.price) * 83) / 100) * 100;
    const inrTotal = unitINR * count;
    const { createNotification } = await import('./notificationController.js');
    await createNotification(
      req.user.id,
      'Booking Confirmed!',
      `Your reservation for ${pkg.title} (${booking_code}) has been confirmed. Total: ₹${inrTotal.toLocaleString('en-IN')}`,
      'BOOKING'
    );

    const created = await queryOne(
      `SELECT b.*, p.title as package_title, p.cover_image as package_image 
       FROM bookings b 
       JOIN packages p ON b.package_id = p.id 
       WHERE b.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Booking completed successfully!',
      data: created
    });
  } catch (error) {
    next(error);
  }
}

export async function getUserBookings(req, res, next) {
  try {
    const bookings = await query(
      `SELECT b.*, p.title as package_title, p.cover_image, p.duration_days, d.name as destination_name, g_u.name as guide_name
       FROM bookings b
       JOIN packages p ON b.package_id = p.id
       JOIN destinations d ON p.destination_id = d.id
       LEFT JOIN guides g ON b.guide_id = g.id
       LEFT JOIN users g_u ON g.user_id = g_u.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
}

export async function getGuideBookings(req, res, next) {
  try {
    const guide = await queryOne('SELECT id FROM guides WHERE user_id = ?', [req.user.id]);
    if (!guide) {
      return res.status(404).json({ success: false, message: 'Guide profile not found' });
    }

    const bookings = await query(
      `SELECT b.*, p.title as package_title, p.cover_image, u.name as user_name, u.email as user_email, u.phone as user_phone
       FROM bookings b
       JOIN packages p ON b.package_id = p.id
       JOIN users u ON b.user_id = u.id
       WHERE b.guide_id = ?
       ORDER BY b.created_at DESC`,
      [guide.id]
    );

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
}

export async function getAllBookings(req, res, next) {
  try {
    const { status, search } = req.query;

    let sql = `
      SELECT b.*, p.title as package_title, p.cover_image, u.name as user_name, u.email as user_email, d.name as destination_name,
             a.category as activity_name, g_u.name as guide_name
      FROM bookings b
      JOIN packages p ON b.package_id = p.id
      JOIN users u ON b.user_id = u.id
      JOIN destinations d ON p.destination_id = d.id
      LEFT JOIN adventures a ON p.adventure_id = a.id
      LEFT JOIN guides g ON b.guide_id = g.id
      LEFT JOIN users g_u ON g.user_id = g_u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND b.status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (b.booking_code LIKE ? OR u.name LIKE ? OR p.title LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ' ORDER BY b.created_at DESC';

    const bookings = await query(sql, params);
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, guide_id } = req.body;

    if (status && !['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const existing = await queryOne(
      'SELECT id, user_id, status, guide_id, travel_date FROM bookings WHERE id = ?',
      [id]
    );
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Users may only cancel their own bookings; only ADMIN can confirm/complete or assign guides
    if (req.user.role !== 'ADMIN') {
      if (existing.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this booking' });
      }
      if (status && status !== 'CANCELLED') {
        return res.status(403).json({ success: false, message: 'Users may only cancel their own bookings' });
      }
      if (guide_id !== undefined) {
        return res.status(403).json({ success: false, message: 'Only administrators can assign guides' });
      }
    }

    const nextStatus = status || existing.status;
    const nextGuideId = guide_id === '' || guide_id === null ? null : (guide_id !== undefined ? Number(guide_id) : existing.guide_id);

    if (guide_id !== undefined && nextGuideId !== null) {
      const guideExists = await queryOne('SELECT id FROM guides WHERE id = ?', [nextGuideId]);
      if (!guideExists) {
        return res.status(404).json({ success: false, message: 'Assigned guide not found' });
      }
    }

    // Prevent double-booking a guide on the same travel date for CONFIRMED bookings
    if (nextStatus === 'CONFIRMED' && nextGuideId !== null) {
      const targetDate = normalizeDateYMD(existing.travel_date);
      const conflict = await findGuideDateConflict(nextGuideId, targetDate, id);
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: GUIDE_CONFLICT_MESSAGE
        });
      }
    }

    await query('UPDATE bookings SET status = ?, guide_id = ? WHERE id = ?', [nextStatus, nextGuideId, id]);
    const updated = await queryOne(
      `SELECT b.*, g_u.name as guide_name
       FROM bookings b
       LEFT JOIN guides g ON b.guide_id = g.id
       LEFT JOIN users g_u ON g.user_id = g_u.id
       WHERE b.id = ?`,
      [id]
    );

    res.json({ success: true, message: `Booking updated successfully`, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await queryOne('SELECT id, user_id FROM bookings WHERE id = ?', [id]);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role !== 'ADMIN' && booking.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    await query("UPDATE bookings SET status = 'CANCELLED' WHERE id = ?", [id]);
    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    next(error);
  }
}
