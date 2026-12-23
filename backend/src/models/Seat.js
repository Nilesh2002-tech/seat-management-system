const pool = require('../config/database');
class Seat {
 static async getAllSeats() {
  await pool.query('SELECT clean_expired_locks()');
  const r = await pool.query(`SELECT s.*, CASE WHEN sl.seat_id IS NULL THEN 'free' ELSE 'locked' END AS lock_status FROM seats s LEFT JOIN seat_locks sl ON sl.seat_id=s.id AND sl.expires_at>CURRENT_TIMESTAMP ORDER BY s.row_label,s.seat_number`);
  return r.rows;
 }
 static async getAvailableSeats() {
  const r=await pool.query(`SELECT s.* FROM seats s WHERE s.status='available' AND NOT EXISTS (SELECT 1 FROM seat_locks sl WHERE sl.seat_id=s.id AND sl.expires_at>CURRENT_TIMESTAMP) ORDER BY s.row_label,s.seat_number`); return r.rows;
 }
 static async lockSeats(seatIds,userSession) {
  if (!Array.isArray(seatIds)||!seatIds.length) throw new Error('At least one seat must be selected');
  const ids=[...new Set(seatIds.map(Number))];
  if(ids.some(id=>!Number.isInteger(id)||id<=0)||ids.length!==seatIds.length) throw new Error('Seat IDs must be unique positive integers');
  const c=await pool.connect(); try { await c.query('BEGIN'); await c.query('SELECT clean_expired_locks()');
   const s=await c.query('SELECT id,status FROM seats WHERE id=ANY($1::int[]) ORDER BY id FOR UPDATE',[ids]);
   if(s.rows.length!==ids.length||s.rows.some(x=>x.status!=='available')) throw new Error('Some seats are not available');
   const l=await c.query('SELECT seat_id FROM seat_locks WHERE seat_id=ANY($1::int[]) AND expires_at>CURRENT_TIMESTAMP',[ids]);
   if(l.rows.length) throw new Error('Some seats are already locked');
   const expiresAt=new Date(Date.now()+600000);
   for(const id of ids) await c.query('INSERT INTO seat_locks(seat_id,user_session,expires_at) VALUES($1,$2,$3)',[id,userSession,expiresAt]);
   await c.query('COMMIT'); return {success:true,message:'Seats locked successfully',expiresAt};
  } catch(e){await c.query('ROLLBACK');throw e;} finally{c.release();}
 }
 static async getSeatsByIds(ids){const r=await pool.query('SELECT * FROM seats WHERE id=ANY($1::int[]) ORDER BY row_label,seat_number',[ids]);return r.rows;}
 static async updateSeatStatus(ids,status){const r=await pool.query('UPDATE seats SET status=$1 WHERE id=ANY($2::int[]) RETURNING *',[status,ids]);return r.rows;}
}
module.exports=Seat;
