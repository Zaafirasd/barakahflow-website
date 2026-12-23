import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createPreviewServer, root } from './preview.mjs';
import { guides } from './guides.mjs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch {
  const runtime = process.env.PLAYWRIGHT_RUNTIME_PACKAGE || join(process.env.USERPROFILE, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/package.json');
  ({ chromium } = createRequire(runtime)('playwright'));
}
const axePath = require.resolve('axe-core/axe.min.js');
const output = process.env.WEBSITE_EVIDENCE_DIR || resolve(root, '../output/website-refresh');
await mkdir(output, { recursive: true });
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const out = output + '/';
const axe = axePath;
const issues=[];
const test=async(width,height,theme)=>{
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme});
 p.setDefaultTimeout(10000);
 const url=origin;
 const prefix=width+'-'+theme;
 p.on('pageerror',e=>issues.push([prefix,e.message]));
 p.on('response',r=>{if(r.status()>=400)issues.push([prefix,'failed '+r.url()])});
 const ready=async(selector,key)=>p.waitForFunction(([s,k])=>{let img=document.querySelector(s+' .current');return img&&img.complete&&img.naturalWidth&&img.src.includes('/'+k)},[selector,key]);
 const shot=name=>p.screenshot({path:out+'check-'+prefix+'-'+name+'.png'});
 const go=async id=>{
   if(width<=820){await p.click('.menu'); await p.keyboard.press('Escape');assert.equal(await p.locator('.menu').getAttribute('aria-expanded'),'false');await p.click('.menu');}
   await p.click('header nav [href="#'+id+'"]');
   await p.waitForTimeout(1000);
   const pos=await p.evaluate(id=>Math.round((document.querySelector('#'+id+' .copy, #'+id+' h2')).getBoundingClientRect().top),id);
   assert.ok(pos >= 0 && pos < height, prefix+' scroll to '+id+' landed at '+pos);
 };
 await p.goto(url);
 await p.waitForSelector('.hero.enter');
 await p.waitForFunction(()=>!document.querySelector('.enter'));
 await shot('home');
 assert.equal(await p.getByRole('link',{name:/^Explore (budgets|savings goals|the Barakah Card collection)/}).count(),3);
 await p.click('.replay');
 assert.ok(await p.locator('.enter').count());
 await p.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await p.locator('.hero').evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.animationName==='turn').length),0);
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.click('#watch');
 await p.waitForSelector('.marked');
 await p.click('#play');
 await p.waitForTimeout(420);await shot('player');
 await p.click('.spot');
 await ready('.slides','entry');
 assert.match(await p.locator('.slides .current').getAttribute('alt'),/35\.50/);
 await p.waitForTimeout(680);await shot('player2');
 await p.keyboard.press('ArrowRight');await ready('.slides','saved');
 await p.keyboard.press('Escape');
 assert.ok(await p.locator('dialog').isHidden());
 await go('features');
 await p.waitForTimeout(1050);
 await shot('tour');
 await p.click('#try');await ready('#phone','entry');
 await p.waitForTimeout(320);await shot('entry');
 await p.click('#try');await ready('#phone','saved');
 assert.match(await p.innerText('#step-title'),/2,876.35/);
 await p.click('#try');await ready('#phone','home');
 for(const key of ['budget','bills','savings','wallet','spending']){
   await p.click('[data-step="'+key+'"]');await ready('#phone',key);
 }
 await p.evaluate(()=>['budget','home','bills','wallet','savings'].forEach(k=>document.querySelector('[data-step="'+k+'"]').click()));
 await ready('#phone','savings');
 await p.waitForTimeout(500);
 assert.equal(await p.locator('#phone img').count(),1);
 await go('cards');
 await p.click('[data-move="-1"]');await ready('.editions','pearl-platinum');
 await p.click('[data-edition="1"]');await p.keyboard.press('ArrowRight');await ready('.editions','midnight-gold');
 await p.waitForTimeout(400);await shot('cards');
 await p.click('[data-edition="0"]');await ready('.editions','essential');
 await p.click('.theme');
 const opposite=theme==='light'?'dark':'light';
 await ready('.editions','essential-'+opposite);
 await go('zakat');
 for(const key of ['zakat','timing','wealth']){
   await p.click('[data-zakat="'+key+'"]');
   await ready('.calculation',key+'-'+opposite);
   await p.waitForTimeout(330);await shot(key);
 }
 await go('faq');await p.locator('summary').first().click();
 assert.equal(await p.locator('details[open]').count(),1);
 await p.click('footer [href="/privacy-policy"]');
 await p.waitForURL('**/privacy-policy');
 assert.equal(await p.locator('html').getAttribute('data-theme'),opposite);
 await p.click('a[href="#retention"]');
 await p.waitForTimeout(1000);await shot('policy');
 await p.click('footer [href="/terms"]');await p.waitForURL('**/terms');
 await p.click('footer [href="/delete-account"]');await p.waitForURL('**/delete-account');
 assert.ok(await p.locator('a[href*="subject=BarakahFlow"]').count());
 await p.close();
};
try{
 await Promise.all([test(1366,768,'dark'),test(390,844,'light'),test(1024,860,'light')]);
 const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:780}});
 await p.goto(origin);await p.screenshot({path:out+'nojs.png'});
 assert.equal(await p.locator('.hero-card').isVisible(),true);
 assert.ok(await p.locator('footer [href="/terms"]').isVisible());
 for(const {slug} of guides){
   await p.goto(origin+slug);
   assert.ok(await p.locator('article h2').first().isVisible());
   assert.equal(await p.locator('.planner:visible').count(),0);
 }
 const q=await browser.newPage({colorScheme:'dark'});
 await q.addInitScript(()=>Object.defineProperty(window,'localStorage',{get:()=>{throw new Error('blocked')}}));
 await q.goto(origin); await q.click('.theme');assert.equal(await q.locator('html').getAttribute('data-theme'),'light');
 await p.close(); await q.close();
 const tests=[];
const files=['index','privacy-policy','terms','delete-account','support', ...guides.map(g=>g.slug)];
await Promise.all(['light','dark'].map(async colorScheme=>{
 const p=await browser.newPage({viewport:{width:1440,height:900},colorScheme,reducedMotion:'reduce'});
 p.on('pageerror',e=>issues.push(e.message));
 p.on('response',r=>{if(r.status()>=400)issues.push('failed '+r.url())});
 for(let file of files){
  await p.goto(origin+(file==='index'?'':file));
  if(file==='hajj-umrah-savings'){
    const result = p.locator('.planner output');
    assert.equal(await result.innerText(),'500 per month · 3,000 left to save');
    await p.locator('#target').focus();
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'saved');
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'months');
    await p.fill('#months','0');
    assert.match(await result.innerText(),/whole month/);
    await p.fill('#months','7');
    assert.match(await result.innerText(),/^428\.58 per month/);
    await p.fill('#saved','7500');
    assert.match(await result.innerText(),/Target reached/);
    await p.fill('#saved','');
    assert.match(await result.innerText(),/positive target/);
    await p.fill('#saved','4500');
    await p.fill('#months','6');
  }
  await p.addScriptTag({path:axe});
  await p.evaluate(async()=>{await document.fonts.ready; for(let img of document.images) img.loading='eager';await Promise.all([...document.images].map(i=>i.decode()))});
  for(let width of [320,360,390,430,540,601,720,721,768,820,821,940,960,1024,1280,1440,1920]){
   if(file!=='index'&&![320,390,768,1024,1440].includes(width))continue;
   await p.setViewportSize({width,height:width<=420?820:900});
   for(const percent of [100,200]){
     if(percent===200&&![320,390,768,1280].includes(width))continue;
     const errors=await p.evaluate(percent=>{
        document.documentElement.style.fontSize=percent+'%';
        const all = s=>[...document.querySelectorAll(s)];
        const failures=all('h1,h2,h3,button,a,summary,header,.copy,.answers,.bar nav,footer,.card-caption,.story,.intro p,article p,.steps').filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3).map(e=>[e.className||e.tagName,e.innerText.slice(0,12),e.scrollWidth-e.clientWidth]);
        if(document.body.scrollWidth>innerWidth+1)failures.push(['body',document.body.scrollWidth-innerWidth]);
        if(document.querySelector('header').offsetHeight>innerHeight*.35)failures.push(['header height',document.querySelector('header').offsetHeight]);
        return failures;
     },percent);
     if(errors.length)issues.push({file,width,percent,colorScheme,errors});
     tests.push([file,width,percent,colorScheme]);
     if(percent===100&&[390,1440].includes(width)){
        const violations=await p.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag21a']}})).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary.slice(-135)])]));
        if(violations.length)issues.push({file,width,colorScheme,violations});
        if(file==='privacy-policy'||file==='terms'||file==='hajj-umrah-savings'||file==='zakat-guide')await p.screenshot({path:out+file+'-'+width+'-'+colorScheme+'.png'});
     }
     if(percent!==100)await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
   }
  }
  if(colorScheme==='light'){
    const links=await p.evaluate(()=>[...document.links].filter(a=>a.origin===location.origin).map(a=>a.href));
    for(const link of links){const r=await p.request.get(link);const id=new URL(link).hash.slice(1);if(!r.ok()||(id&&!(await r.text()).includes('id="'+id+'"')))issues.push({file,link})}
  }
 }
 await p.close();
}));
 assert.deepEqual(issues, []);
 console.log('PASS: tour, interactions, theme, reduced motion, fallback content, accessibility and '+tests.length+' layouts.');
} finally {
 await browser.close();
 server.close();
}
