from pathlib import Path
from playwright.sync_api import sync_playwright
import os
h=Path(os.environ.get('FIELDNOTES_HTML',str(Path(__file__).resolve().parents[1]/'standalone.html'))).read_text().replace("await boot.step(90,'Opening the expedition'", "window.test183={doors,blocked,findPath,clearSegment,go,player,roadSegments,roadDistance};\nawait boot.step(90,'Opening the expedition'",1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);pg=b.new_page(viewport={'width':1440,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.set_content(h);pg.locator('#worldBoot').wait_for(state='hidden',timeout=30000)
 print('ready',errs,flush=True)
 assert pg.locator('#destinations button').count()==5 and pg.locator('#stamps button').count()==5
 assert pg.locator('.world-info,#rotate,#zoomOut,#zoomIn,#follow,#fastTravel,#room-9').count()==0
 assert pg.locator('#reset').is_visible() and pg.locator('#intro').is_visible()
 print('guide',pg.locator('#destinations button').all_inner_texts(),flush=True)
 print('blocked',pg.evaluate('test183.doors.map(p=>test183.blocked(...p))'),flush=True)
 pg.locator('[data-stop="1"]').click();pg.locator('#ridePrompt[data-ride="1"]').wait_for(state='visible',timeout=30000)
 pg.locator('#ridePrompt').click();pg.locator('#room-1').wait_for(state='visible');pg.locator('#closePanel').click()
 for i in [8,6,7,0]:
  pg.evaluate(f'test183.go({i},true)');pg.locator(f'#ridePrompt[data-ride="{i}"]').wait_for(state='visible');assert pg.locator('#intro').is_visible();pg.locator('#ridePrompt').click()
  if i:pg.locator(f'#room-{i}').wait_for(state='visible');pg.locator('#closePanel').click()
 assert pg.locator('#journalBadge').inner_text()=='5/5'
 print('5/5 journal and prompts pass',flush=True)
 for i,name in enumerate(['Relay','Pulse','Atlas','Prism'],2):
  pg.evaluate(f'test183.go({i},true)');pg.locator('#ridePrompt').wait_for(state='visible');assert pg.locator('#ridePrompt strong').inner_text()==name;pg.locator('#ridePrompt').click();pg.locator(f'#room-{i}').wait_for(state='visible');pg.locator(f'#room-{i} a.project-link').first.click();pg.locator('#offlineApp').wait_for(state='visible');pg.locator('#offlineReturn').click();pg.locator('#closePanel').click()
 pg.locator('#reset').click();pg.wait_for_timeout(700);assert pg.evaluate('!fieldnotesWorld.following')
 print('all four apps and reset pass',errs,flush=True)
 results=pg.evaluate('''()=>{let bad=[],total=0;for(let i=0;i<test183.doors.length;i++)for(let j=0;j<test183.doors.length;j++)if(i!==j){total++;let r=test183.findPath(...test183.doors[i],...test183.doors[j]);if(!r.length||r.some((v,k)=>!test183.clearSegment(...(k?r[k-1]:test183.doors[i]),...v)))bad.push([i,j])}return {total,bad}}''')
 print('routes',results,flush=True);assert not results['bad'] and not errs
 b.close()
