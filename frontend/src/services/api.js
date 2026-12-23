const API_BASE_URL=(process.env.REACT_APP_API_URL||'http://localhost:3003').replace(/\/$/,'')+'/api';
class ApiService {
 static async request(path,options={}){const r=await fetch(`${API_BASE_URL}${path}`,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});const p=await r.json().catch(()=>({}));if(!r.ok||p.success===false)throw new Error(p.message||'The request failed');return p;}
 static async getSeats(){return this.request('/seats');}
 static async lockSeats(seatIds,userSession){return this.request('/seats/lock',{method:'POST',body:JSON.stringify({seatIds,userSession})});}
 static async createUser(data){return (await this.request('/users',{method:'POST',body:JSON.stringify(data)})).data;}
 static async createBooking(userId,seatIds,userSession){return this.request('/bookings',{method:'POST',body:JSON.stringify({userId,seatIds,userSession})});}
}
export default ApiService;
