import React,{useEffect,useState} from 'react';
import './Auditorium.css';

const weekday=value=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short'}).format(new Date(value));
const dateNum=value=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric'}).format(new Date(value));
const month=value=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'short'}).format(new Date(value));

function ShowPicker({show,shows,busy,onShow,dateKey,time}) {
  const actualDate=dateKey(show.starts_at);
  const [date,setDate]=useState(actualDate);
  useEffect(()=>setDate(actualDate),[actualDate]);
  const venueShows=shows.filter(s=>s.cinema===show.cinema&&s.screen===show.screen);
  const choices=venueShows.some(s=>s.id===show.id)?venueShows:[...venueShows,show];
  const dates=[...new Map(choices.map(s=>[dateKey(s.starts_at),s.starts_at])).entries()].sort((a,b)=>a[0].localeCompare(b[0]));
  const times=choices.filter(s=>dateKey(s.starts_at)===date).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
  return <div className="aud-show-picker">
    <div className="aud-date-heading"><h3>Choose date & time</h3><span>{show.cinema}</span></div>
    <div className="aud-dates" aria-label="Screening dates">{dates.map(([key,value])=>
      <button type="button" key={key} disabled={busy} className={date===key?'active':''} aria-pressed={date===key} aria-label={dayLabel(value)} onClick={()=>setDate(key)}>
        <span>{weekday(value)}</span><strong>{dateNum(value)}</strong><small>{month(value)}</small>
      </button>)}</div>
    <div className="aud-times" aria-label="Available showtimes">{times.map(s=>
      <button type="button" key={s.id} disabled={busy} aria-pressed={s.id===show.id} className={s.id===show.id?'active':''} onClick={()=>{if(s.id!==show.id)onShow(s);}}>
        {time(s.starts_at)} <span>2D</span>
      </button>)}</div>
    <p className="aud-hint">Changing the showtime resets your selected seats.</p>
  </div>;
}
const dayLabel=value=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(value));

export default function Auditorium({movieArt,show,shows,seats,selected,busy,onBack,onRefresh,onToggle,onShow,onCheckout,day,time,dateKey,rupees}) {
  const [zoom,setZoom]=useState(false);
  const rows=[...new Set(seats.map(s=>s.row_label))];
  const chosen=seats.filter(s=>selected.includes(s.id));
  const price=chosen.reduce((sum,s)=>sum+s.price,0);
  const maxSeat=Math.max(2,...seats.map(s=>s.seat_number));
  const split=Math.ceil(maxSeat/2);
  const available=seats.filter(s=>s.status==='available'||s.status==='yours').length;
  const seatButton=s=>{
    const isChosen=selected.includes(s.id);
    const canUse=['available','yours'].includes(s.status);
    return <button key={s.id} type="button" className={'aud-seat '+(isChosen?'selected':canUse?'available':'reserved')} aria-label={s.row_label+s.seat_number+' '+s.status+' '+rupees(s.price)} title={s.row_label+s.seat_number+' · '+s.tier+' · '+rupees(s.price)} aria-pressed={isChosen} disabled={!canUse||busy} onClick={()=>onToggle(s.id)}>{s.seat_number}</button>;
  };
  return <section className="auditorium-page">
    <div className="aud-top">
      <button type="button" className="aud-back" onClick={onBack}><span aria-hidden="true">‹</span> Change cinema</button>
      <div className="aud-progress" aria-label="Booking step 2 of 3"><span>Showtime</span><i/><strong>Seats</strong><i/><span>Checkout</span></div>
    </div>
    <header className="aud-heading">
      <div><p className="eyebrow"><span className="glowing-dot"/> YOUR CINEMA EXPERIENCE</p><h1>Select your seats</h1><p className="aud-movie-name">{show.title}</p><p>{show.cinema} · {show.screen} · {day(show.starts_at)} · {time(show.starts_at)}</p></div>
      <button type="button" className="aud-refresh" disabled={busy} onClick={onRefresh}><span className={busy?"refreshing":""} aria-hidden="true">↻</span> Refresh seats</button>
    </header>
    <div className="auditorium-layout">
      <div className="auditorium-main">
        <section className="aud-theater" aria-label="Cinema seating map">
          <div className="aud-screen-wrap">
            <div className="aud-screen-beam"/>
            <div className="aud-screen-image" style={movieArt} role="img" aria-label={show.title+' cinema screen'}/>
            <div className="aud-screen-caption"><span/> SCREEN THIS WAY <span/></div>
          </div>
          <div className="aud-inventory-bar"><span><i/> {available} seats available</span><button type="button" className="aud-zoom" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{zoom?'− Fit seats':'+ Zoom seats'}</button></div>
          <div className="aud-seat-scroll" tabIndex={0} aria-label="Scrollable auditorium seat map">
            <div key={show.id} className={'aud-map'+(zoom?' zoomed':'')} style={{'--left-cols':split,'--right-cols':maxSeat-split}}>
              {rows.map((row,index)=>{
                const group=seats.filter(s=>s.row_label===row).sort((a,b)=>a.seat_number-b.seat_number);
                const first=group[0];
                const prior=seats.find(s=>s.row_label===rows[index-1]);
                const tierChanged=index===0||prior?.tier!==first.tier;
                return <React.Fragment key={row}>
                  {tierChanged&&<div className="aud-tier"><span/>{first.tier} · {rupees(first.price)}<span/></div>}
                  <div className="aud-seat-row" style={{"--row-delay":Math.min(index,10)*42+"ms"}}><span className="aud-row-label">{row}</span>
                    <div className="aud-seat-group left">{group.filter(s=>s.seat_number<=split).map(seatButton)}</div>
                    <span className="aud-aisle" aria-hidden="true"/>
                    <div className="aud-seat-group right">{group.filter(s=>s.seat_number>split).map(seatButton)}</div>
                    <span className="aud-row-label">{row}</span>
                  </div>
                </React.Fragment>;
              })}
              {!rows.length&&<p className="aud-hint">Seats are not available at this showtime.</p>}
            </div>
          </div>
          <div className="aud-legend"><span><i className="available"/> Available</span><span><i className="reserved"/> Reserved</span><span><i className="selected"/> Selected</span></div>
          <p className="aud-hint">Choose up to 8 seats. Prices are shown by section.</p>
        </section>
        <ShowPicker show={show} shows={shows} busy={busy} onShow={onShow} dateKey={dateKey} time={time}/>
      </div>
      <aside className="aud-summary" aria-label="Booking summary">
        <div className="aud-summary-detail">
          <div className="aud-summary-art" style={movieArt}/><div className="aud-summary-info"><span className="eyebrow">YOUR BOOKING</span><h2>{show.title}</h2><p>{show.cinema} · {show.screen}</p><p>{day(show.starts_at)} · {time(show.starts_at)}</p></div>
          <div className="aud-summary-seats"><h3>Selected seats</h3>{chosen.length?<div className="aud-seat-tags">{chosen.map(s=><span key={s.id}>{s.row_label}{s.seat_number}</span>)}</div>:<p>Select seats from the map.</p>}</div>
          {chosen.length>0&&<div className="aud-price-list">{[...new Set(chosen.map(s=>s.tier))].map(tier=>{const list=chosen.filter(s=>s.tier===tier);return <div key={tier}><span>{tier} × {list.length}</span><strong>{rupees(list.reduce((n,s)=>n+s.price,0))}</strong></div>})}</div>}
        </div>
        <div className="aud-pay"><div className="aud-total" aria-live="polite"><span>{chosen.length} of 8 seats <span className="aud-mobile-ids">{chosen.length?' · '+chosen.map(s=>s.row_label+s.seat_number).join(', '):''}</span></span><strong key={price} className="live-price">{rupees(price)}</strong><small>Demo total</small></div>
        <button type="button" className="primary aud-checkout" disabled={!selected.length||busy} onClick={onCheckout}>{busy?'Please wait…':'Continue to checkout →'}</button></div>
        <div className="aud-summary-note">Seats are reserved for 5 minutes at checkout. Demo only — no payment or real admission.</div>
      </aside>
    </div>
  </section>;
}
