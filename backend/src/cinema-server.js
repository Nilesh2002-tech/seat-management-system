const express = require('express');
const cors = require('cors');
const { randomUUID, createHash } = require('crypto');
const pool = require('./config/database');
const app = express();
app.use(cors());
app.use(express.json({limit:'16kb'}));
app.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
const error=(status,message)=>Object.assign(new Error(message),{status});
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function guest(req){const key=req.get('X-Guest-Key');if(!uuid.test(key||''))throw error(400,'A valid guest session is required.');return createHash('sha256').update(key).digest('hex');}
function selection(req){const {showtimeId,seatIds}=req.body;if(!Number.isSafeInteger(showtimeId)||showtimeId<=0||!Array.isArray(seatIds)||seatIds.length<1||seatIds.length>8||new Set(seatIds).size!==seatIds.length||seatIds.some(x=>!Number.isSafeInteger(x)||x<=0))throw error(400,'Select between 1 and 8 unique seats.');return {showtimeId,seatIds};}
async function transaction(fn){const c=await pool.connect();try{await c.query('BEGIN');const result=await fn(c);await c.query('COMMIT');return result;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
const showFields='s.id,s.starts_at,m.title,m.id AS movie_id,c.name AS cinema,c.address,c.city,sc.name AS screen';
const joins=' FROM showtimes s JOIN movies m ON m.id=s.movie_id JOIN screens sc ON sc.id=s.screen_id JOIN cinemas c ON c.id=sc.cinema_id ';
async function seedShows(){await pool.query(
 "INSERT INTO showtimes(movie_id,screen_id,starts_at) SELECT m.id,sc.id,((now() AT TIME ZONE 'Asia/Kolkata')::date + d.n + t.h::time) AT TIME ZONE 'Asia/Kolkata' FROM movies m JOIN (VALUES ('coast',1),('midnight',2),('monsoon',3),('orbit',4),('signal',5),('summit',6),('the-gray-man',7)) AS assignment(movie_id,screen_number) ON assignment.movie_id=m.id JOIN screens sc ON split_part(sc.id,'-',2)::int=assignment.screen_number CROSS JOIN generate_series(0,6) d(n) CROSS JOIN (VALUES ('10:30'),('14:00'),('18:00'),('21:30')) t(h) ON CONFLICT DO NOTHING");}
app.get('/health',wrap(async(req,res)=>{await pool.query('SELECT 1 FROM movies LIMIT 1');res.json({status:'healthy',database:'connected'});}));
app.get('/api/cinema/movies',wrap(async(req,res)=>{res.json((await pool.query("SELECT * FROM movies ORDER BY CASE WHEN id='signal' THEN 0 ELSE 1 END,title")).rows);}));
app.get('/api/cinema/movies/:id/showtimes',wrap(async(req,res)=>{await seedShows();res.json((await pool.query('SELECT '+showFields+joins+' WHERE m.id=$1 AND s.starts_at>now() ORDER BY s.starts_at,c.name',[req.params.id])).rows);}));
app.get('/api/cinema/showtimes/:id/seats',wrap(async(req,res)=>{const session=guest(req);const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<=0)throw error(400,'Invalid showtime.');
 const show=(await pool.query('SELECT '+showFields+joins+' WHERE s.id=$1 AND s.starts_at>now()',[id])).rows[0];if(!show)throw error(404,'Showtime unavailable.');
 await pool.query('INSERT INTO show_seats(showtime_id,seat_id) SELECT s.id,cs.id FROM showtimes s JOIN cinema_seats cs ON cs.screen_id=s.screen_id WHERE s.id=$1 ON CONFLICT DO NOTHING',[id]);
 const seats=(await pool.query("SELECT cs.id,cs.row_label,cs.seat_number,cs.tier,cs.price,CASE WHEN ss.booking_id IS NOT NULL THEN 'booked' WHEN ss.expires_at>now() AND ss.holder_hash=$2 THEN 'yours' WHEN ss.expires_at>now() THEN 'held' ELSE 'available' END AS status FROM show_seats ss JOIN cinema_seats cs ON cs.id=ss.seat_id WHERE ss.showtime_id=$1 ORDER BY cs.row_label,cs.seat_number",[id,session])).rows;res.json({show,seats});}));
app.post('/api/cinema/holds',wrap(async(req,res)=>{const session=guest(req),{showtimeId,seatIds}=selection(req);const holdId=randomUUID();
 const result=await transaction(async c=>{const show=(await c.query('SELECT id FROM showtimes WHERE id=$1 AND starts_at>now()',[showtimeId])).rows[0];if(!show)throw error(409,'This show has started.');
 await c.query('INSERT INTO show_seats(showtime_id,seat_id) SELECT s.id,cs.id FROM showtimes s JOIN cinema_seats cs ON cs.screen_id=s.screen_id WHERE s.id=$1 ON CONFLICT DO NOTHING',[showtimeId]);
 const rows=(await c.query('SELECT ss.seat_id,ss.booking_id,ss.holder_hash,ss.expires_at>clock_timestamp() AS active,cs.price FROM show_seats ss JOIN cinema_seats cs ON cs.id=ss.seat_id WHERE showtime_id=$1 AND seat_id=ANY($2::int[]) ORDER BY seat_id FOR UPDATE OF ss',[showtimeId,seatIds])).rows;
 if(rows.length!==seatIds.length||rows.some(x=>x.booking_id||(x.active&&x.holder_hash!==session)))throw error(409,'One or more seats are no longer available. Refresh and try again.');
 const r=await c.query("UPDATE show_seats SET holder_hash=$3,hold_id=$4,expires_at=clock_timestamp()+interval '5 minutes' WHERE showtime_id=$1 AND seat_id=ANY($2::int[]) RETURNING expires_at",[showtimeId,seatIds,session,holdId]);return {holdId,expiresAt:r.rows[0].expires_at,total:rows.reduce((sum,x)=>sum+x.price,0)};});res.status(201).json(result);}));
app.post('/api/cinema/bookings',wrap(async(req,res)=>{const session=guest(req),{showtimeId,seatIds}=selection(req);const {holdId,name}=req.body;if(!uuid.test(holdId||'')||typeof name!=='string'||!name.trim()||name.trim().length>100)throw error(400,'Enter a valid name and hold.');
 const id=await transaction(async c=>{const existing=(await c.query('SELECT id FROM cinema_bookings WHERE hold_id=$1 AND guest_hash=$2',[holdId,session])).rows[0];if(existing)return existing.id;
 const rows=(await c.query('SELECT ss.seat_id,ss.booking_id,ss.hold_id,ss.holder_hash,ss.expires_at>clock_timestamp() AS active,cs.price FROM show_seats ss JOIN cinema_seats cs ON cs.id=ss.seat_id WHERE showtime_id=$1 AND seat_id=ANY($2::int[]) ORDER BY seat_id FOR UPDATE OF ss',[showtimeId,seatIds])).rows;
 const retry=(await c.query('SELECT id FROM cinema_bookings WHERE hold_id=$1 AND guest_hash=$2',[holdId,session])).rows[0];if(retry)return retry.id;
 if(rows.length!==seatIds.length||rows.some(x=>x.booking_id||!x.active||x.hold_id!==holdId||x.holder_hash!==session))throw error(409,'Seat hold expired or changed. Select your seats again.');
 const all=(await c.query('SELECT count(*)::int AS n FROM show_seats WHERE showtime_id=$1 AND hold_id=$2 AND holder_hash=$3',[showtimeId,holdId,session])).rows[0];if(all.n!==seatIds.length)throw error(409,'Seat selection changed.');
 if(!(await c.query('SELECT 1 FROM showtimes WHERE id=$1 AND starts_at>clock_timestamp()',[showtimeId])).rowCount)throw error(409,'The show has started.');
 const id=randomUUID(),total=rows.reduce((n,x)=>n+x.price,0);await c.query('INSERT INTO cinema_bookings(id,guest_hash,showtime_id,customer_name,total,hold_id) VALUES($1,$2,$3,$4,$5,$6)',[id,session,showtimeId,name.trim(),total,holdId]);await c.query('UPDATE show_seats SET booking_id=$3,hold_id=NULL,holder_hash=NULL,expires_at=NULL WHERE showtime_id=$1 AND seat_id=ANY($2::int[])',[showtimeId,seatIds,id]);return id;});res.status(201).json({id});}));
app.get('/api/cinema/bookings',wrap(async(req,res)=>{const session=guest(req);const r=await pool.query('SELECT b.id,b.customer_name,b.total,b.created_at,'+showFields.replace('s.id,','s.id AS showtime_id,')+', (SELECT array_agg(cs.row_label||cs.seat_number ORDER BY cs.row_label,cs.seat_number) FROM show_seats ss JOIN cinema_seats cs ON cs.id=ss.seat_id WHERE ss.booking_id=b.id) AS seats FROM cinema_bookings b JOIN showtimes s ON s.id=b.showtime_id JOIN movies m ON m.id=s.movie_id JOIN screens sc ON sc.id=s.screen_id JOIN cinemas c ON c.id=sc.cinema_id WHERE b.guest_hash=$1 ORDER BY b.created_at DESC LIMIT 50',[session]);res.json(r.rows);}));
app.use((err,req,res,next)=>{if(!err.status)console.error(err);res.status(err.status||500).json({message:err.status?err.message:'Service temporarily unavailable. Please retry.'});});
app.listen(process.env.PORT||3003,()=>console.log('Cinema API ready'));
