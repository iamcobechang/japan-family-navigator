// Departure dates are fixed. All station clocks use local Japan time.
// These are deliberately a subset of the published schedules, never availability.
import {busTimes} from './waypoints.js'
export const trains={
 1:[['12:46','13:56','とき 321','075/075991'],['13:22','14:33','とき 77','085/087571'],['13:46','14:56','とき 323','010/010211']],
 3:[['13:13','14:22','とき 320','045/045071'],['14:11','15:22','とき 322','050/052441'],['14:31','15:38','たにがわ 76','050/052071'],['15:12','16:22','とき 324','095/098361'],['16:00','17:14','たにがわ 412','050/054613']],
 4:[['12:35','13:21','145'],['13:00','13:41','47'],['13:20','14:01','49'],['13:35','14:21','151'],['14:00','14:41','53']]
}
export const defaults={1:{start:'11:00',train:'13:22'},3:{start:'11:30',train:'14:31'},4:{start:'10:15',train:'13:20'}}
export function mins(t){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return NaN
 return +t.slice(0,2)*60 + +t.slice(3)
}
export const fmt=n=>Number.isFinite(n)&&n>=0&&n<1440?[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':'):'—'
export function compute(day,{start,train}){
 const begin=mins(start),depart=mins(train)
 if(!Number.isFinite(begin+depart)||!defaults[day]||begin+({1:0,3:35,4:45})[day]>=1440)return null
 const row=trains[day].find(x=>x[0]===train)
 const arrive=row?mins(row[1]):null
 // On 1/17 allow 40 min to locate JR, collect tickets & board.
 // On 1/19 budget 20 min on road + 15 for the walk, 30 to board.
 // On 1/20 allow 45 min to reach Ueno and 35 to reach the platform.
 const seat=Math.max(660,begin+({1:0,3:35,4:45})[day]),leave=depart-({1:40,3:30,4:35})[day]
 const room=leave-seat
 const bus=day===1&&row?busTimes[1].split(' ').filter(t=>mins(t)>=arrive+30).slice(0,2):[]
 return {room,seat:fmt(seat),leave:fmt(leave),row,bus,airport:day===4&&row?1065-arrive:null}
}
export function todayJP(now=new Date()){
 const date=new Date(now.getTime()+32400000).toISOString().slice(0,10)
 return date>='2027-01-16'&&date<='2027-01-20'?Number(date.slice(-2))-16:-1
}

// Airport-bound families should not trade away the arrival buffer for lunch.
export function laterForLunch(day,settings){
 if(day===4)return null
 return trains[day]?.find(([train])=>train>settings.train&&compute(day,{...settings,train}).room>=90)
}
