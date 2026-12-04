export const WORLD = { w: 5200, h: 3600 };
export const SHIP_START = { x: 650, y: 1800 };
export const SITES_NEEDED = 10;
export const COLORS = { ink:'#eef4ff', dim:'#9fb2d8', gold:'#ffd166', cyan:'#67e8f9', green:'#7bf1a8', red:'#ff7b7b', panel:'rgba(7,13,32,.86)', line:'rgba(140,175,255,.35)' };
export const PLANET_KINDS = [
 {name:'Verdant', base:'#2f9e6e', band:'#b7f0c9', finding:'Moss seas breathe under aurora rain.'},
 {name:'Amber', base:'#d98a3d', band:'#ffe1a8', finding:'Glass dunes ring like bells at dusk.'},
 {name:'Violet', base:'#7c5cff', band:'#d8ccff', finding:'Crystal forests hum a low chord.'},
 {name:'Crimson', base:'#b8454f', band:'#ffb3a7', finding:'Iron storms polish black mesas.'},
 {name:'Ocean', base:'#2b6fd6', band:'#a8dcff', finding:'One endless ocean, no shore found.'},
 {name:'Frost', base:'#9fd8e8', band:'#ffffff', finding:'Frozen geysers sketch white fans.'},
 {name:'Umbral', base:'#39415e', band:'#8ea0c9', finding:'Night side glows with buried rivers.'},
 {name:'Saffron', base:'#e0b83c', band:'#fff0b3', finding:'Pollen clouds drift above savannas.'},
];
export function mulberry(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
