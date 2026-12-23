import React, {useEffect, useRef, useState} from 'react';
import './Discovery.css';

// Trailer IDs come from verified Netflix / Netflix India YouTube uploads.
// Only titles with a bookingId have an explicitly configured simulated cinema listing.
export const streamingMovies = [
  {title:'The Gray Man', bookingId:'the-gray-man', year:2022, genre:'Spy thriller', language:'English', description:'A covert operative becomes the target of a global manhunt after uncovering a dangerous secret.', cast:'Ryan Gosling · Chris Evans · Ana de Armas', video:'c1ICmUAe92E', netflix:'81160697', color:'#314950'},
  {title:'Jaane Jaan', year:2023, genre:'Mystery thriller', language:'Hindi', description:'A mother, her brilliant neighbor and a determined investigator become entangled in a mysterious case.', cast:'Kareena Kapoor Khan · Jaideep Ahlawat · Vijay Varma', video:'GHX6yT9Lxfo', netflix:'81586376', color:'#334c46'},
  {title:'Damsel', year:2024, genre:'Fantasy adventure', language:'English', description:'A young woman must outwit a dragon and survive a royal betrayal.', cast:'Millie Bobby Brown · Ray Winstone · Robin Wright', video:'4WmCw8_KbC4', netflix:'80991090', color:'#593344'},
  {title:'Extraction 2', year:2023, genre:'Action', language:'English', description:'Tyler Rake returns for a desperate rescue mission with impossible odds.', cast:'Chris Hemsworth · Golshifteh Farahani', video:'LaI__Ikw4bU', netflix:'81098494', color:'#624535'},
  {title:'The Adam Project', year:2022, genre:'Sci-fi adventure', language:'English', description:'A pilot travels through time and joins forces with his younger self to protect the future.', cast:'Ryan Reynolds · Mark Ruffalo · Walker Scobell', video:'JwKDASotCxk', netflix:'81309354', color:'#354978'},
  {title:'Darlings', year:2022, genre:'Dark comedy', language:'Hindi', description:'A mother and daughter find an unexpected way to take back control of their lives.', cast:'Alia Bhatt · Shefali Shah · Vijay Varma', video:'Dmx5KDOpqeg', netflix:'81537953', color:'#6a3f32'}
];
// Studio-announced international release dates, not verified India showtimes.
export const upcomingMovies=[
  {title:'Gatto',year:2027,genre:'Animation · Adventure',language:'English',release:'March 5, 2027',lastDate:'2027-03-05',description:'A feline adventure through Venice from Pixar.',cast:'Mark Ruffalo · Laurence Fishburne',video:'fq7Q-dtIZeM',color:'#394c65',publisher:'Pixar',format:'Official trailer'},
  {title:'Spider-Man: Beyond the Spider-Verse',year:2027,genre:'Animation · Superhero',language:'English',release:'June 18, 2027',lastDate:'2027-06-18',description:'Miles Morales returns for the next chapter of his multiverse adventure.',cast:'Shameik Moore · Hailee Steinfeld · Oscar Isaac',video:'pDFKv81BxFU',color:'#59354d',publisher:'Sony Pictures',format:'Official trailer'},
  {title:'Shrek 5',year:2027,genre:'Animation · Comedy',language:'English',release:'Summer 2027',lastDate:'2027-08-31',description:'Shrek, Fiona and Donkey return for another fairy-tale adventure.',cast:'Mike Myers · Eddie Murphy · Cameron Diaz · Zendaya',video:'MT6oamBs4Pg',color:'#3d5733',publisher:'Universal Pictures',format:'Official teaser'}
];
const upcomingNow = () => upcomingMovies.filter(m=>m.lastDate>=new Date().toISOString().slice(0,10));
const highlights = [...upcomingNow(), ...streamingMovies.slice(0,3)];
const thumbnail = (movie, quality) => 'https://i.ytimg.com/vi/' + movie.video + '/' + quality + '.jpg';
const netflixUrl = movie => 'https://www.netflix.com/in/title/' + movie.netflix;
const youtubeUrl = movie => 'https://www.youtube.com/watch?v=' + movie.video;

function TrailerImage({movie, hero=false}) {
  return <img className={hero ? 'spotlight-image' : 'stream-image'} src={thumbnail(movie, hero ? 'maxresdefault' : 'mqdefault')}
    onLoad={e=>{const img=e.currentTarget;if(hero&&img.naturalWidth<300&&!img.dataset.fallback){img.dataset.fallback='true';img.src=thumbnail(movie,'hqdefault');}}} alt="" loading={hero ? 'eager' : 'lazy'} decoding="async"
    onError={e=>{const img=e.currentTarget;if(!img.dataset.fallback){img.dataset.fallback='true';img.src=thumbnail(movie,'hqdefault');}else{img.style.visibility='hidden';}}}/>;
}

export function Spotlight({onTrailer,onBook,bookingBusy=false,suspended=false,motionEnabled=true}) {
  const [index,setIndex]=useState(0), [paused,setPaused]=useState(false), [interacting,setInteracting]=useState(false), [reduced,setReduced]=useState(false);
  const film=highlights[index];
  useEffect(()=>{
    if(!window.matchMedia)return;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReduced(media.matches);
    change();
    media.addEventListener?.('change',change);
    return ()=>media.removeEventListener?.('change',change);
  },[]);
  useEffect(()=>{
    if(reduced||paused||interacting||suspended||!motionEnabled)return;
    const timer=setInterval(()=>setIndex(i=>(i+1)%highlights.length),7500);
    return ()=>clearInterval(timer);
  },[reduced,paused,interacting,index,suspended,motionEnabled]);
  const playing=motionEnabled&&!reduced&&!paused&&!interacting&&!suspended;
  const step=delta=>setIndex(i=>(i+delta+highlights.length)%highlights.length);
  return <section className="spotlight" aria-label="Featured movies"
    onMouseEnter={()=>setInteracting(true)} onMouseLeave={()=>setInteracting(false)}
    onFocus={()=>setInteracting(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setInteracting(false);}}>
    <div className="spotlight-frame" key={film.video} style={{backgroundColor:film.color}}>
      <TrailerImage movie={film} hero/>
      <div className="spotlight-shade"/>
      <div className="projector-light" aria-hidden="true"/><div className="film-dust" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{"--x":(9+i*23)%100+"%","--y":(18+i*13)%94+"%","--speed":(8+i%5*2)+"s","--start":-(i*.9)+"s"}}/>)}</div>
      <div className="spotlight-content">
        <div className="spotlight-kicker"><span className="glowing-dot"/> {film.release?"COMING SOON":"STREAMING SPOTLIGHT"} <span className="spotlight-divider"/> {film.publisher||"Netflix"}</div>
        <h1 className={film.title.length>24?"long-title":""}>{film.title}<span aria-hidden="true">.</span></h1>
        <div className="spotlight-meta">{film.release||film.year}<span>•</span>{film.genre}<span>•</span>{film.language}</div>
        <p>{film.description}</p>
        <div className="spotlight-actions">
          <button className="primary trailer-cta" onClick={()=>onTrailer(film)}><span aria-hidden="true">▶</span> {film.format==="Official teaser"?"Watch teaser":"Watch trailer"}</button>
          {film.bookingId?<button type="button" className="glass-link book-spotlight" disabled={bookingBusy} onClick={()=>onBook(film)}>Book Tickets <span aria-hidden="true">↗</span></button>:<a className="glass-link" href={film.release?"#coming-soon":"#cinema-showing"}>{film.release?"Explore upcoming movies":"Explore cinema tickets"} <span aria-hidden="true">↘</span></a>}
        </div>
        {film.bookingId&&<span className="spotlight-demo-note">Demo cinema booking · no real admission</span>}
      </div>
    </div>
    <div className="spotlight-timeline" aria-hidden="true">{playing&&<span key={film.video}/>}</div>
    <div className="spotlight-controls" aria-label="Featured movie controls">
      <div className="spotlight-tabs" aria-label="Choose a featured movie">{highlights.map((m,i)=><button type="button" key={m.video} className={i===index?'current':''} aria-label={'Show '+m.title} aria-pressed={index===i} title={m.title} onClick={()=>setIndex(i)} style={{'--film-color':m.color}}>
        <img className="filmstrip-thumb" src={thumbnail(m,'mqdefault')} alt="" loading="eager" decoding="async" onError={e=>{e.currentTarget.style.visibility='hidden';}}/><span className="filmstrip-indicator"/>
      </button>)}</div>
      <div className="spotlight-arrows"><button type="button" onClick={()=>step(-1)} aria-label="Previous featured movie">‹</button><button type="button" onClick={()=>step(1)} aria-label="Next featured movie">›</button>{!reduced&&motionEnabled&&<button type="button" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Play slideshow':'Pause slideshow'}>{paused?'▶':'Ⅱ'}</button>}</div>
    </div>
  </section>;
}

export function StreamingShelf({onTrailer,onBook,bookingBusy=false}) {
  const [genre,setGenre]=useState('All'),[visible,setVisible]=useState(false);
  const section=useRef(null);
  useEffect(()=>{
    if(!window.IntersectionObserver){setVisible(true);return;}
    const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){setVisible(true);observer.disconnect();}},{threshold:.08});
    if(section.current)observer.observe(section.current);
    return ()=>observer.disconnect();
  },[]);
  const list=streamingMovies.filter(m=>genre==='All'||m.language===genre);
  return <section className="streaming-section" id="streaming" ref={section}>
    <div className="sectionhead streaming-head"><div><div className="eyebrow"><span className="glowing-dot"/> WATCH AT HOME</div><h2>Discover on Netflix</h2><p>Official trailers and streaming recommendations</p></div>
      <div className="stream-filters" aria-label="Streaming language">{['All','Hindi','English'].map(g=><button key={g} className={genre===g?'active':''} aria-pressed={genre===g} onClick={()=>setGenre(g)}>{g}</button>)}</div>
    </div>
    <div className={'stream-grid'+(visible?' revealed':'')}>{list.map((film,i)=><article className="stream-card" key={film.video} style={{'--delay':i*55+'ms','--film-color':film.color}}>
      <button className="stream-cover" onClick={()=>onTrailer(film)} aria-label={'Watch '+film.title+' trailer'}>
        <TrailerImage movie={film}/>
        <span className="stream-overlay"/>
        <span className="stream-label">NETFLIX</span>
        <span className="play-circle" aria-hidden="true">▶</span>
        <span className="trailer-label">Official trailer</span>
      </button>
      <div className="stream-info"><h3>{film.title}</h3><p>{film.year} · {film.genre} · {film.language}</p></div>
      <div className="stream-actions"><button onClick={()=>onTrailer(film)}><span aria-hidden="true">▶</span> Trailer</button><a href={netflixUrl(film)} target="_blank" rel="noopener noreferrer">Netflix <span aria-hidden="true">↗</span></a></div>
      {film.bookingId&&<div className="stream-book"><button className="primary" disabled={bookingBusy} onClick={()=>onBook(film)} aria-label={'Book Tickets for '+film.title}>Book Tickets <span aria-hidden="true">→</span></button><span>Demo screening</span></div>}
    </article>)}</div>
    <p className="stream-note">Where Book Tickets appears, screenings are simulated and tickets are not valid for real cinema admission. Full movies open on Netflix and may require a subscription.</p>
  </section>;
}

export function ComingSoon({onTrailer}) {
  const list=upcomingNow();
  return <section className="streaming-section upcoming-section" id="coming-soon">
    <div className="sectionhead"><div><div className="eyebrow"><span className="glowing-dot"/> THE NEXT BIG SCREEN</div><h2>Coming Soon</h2><p>Preview upcoming theatrical releases and watch the official trailers.</p></div></div>
    {list.length?<div className="stream-grid">{list.map((film,i)=><article key={film.video} className="stream-card upcoming-card" style={{'--delay':i*55+'ms','--film-color':film.color}}>
      <button className="stream-cover" onClick={()=>onTrailer(film)} aria-label={'Watch '+film.title+' preview'}>
        <TrailerImage movie={film}/><span className="stream-overlay"/><span className="stream-label upcoming-label">COMING SOON</span><span className="play-circle" aria-hidden="true">▶</span><span className="trailer-label">{film.format}</span>
      </button>
      <div className="stream-info"><h3>{film.title}</h3><p>{film.genre}</p><p className="upcoming-date">{film.release}</p></div>
      <div className="stream-actions"><button onClick={()=>onTrailer(film)}>▶ {film.format==='Official teaser'?'Watch teaser':'Watch trailer'}</button><span className="not-bookable">Not on sale</span></div>
    </article>)}</div>:<div className="empty">More upcoming titles will be added here.</div>}
    <p className="stream-note">Dates are announced international release windows, subject to change. India release dates may differ. No tickets are available for these listings.</p>
  </section>;
}

export function TrailerDialog({movie,onClose,onBook,bookingBusy=false}) {
  const ref=useRef(null),closeRef=useRef(null);
  useEffect(()=>{
    const dialog=ref.current,previous=document.activeElement;
    if(dialog && typeof dialog.showModal==='function' && !dialog.open) dialog.showModal();
    closeRef.current?.focus();
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=oldOverflow;if(dialog?.open&&typeof dialog.close==='function')dialog.close();previous?.focus();};
  },[]);
  return <dialog ref={ref} className="trailer-dialog" aria-labelledby="trailer-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="trailer-modal">
      <div className="modal-top"><div><div className="eyebrow">{movie.netflix?'OFFICIAL NETFLIX TRAILER':movie.format.toUpperCase()+' · '+movie.publisher}</div><h2 id="trailer-title">{movie.title}</h2></div><button ref={closeRef} className="modal-close" aria-label="Close trailer" onClick={onClose}>×</button></div>
      <div className="video-wrap"><iframe src={'https://www.youtube-nocookie.com/embed/'+movie.video+'?autoplay=1&rel=0'} title={movie.title+' official trailer'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>
      <div className="modal-info"><div className="spotlight-meta">{movie.release||movie.year} · {movie.genre} · {movie.language}</div><p>{movie.description}</p><p className="subtle">{movie.cast}</p></div>
      <div className="modal-actions">{movie.bookingId&&<button className="primary movie-book-modal" disabled={bookingBusy} onClick={()=>onBook(movie)}>Book Tickets (Demo) →</button>}{movie.netflix&&<a className="primary" href={netflixUrl(movie)} target="_blank" rel="noopener noreferrer">Watch on Netflix ↗</a>}<a className="glass-link" href={youtubeUrl(movie)} target="_blank" rel="noopener noreferrer">Open {movie.format==='Official teaser'?'teaser':'trailer'} on YouTube ↗</a></div>
    </div>
  </dialog>;
}
