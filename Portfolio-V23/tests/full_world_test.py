from playwright.sync_api import sync_playwright
from pathlib import Path
h=(Path(__file__).resolve().parents[1]/'standalone.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(args=['--disable-webgl']);page=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
 page.set_content(h,wait_until='domcontentloaded');page.locator('#worldBoot').wait_for(state='hidden',timeout=15000); print('ready',page.evaluate('window.fieldnotesWorld'),errors,flush=True);assert page.evaluate('window.fieldnotesWorld.faces===window.fieldnotesWorld.prepared');
 for i in range(8):
  page.locator('#rotate').click();page.wait_for_timeout(130);d=page.evaluate('window.fieldnotesWorld');f=d['frameBounds'];v=d['viewport'];assert d['prepared']==d['faces'];assert f['left']>=0 and f['right']<=v['width'] and f['top']>=0 and f['bottom']<=v['height'],d
 print('8 orbit views fit',flush=True)
 page.locator('#follow').click();page.wait_for_timeout(500);assert page.evaluate('window.fieldnotesWorld.following');page.locator('#reset').click();page.wait_for_timeout(400);assert page.evaluate('!window.fieldnotesWorld.following && window.fieldnotesWorld.zoom===1');page.locator('#theme').click();page.wait_for_timeout(200);
 page.locator('#start').click();page.wait_for_function("document.querySelector('#panelName').textContent.includes('PROFILE')",timeout=20000);page.locator('#fastTravel').click()
 for i in range(2,6):
  page.locator('#destinations button').nth(i).click();page.locator(f'#room-{i} .project-link').first.click();page.frame_locator('#offlineApp').locator('h1').first.wait_for();page.locator('#offlineReturn').click()
 for i in (6,7):page.locator('#destinations button').nth(i).click()
 assert page.locator('#count').inner_text()=='8 / 8';page.locator('#journalOpen').click();
 with page.expect_download():page.locator('#postcard').click()
 page.locator('#journal [data-close]').click();print('apps, journal, walk, postcard passed',errors,flush=True)
 page2=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page2.on('pageerror',lambda e:errors.append(str(e)));page2.set_content(h);page2.locator('#worldBoot').wait_for(state='hidden',timeout=15000);print('mobile',page2.evaluate('window.fieldnotesWorld'),flush=True);assert page2.evaluate('document.documentElement.scrollWidth===innerWidth');assert not errors,errors;b.close()
