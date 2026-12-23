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
    // Mouse-only tilt, batched into a single animation frame; no React state on movement.
    let active=null,frame=0,pointer;
    const clear=()=>{
      if(active){active.classList.remove('motion-hover');active.style.removeProperty('--tilt-x');active.style.removeProperty('--tilt-y');active.style.removeProperty('--light-x');active.style.removeProperty('--light-y');active=null;}
    };
    const update=()=>{
      frame=0;
      if(!active||!pointer)return;
      const rect=active.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const x=Math.max(0,Math.min(1,(pointer.x-rect.left)/rect.width));
      const y=Math.max(0,Math.min(1,(pointer.y-rect.top)/rect.height));
      active.style.setProperty('--tilt-x',((.5-y)*8).toFixed(2)+'deg');
      active.style.setProperty('--tilt-y',((x-.5)*9).toFixed(2)+'deg');
      active.style.setProperty('--light-x',(x*100).toFixed(1)+'%');
      active.style.setProperty('--light-y',(y*100).toFixed(1)+'%');
    };
    const move=e=>{
      if(e.pointerType!=='mouse')return;
      const card=e.target.closest?.(cardSelector);
      if(card!==active){clear();active=card;if(active)active.classList.add('motion-hover');}
      if(!active)return;
      pointer={x:e.clientX,y:e.clientY};
      if(!frame)frame=requestAnimationFrame(update);
    };
    const leave=()=>{clear();if(frame)cancelAnimationFrame(frame);frame=0;};
    node.addEventListener('pointermove',move,{passive:true});
    node.addEventListener('pointerleave',leave);
    return()=>{observer?.disconnect();mutation?.disconnect();node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);leave();};
  },[view,enabled]);
  return {root,enabled,reduced,toggle};
}
