import { render, screen } from '@testing-library/react';
import App from './App';
test('renders discovery navigation',()=>{global.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>[]});render(<App/>);expect(screen.getByText('Now showing')).toBeInTheDocument();});
