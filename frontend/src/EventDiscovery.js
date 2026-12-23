import React,{useEffect,useRef,useState} from 'react';
import './EventDiscovery.css';

const eventList=[
  {id:'cricket',title:'City Cricket Showcase',category:'Sports',image:'photo-1594470117722-de4b9a02ebed',color:'#425c47',venue:'Demo arena',description:'Experience the atmosphere of a cricket match, from the opening cheer to the final over.'},
  {id:'comedy',title:'Punchline Night',category:'Comedy',image:'photo-1516280440614-37939bbacd81',color:'#784c36',venue:'Demo comedy club',description:'An evening of stand-up comedy and sharp observational humor.'},
  {id:'music',title:'Indie Live Sessions',category:'Music',image:'photo-1514525253161-7a46d19cd819',color:'#563559',venue:'Demo concert hall',description:'Discover a live music experience filled with indie sounds and immersive lighting.'},
  {id:'theatre',title:'Stage & Stories',category:'Theatre',image:'photo-1514306191717-452ec28c7814',color:'#713a44',venue:'Demo arts theatre',description:'An intimate stage production featuring storytelling, drama and creative performance.'},
  {id:'workshops',title:'Color Lab',category:'Workshops',image:'photo-1679534616075-dfd76ac48160',color:'#52605c',venue:'Demo creative studio',description:'Explore painting and experiment with color through a hands-on creative workshop.'},
  {id:'festival',title:'Lights & Bites',category:'Festivals',image:'photo-1663310344476-4e284d26acbb',color:'#8c5832',venue:'Demo festival grounds',description:'An outdoor experience inspired by food stalls, fairground rides and festive lights.'},
  {id:'family',title:'Family Fun Fair',category:'Family',image:'photo-1632341198239-994885431116',color:'#394863',venue:'Demo amusement park',description:'A playful outing for the whole family, with fairground entertainment and activities.'}
];
const imgUrl=e=>'https://images.unsplash.com/'+e.image+'?auto=format&fit=crop&w=900&q=80';
const categories=['All',...eventList.map(e=>e.category),'Saved'];
const readSaved=()=>{try{const list=JSON.parse(localStorage.getItem('cineverse-saved-events')||'[]');return Array.isArray(list)?list:[];}catch{return [];}};
function EventDialog({event,saved,onSave,onClose}){
  const dialogRef=useRef(null),closeRef=useRef(null);
  useEffect(()=>{
    const dialog=dialogRef.current,prev=document.activeElement,overflow=document.body.style.overflow;
    if(dialog&&!dialog.open&&dialog.showModal)dialog.showModal();
    closeRef.current?.focus();document.body.style.overflow='hidden';
    return()=>{if(dialog?.open&&dialog.close)dialog.close();document.body.style.overflow=overflow;prev?.focus();};
  },[]);
  return <dialog ref={dialogRef} className="trailer-dialog event-dialog" aria-labelledby="event-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="trailer-modal">
      <div className="modal-top"><div><div className="eyebrow">{event.category} · DEMO EVENT</div><h2 id="event-title">{event.title}</h2></div><button ref={closeRef} className="modal-close" aria-label="Close event" onClick={onClose}>×</button></div>
      <div className="event-dialog-image" style={{backgroundColor:event.color,backgroundImage:'url("'+imgUrl(event)+'")'}}/>
      <p>{event.description}</p>
      <div className="event-detail-meta"><span>Venue</span><strong>{event.venue}</strong><span>Date & time</span><strong>Not scheduled</strong></div>
      <div className="demo">This is an illustrative event, not an actual event listing. Tickets are not available.</div>
      <button className="primary" aria-pressed={saved} onClick={()=>onSave(event.id)}>{saved?'✓ Saved to your list':'＋ Save event'}</button>
    </div>
  </dialog>;
}
export default function EventDiscovery(){
  const [category,setCategory]=useState('All'),[saved,setSaved]=useState(readSaved),[active,setActive]=useState(null);
  function toggle(id){setSaved(prev=>{const next=prev.includes(id)?prev.filter(item=>item!==id):[...prev,id];try{localStorage.setItem('cineverse-saved-events',JSON.stringify(next));}catch{}return next;});}
  const list=eventList.filter(e=>category==='All'||(category==='Saved'?saved.includes(e.id):e.category===category));
  return <section id="events" className="event-section" aria-labelledby="events-heading">
    <div className="sectionhead"><div><div className="eyebrow"><span className="glowing-dot"/> BEYOND THE BIG SCREEN</div><h2 id="events-heading">Live experiences</h2><p>Explore sports, comedy, concerts, theatre and more.</p></div><span className="event-disclaimer">Demo events · Not on sale</span></div>
    <div className="event-categories" aria-label="Event categories">{categories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)}>{c==='Saved'?'♡ Saved':c}</button>)}</div>
    {list.length?<div className="event-grid" key={category}>{list.map((e,i)=><article className="event-card" key={e.id} style={{'--event-color':e.color,'--delay':i*45+'ms'}}>
      <button className="event-cover" onClick={()=>setActive(e)} aria-label={'View '+e.title}>
        <img src={imgUrl(e)} alt="" loading="lazy" decoding="async" onError={ev=>{ev.currentTarget.style.visibility='hidden';}}/>
        <span className="event-tag">{e.category}</span><span className="event-cover-content"><strong>{e.title}</strong><span>Explore event ↗</span></span>
      </button>
      <button type="button" className="event-save" aria-label={(saved.includes(e.id)?'Unsave ':'Save ')+e.title} aria-pressed={saved.includes(e.id)} onClick={()=>toggle(e.id)}>{saved.includes(e.id)?'♥':'♡'}</button>
    </article>)}</div>:<div className="empty">No saved events yet. <button onClick={()=>setCategory('All')}>Explore all events</button></div>}
    <p className="stream-note">Sample experiences with illustrative photos. Save your favorites to this browser; event schedules and ticketing are not connected yet.</p>
    {active&&<EventDialog event={active} saved={saved.includes(active.id)} onSave={toggle} onClose={()=>setActive(null)}/>}
  </section>;
}
