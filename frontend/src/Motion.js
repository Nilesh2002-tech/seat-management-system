import {useEffect,useRef,useState} from 'react';

const preferenceKey='cineverse-motion-paused';
const readPaused=()=>{try{return localStorage.getItem(preferenceKey)==='true';}catch{return false;}};
const systemReduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealSelector='.sectionhead,.stream-card,.event-card,.movie-reveal,.showcard,.history';
const cardSelector='.stream-card,.event-card,.movie';

export function useCinemaMotion(view){
  const root=useRef(null),[paused,setPaused]=useState(readPaused),[reduced,setReduced]=useState(systemReduced);
  const enabled=!paused&&!reduced;
  useEffect(()=>{
    const query=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if(!query)return;
    const change=()=>setReduced(query.matches);
    change();
    query.addEventListener?.('change',change);
    if(!query.addEventListener)query.addListener?.(change);
    return()=>{query.removeEventListener?.('change',change);if(!query.removeEventListener)query.removeListener?.(change);};
  },[]);
  const toggle=()=>setPaused(value=>{const next=!value;try{localStorage.setItem(preferenceKey,String(next));}catch{}return next;});

  useEffect(()=>{
    const node=root.current;
    if(!node||!enabled)return;
    // Content is visible before observation. The reveal runs only once as an item enters view.
    let observer,mutation;
    const seen=new WeakSet();
    if(typeof IntersectionObserver==='function'){
      observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(!entry.isIntersecting)return;
          if(!entry.target.classList.contains('motion-entered'))entry.target.classList.add('motion-entered');
          observer.unobserve(entry.target);
        });
      },{threshold:.12});
      const register=()=>node.querySelectorAll(revealSelector).forEach(item=>{
        if(!seen.has(item)){seen.add(item);observer.observe(item);}
      });
      register();
      if(typeof MutationObserver==='function'){
        mutation=new MutationObserver(register);
        mutation.observe(node,{childList:true,subtree:true});
      }
    }
    // One frame updates only the active card, hero parallax and reading progress.
    let active=null,hero=null,frame=0,pointer=null,needsScroll=true;
    const clearCard=()=>{
      if(active){active.classList.remove('motion-hover');['--tilt-x','--tilt-y','--light-x','--light-y'].forEach(key=>active.style.removeProperty(key));active=null;}
    };
    const clearHero=()=>{
      if(hero){hero.style.removeProperty('--hero-x');hero.style.removeProperty('--hero-y');hero.style.removeProperty('--hero-glow-x');hero.style.removeProperty('--hero-glow-y');hero=null;}
    };
    const point=(element)=>{
      const rect=element.getBoundingClientRect();
      if(!rect.width||!rect.height||!pointer)return null;
      return [Math.max(0,Math.min(1,(pointer.x-rect.left)/rect.width)),Math.max(0,Math.min(1,(pointer.y-rect.top)/rect.height))];
    };
    const update=()=>{
      frame=0;
      if(needsScroll){
        const distance=document.documentElement.scrollHeight-window.innerHeight;
        node.style.setProperty('--scroll-progress',distance>0?String(Math.max(0,Math.min(1,window.scrollY/distance))):'0');
        needsScroll=false;
      }
      if(active){
        const xy=point(active);
        if(xy){const [x,y]=xy;active.style.setProperty('--tilt-x',((.5-y)*11).toFixed(2)+'deg');active.style.setProperty('--tilt-y',((x-.5)*13).toFixed(2)+'deg');active.style.setProperty('--light-x',(x*100).toFixed(1)+'%');active.style.setProperty('--light-y',(y*100).toFixed(1)+'%');}
      }
      if(hero){
        const xy=point(hero);
        if(xy){const [x,y]=xy;hero.style.setProperty('--hero-x',((x-.5)*-22).toFixed(1)+'px');hero.style.setProperty('--hero-y',((y-.5)*-14).toFixed(1)+'px');hero.style.setProperty('--hero-glow-x',(x*100).toFixed(1)+'%');hero.style.setProperty('--hero-glow-y',(y*100).toFixed(1)+'%');}
      }
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const move=e=>{
      if(e.pointerType!=='mouse')return;
      const card=e.target.closest?.(cardSelector);
      const feature=e.target.closest?.('.spotlight');
      if(card!==active){clearCard();active=card;if(active)active.classList.add('motion-hover');}
      if(feature!==hero){clearHero();hero=feature;}
      if(!active&&!hero)return;
      pointer={x:e.clientX,y:e.clientY};
      schedule();
    };
    const scroll=()=>{needsScroll=true;schedule();};
    const leave=()=>{clearCard();clearHero();pointer=null;};
    node.addEventListener('pointermove',move,{passive:true});
    node.addEventListener('pointerleave',leave);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',scroll,{passive:true});
    schedule();
    return()=>{observer?.disconnect();mutation?.disconnect();node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);leave();if(frame)cancelAnimationFrame(frame);node.style.removeProperty('--scroll-progress');};

  },[view,enabled]);
  return {root,enabled,reduced,toggle};
}
