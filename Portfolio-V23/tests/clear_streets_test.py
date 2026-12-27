from pathlib import Path
from playwright.sync_api import sync_playwright
h=(Path(__file__).resolve().parents[1]/'standalone.html').read_text().replace("await boot.step(90,'Opening the expedition'", "window.test186={doors,blocked,findPath,clearSegment,go,player,roadSegments,roadDistance,roadClear,roadsideAudit,obstacles,scenery};\nawait boot.step(90,'Opening the expedition'",1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);pg=b.new_page(viewport={'width':1440,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.set_content(h);pg.locator('#worldBoot').wait_for(state='hidden',timeout=30000); print('ready',errs,pg.evaluate('fieldnotesWorld'),flush=True)
 pg.screenshot(path='v186_overview.png')
 print('props',pg.evaluate('test186.roadsideAudit.reduce((m,p)=>(m[p.kind]=(m[p.kind]||0)+1,m),{})'),flush=True)
 print('road-clear',pg.evaluate('test186.roadsideAudit.every(p=>test186.roadClear(p.x,p.z,p.w,p.d))'),flush=True)
 print('blocked doors',pg.evaluate('test186.doors.map(p=>test186.blocked(...p))'),flush=True)
 results=pg.evaluate('''()=>{let bad=[],total=0;for(let i=0;i<test186.doors.length;i++)for(let j=0;j<test186.doors.length;j++)if(i!==j){total++;let r=test186.findPath(...test186.doors[i],...test186.doors[j]);if(!r.length||r.some((v,k)=>!test186.clearSegment(...(k?r[k-1]:test186.doors[i]),...v)))bad.push([i,j])}return {total,bad}}''');print('routes',results,flush=True)
 pg.evaluate('test186.go(8,true)');pg.locator('#ridePrompt[data-ride="8"]').wait_for(state='visible');pg.wait_for_timeout(700);pg.screenshot(path='v186_playground.png')
 for i in range(2,6):
  pg.evaluate(f'test186.go({i},true)');pg.locator(f'#ridePrompt[data-ride="{i}"]').wait_for(state='visible');pg.locator('#ridePrompt').click();pg.locator(f'#room-{i} a.project-link').first.click();pg.locator('#offlineApp').wait_for(state='visible');pg.locator('#offlineReturn').click();pg.locator('#closePanel').click()
 print('4 apps',errs,flush=True)
 pg.locator('#reset').click();pg.wait_for_timeout(1000);print('resolution',pg.evaluate('fieldnotesWorld.resolution'),flush=True);assert not errs and not results['bad']
 b.close()
