import {fireEvent,render,screen,within} from '@testing-library/react';
import App from './App';

const demoMovie={id:'demo-1',title:'After the Signal',theme:'signal',genre:'Thriller',certificate:'U/A',language:'English',duration:120,synopsis:'A demo screening.'};

beforeEach(()=>{
  window.localStorage.setItem('cineverse-guest','test-cineverse');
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
  fireEvent.click(screen.getByRole('button',{name:'Next featured movie'}));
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
