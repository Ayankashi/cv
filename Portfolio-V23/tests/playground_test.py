from pathlib import Path
from playwright.sync_api import sync_playwright
h=(Path(__file__).resolve().parents[1] / 'standalone.html').read_text()
h=h.replace("await boot.step(90,'Opening the expedition'", "window.test18={doors,obstacles,blocked,findPath,clearSegment,walk,go,player,ride:()=>({target,destination,following,near:window.fieldnotesWorld?.near}),setPlayer:(x,z)=>{player.x=x;player.z=z;request()},arrive};\nawait boot.step(90,'Opening the expedition'",1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);pg=b.new_page(viewport={'width':1440,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.set_content(h);pg.locator('#worldBoot').wait_for(state='hidden',timeout=30000);print('ready',pg.evaluate('window.fieldnotesWorld'),errs,flush=True)
 print('doors',pg.evaluate('test18.doors.map(([x,z])=>({x,z,blocked:test18.blocked(x,z),hits:test18.obstacles.filter(s=>Math.abs(x-s.x)<s.w/2+.22&&Math.abs(z-s.z)<s.d/2+.22)}))'),flush=True)
 print('paths',pg.evaluate('test18.doors.map((a,i)=>test18.doors.map((b,j)=>i===j||test18.findPath(...a,...b).length>0))'),flush=True)
 print('collision',pg.evaluate("""()=>{let t=test18;const original={x:t.player.x,z:t.player.z};const checks=[];for(const q of [{x:-6.1,z:1.8,w:1.05,d:1.8},...t.obstacles.filter(s=>s.w<.36&&s.d<.36).slice(0,5)]){let x=q.x-q.w/2-.24,z=q.z;if(t.blocked(x,z)){continue}t.setPlayer(x,z);t.walk(1,0,.6);checks.push({x:q.x,z:q.z,blocked:Math.abs(t.player.x-x)<.001&&!t.blocked(t.player.x,t.player.z)});}t.setPlayer(original.x,original.z);return checks}"""),flush=True)
 pg.screenshot(path='v18_world.png');pg.locator('#destinations button').nth(2).click();pg.wait_for_timeout(1000);print('walking',pg.evaluate('test18.ride()'),pg.evaluate('test18.player'),flush=True)
 pg.locator('#ridePrompt').wait_for(state='visible',timeout=35000);pg.screenshot(path='v18_playground.png');pg.locator('#ridePrompt').click();pg.locator('#room-2 .project-link').first.click();pg.frame_locator('#offlineApp').locator('h1').first.wait_for(timeout=10000);pg.locator('#offlineReturn').click();print('ride popup and app passed',errs,flush=True)
 pg.locator('#fastTravel').click()
 for i in range(3,6):
  pg.locator('#destinations button').nth(i).click();pg.locator(f'#room-{i} .project-link').first.click();pg.frame_locator('#offlineApp').locator('h1').first.wait_for(timeout=10000);pg.locator('#offlineReturn').click()
 print('4 apps passed',errs,flush=True)
 pg.locator('#closePanel').click();pg.locator('#reset').click();pg.wait_for_timeout(400);pg.screenshot(path='v18_overview.png');print('errors',errs,flush=True)
 pg2=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg2.on('pageerror',lambda e:errs.append(str(e)));pg2.set_content(h);pg2.locator('#worldBoot').wait_for(state='hidden',timeout=30000);assert pg2.evaluate('document.documentElement.scrollWidth===innerWidth');pg2.screenshot(path='v18_mobile.png');print('mobile passed',errs,flush=True);assert not errs
 b.close()
