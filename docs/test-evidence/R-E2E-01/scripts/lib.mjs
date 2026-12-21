import { chromium } from 'playwright';
export const URL='http://localhost:5173';
export async function launch(){ return chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true}); }
export async function win(browser,name){ const ctx=await browser.newContext({viewport:{width:1280,height:800},locale:'vi-VN'}); const p=await ctx.newPage(); p.name=name; p.on('pageerror',e=>console.log(`[${name}] pageerror`,e.message)); return p; }
export async function shot(p,tag){ await p.screenshot({path:`shots/${tag}-${p.name}.png`}); }
export async function login(p,u){ await p.goto(URL); await p.getByLabel('Tên đăng nhập').fill(u); await p.locator('#password').fill('Matkhau123'); await p.getByRole('button',{name:'Đăng nhập'}).click(); await p.waitForTimeout(1200); }
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function clk(p,name,scope){ const s=scope??p; for (const role of ['button','link','menuitem','tab']){ const l=s.getByRole(role,{name,exact:true}); if(await l.count()){ await l.first().click(); await p.waitForTimeout(600); return; } } await s.getByText(name,{exact:true}).first().click(); await p.waitForTimeout(600); }
