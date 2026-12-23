import {fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import App from './App';

const demoMovie={id:'demo-1',title:'After the Signal',theme:'signal',genre:'Thriller',certificate:'U/A',language:'English',duration:120,synopsis:'A demo screening.'};

beforeEach(()=>{
  window.localStorage.setItem('cineverse-guest','test-cineverse');
  window.localStorage.removeItem('cineverse-motion-paused');
  window.scrollTo=jest.fn();
  global.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>[demoMovie]});
  HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
  HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
});

test('renders independent streaming and cinema catalogs',async()=>{
  render(<App/>);
  expect(screen.getByRole('heading',{name:'Now showing'})).toBeInTheDocument();
  expect(screen.getByRole('heading',{name:'Discover on Netflix'})).toBeInTheDocument();
  expect(await screen.findByRole('button',{name:/After the Signal/})).toBeInTheDocument();
  expect(screen.getByRole('heading',{name:'Darlings'})).toBeInTheDocument();
});

test('featured controls and trailer dialog open and close without using cinema APIs',async()=>{
  render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  fireEvent.click(screen.getByRole('button',{name:'Show Jaane Jaan'}));
  expect(screen.getByRole('heading',{level:1,name:'Jaane Jaan'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Watch trailer',exact:true}));
  const dialog=screen.getByRole('dialog',{name:'Jaane Jaan'});
  expect(within(dialog).getByTitle('Jaane Jaan official trailer')).toHaveAttribute('src',expect.stringContaining('GHX6yT9Lxfo'));
  expect(within(dialog).getByRole('link',{name:'Watch on Netflix ↗'})).toHaveAttribute('href','https://www.netflix.com/in/title/81586376');
  fireEvent.click(within(dialog).getByRole('button',{name:'Close trailer'}));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test('Netflix Hindi filter does not affect demo cinema list',async()=>{
  render(<App/>);
  const movie=await screen.findByRole('button',{name:/After the Signal/});
  const section=screen.getByRole('heading',{name:'Discover on Netflix'}).closest('section');
  fireEvent.click(within(section).getByRole('button',{name:'Hindi'}));
  expect(within(section).getByRole('heading',{name:'Jaane Jaan'})).toBeInTheDocument();
  expect(within(section).queryByRole('heading',{name:'The Gray Man'})).not.toBeInTheDocument();
  expect(movie).toBeInTheDocument();
  fireEvent.click(movie);
  expect(screen.getByRole('button',{name:'Find showtimes →'})).toBeInTheDocument();
});

test('The Gray Man Book Tickets starts its own showtimes, selects a seat and confirms a demo ticket',async()=>{
  const gray={id:'the-gray-man',title:'The Gray Man',theme:'grayman',genre:'Action',certificate:'UA 16+',language:'English',duration:129,synopsis:'Demo screening.'};
  const show={id:71,title:gray.title,movie_id:gray.id,starts_at:new Date(Date.now()+86400000).toISOString(),cinema:'Aurora Cinemas',address:'Baner',screen:'Screen 7',city:'Pune'};
  const seat={id:101,row_label:'A',seat_number:1,tier:'Premium',price:350,status:'available'};
  const hold={holdId:'test-hold',expiresAt:new Date(Date.now()+300000).toISOString(),total:350};
  const ticket={...show,id:'test-ticket',customer_name:'Demo guest',total:350,seats:['A1']};
  global.fetch=jest.fn(async (url,options)=>{
    const path=url.split('/api/cinema')[1];
    const responses={'/movies':[demoMovie,gray],'/movies/the-gray-man/showtimes':[show],'/showtimes/71/seats':{show,seats:[seat]},'/holds':hold,'/bookings':[ticket]};
    return {ok:true,json:async()=>path==='/bookings'&&options.method==='POST'?{id:ticket.id}:responses[path]};
  });
  render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  fireEvent.click(screen.getByRole('button',{name:'Show The Gray Man'}));
  fireEvent.click(screen.getByRole('button',{name:'Book Tickets',exact:true}));
  expect(await screen.findByRole('heading',{name:'Choose a show'})).toBeInTheDocument();
  expect(screen.getByText(/The Gray Man · English · Pune/)).toBeInTheDocument();
  expect(global.fetch.mock.calls.some(([url])=>url.endsWith('/movies/the-gray-man/showtimes'))).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:/2D/}));
  expect(await screen.findByRole('heading',{name:'Select your seats'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'A1 available ₹350'}));
  fireEvent.click(screen.getByRole('button',{name:/Continue to checkout/}));
  expect(await screen.findByRole('heading',{name:'Complete booking'})).toBeInTheDocument();
  expect(screen.getByRole('progressbar',{name:'Time remaining on seat hold'})).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox',{name:'Name'}),{target:{value:'Demo guest'}});
  fireEvent.click(screen.getByRole('button',{name:'Confirm demo booking'}));
  expect(await screen.findByText('DEMO BOOKING CONFIRMED')).toBeInTheDocument();
  expect(document.querySelector('.ticket-celebrate .ticket-check')).toBeInTheDocument();
  expect(screen.getByText('A1')).toBeInTheDocument();
  expect(global.fetch.mock.calls.some(([url,options])=>url.endsWith('/bookings')&&options.method==='POST'&&JSON.parse(options.body).showtimeId===71)).toBe(true);
});

test('Coming Soon shows upcoming movies and official previews but does not offer booking',async()=>{
  render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  const section=screen.getByRole('heading',{name:'Coming Soon'}).closest('section');
  const preview=within(section).queryByRole('button',{name:'Watch Gatto preview'});
  if(preview){
    fireEvent.click(preview);
    const dialog=screen.getByRole('dialog',{name:'Gatto'});
    expect(within(dialog).getByTitle('Gatto official trailer')).toHaveAttribute('src',expect.stringContaining('fq7Q-dtIZeM'));
    expect(within(dialog).queryByRole('button',{name:/Book Tickets/})).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('link',{name:/Netflix/})).not.toBeInTheDocument();
  }
  expect(within(section).queryByRole('button',{name:/Book Tickets/})).not.toBeInTheDocument();
});

test('event categories filter, open a detail dialog and locally save a demo event',async()=>{
  window.localStorage.removeItem('cineverse-saved-events');
  render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  const events=screen.getByRole('region',{name:'Live experiences'});
  fireEvent.click(within(events).getByRole('button',{name:'Comedy',exact:true}));
  expect(within(events).queryByRole('button',{name:'View City Cricket Showcase'})).not.toBeInTheDocument();
  fireEvent.click(within(events).getByRole('button',{name:'View Punchline Night'}));
  const dialog=screen.getByRole('dialog',{name:'Punchline Night'});
  fireEvent.click(within(dialog).getByRole('button',{name:/Save event/}));
  expect(JSON.parse(localStorage.getItem('cineverse-saved-events'))).toContain('comedy');
  expect(within(dialog).getByText(/Tickets are not available/)).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button',{name:'Close event'}));
  fireEvent.click(within(events).getByRole('button',{name:/Saved/}));
  expect(within(events).getByRole('button',{name:'View Punchline Night'})).toBeInTheDocument();
});

test('showtime switching clears selected seats and uses the new inventory',async()=>{
  const gray={...demoMovie,id:'the-gray-man',title:'The Gray Man',theme:'grayman'};
  const show={id:81,title:gray.title,movie_id:gray.id,starts_at:new Date(Date.now()+86400000).toISOString(),cinema:'Aurora Cinemas',screen:'Screen 7',city:'Pune'};
  const next={...show,id:82,starts_at:new Date(Date.parse(show.starts_at)+3600000).toISOString()};
  const seat={id:101,row_label:'A',seat_number:1,tier:'Premium',price:350,status:'available'};
  global.fetch=jest.fn(async url=>{
    const path=url.split('/api/cinema')[1];
    const responses={'/movies':[gray],'/movies/the-gray-man/showtimes':[show,next],'/showtimes/81/seats':{show,seats:[seat,{...seat,id:102,seat_number:2,status:'booked'}]},'/showtimes/82/seats':{show:next,seats:[{...seat,id:103}]}};
    return {ok:true,json:async()=>responses[path]};
  });
  render(<App/>);
  await screen.findByRole('button',{name:/The Gray Man.*Explore movie/});
  fireEvent.click(screen.getByRole('button',{name:'Show The Gray Man'}));
  fireEvent.click(screen.getByRole('button',{name:'Book Tickets',exact:true}));
  await screen.findByRole('heading',{name:'Choose a show'});
  fireEvent.click(screen.getAllByRole('button',{name:/2D/})[0]);
  await screen.findByRole('heading',{name:'Select your seats'});
  expect(screen.getByRole('button',{name:'A2 booked ₹350'})).toBeDisabled();
  fireEvent.click(screen.getByRole('button',{name:'A1 available ₹350'}));
  expect(screen.getByRole('button',{name:/Continue to checkout/})).toBeEnabled();
  fireEvent.click(screen.getAllByRole('button',{name:/2D/})[1]);
  await waitFor(()=>expect(screen.getByRole('button',{name:'A1 available ₹350'})).toHaveAttribute('aria-pressed','false'));
  expect(screen.getByRole('button',{name:/Continue to checkout/})).toBeDisabled();
  expect(global.fetch.mock.calls.some(([url])=>url.endsWith('/showtimes/82/seats'))).toBe(true);
});

test('motion toggle stops the slideshow, persists, and leaves manual navigation working',async()=>{
  const {unmount}=render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  expect(document.querySelector('.cine')).toHaveClass('motion-rich');
  fireEvent.click(screen.getByRole('button',{name:'Pause animations'}));
  expect(document.querySelector('.cine')).toHaveClass('motion-quiet');
  expect(localStorage.getItem('cineverse-motion-paused')).toBe('true');
  expect(document.querySelector('.spotlight-timeline span')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Show The Gray Man'}));
  expect(screen.getByRole('heading',{level:1,name:'The Gray Man'})).toBeInTheDocument();
  unmount();
  render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  expect(screen.getByRole('button',{name:'Enable animations'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Enable animations'}));
  expect(document.querySelector('.cine')).toHaveClass('motion-rich');
  expect(localStorage.getItem('cineverse-motion-paused')).toBe('false');
});

test('system reduced motion takes precedence over the optional animations',async()=>{
  const original=window.matchMedia;
  window.matchMedia=jest.fn().mockReturnValue({matches:true,addEventListener:jest.fn(),removeEventListener:jest.fn()});
  try{
    render(<App/>);
    await screen.findByRole('button',{name:/After the Signal/});
    expect(screen.getByRole('button',{name:'Animations off: system preference'})).toBeDisabled();
    expect(document.querySelector('.cine')).toHaveClass('motion-quiet');
    expect(document.querySelector('.spotlight-timeline span')).not.toBeInTheDocument();
  }finally{window.matchMedia=original;}
});


test('featured filmstrip uses trailer thumbnails and supports manual navigation',async()=>{
  render(<App/>);
  await screen.findByRole('button',{name:/After the Signal/});
  const featured=screen.getByRole('region',{name:'Featured movies'});
  const gray=within(featured).getByRole('button',{name:'Show The Gray Man'});
  expect(gray.querySelector('img')).toHaveAttribute('src',expect.stringContaining('c1ICmUAe92E'));
  fireEvent.click(gray);
  expect(gray).toHaveAttribute('aria-pressed','true');
  fireEvent.click(within(featured).getByRole('button',{name:'Next featured movie'}));
  expect(gray).toHaveAttribute('aria-pressed','false');
  expect(within(featured).getByRole('heading',{level:1,name:'Jaane Jaan'})).toBeInTheDocument();
  fireEvent.click(within(featured).getByRole('button',{name:'Previous featured movie'}));
  expect(gray).toHaveAttribute('aria-pressed','true');
});

test('homepage atmosphere is decorative, respects the motion control, and stays out of booking views',async()=>{
  render(<App/>);
  const movie=await screen.findByRole('button',{name:/After the Signal/});
  const atmosphere=document.querySelector('.home-atmosphere');
  expect(atmosphere).toHaveAttribute('aria-hidden','true');
  expect(atmosphere.querySelectorAll('.atmosphere-beam')).toHaveLength(3);
  expect(atmosphere.querySelectorAll('.atmosphere-film')).toHaveLength(2);
  expect(atmosphere.querySelectorAll('.atmosphere-particle')).toHaveLength(32);
  fireEvent.click(screen.getByRole('button',{name:'Pause animations'}));
  expect(atmosphere.closest('.cine')).toHaveClass('motion-quiet');
  fireEvent.click(movie);
  expect(screen.getByRole('heading',{level:1,name:'After the Signal'})).toBeInTheDocument();
  expect(document.querySelector('.home-atmosphere')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Movies',exact:true}));
  expect(document.querySelector('.home-atmosphere')).toBeInTheDocument();
  expect(document.querySelector('.home-atmosphere').closest('.cine')).toHaveClass('motion-quiet');
});
