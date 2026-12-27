from playwright.sync_api import sync_playwright
from pathlib import Path
import time
p=Path('/mnt/data/Ashish_Portfolio_V18_9_Cast_Shadows.html')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-webgl']);page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:print('console:',m.text[:200],flush=True) if m.type=='error' else None)
 t=time.time();page.set_content(p.read_text());page.wait_for_function('window.fieldnotesWorld?.lighting?.castShadowMap === 896',timeout=60000);page.wait_for_timeout(700);print('boot',round(time.time()-t,2),page.evaluate('window.fieldnotesWorld.lighting'),flush=True)
 print('header',page.locator('.toolbar button').all_text_contents(),flush=True)
 page.screenshot(path='/mnt/data/v189_day.png');page.locator('#theme').click();page.wait_for_function('window.fieldnotesWorld.lighting.mode === "night"');page.wait_for_timeout(350);page.screenshot(path='/mnt/data/v189_night.png');print('night',page.evaluate('window.fieldnotesWorld.lighting'),flush=True)
 page.locator('#reader').click();assert page.locator('body').evaluate('(e)=>e.classList.contains("reader")');page.locator('[data-stop="8"]').click();assert page.locator('#room-8').is_visible();
 for i,name in enumerate(['relay','pulse','atlas','prism'],2):
  page.locator(f'#room-8 [data-go="{i}"]').click();page.locator(f'#room-{i} a.project-link').first.click();page.wait_for_function('document.body.classList.contains("app-open")');print('app',name,'opened',flush=True);page.locator('#offlineReturn').click();page.locator('[data-stop="8"]').click()
 page.locator('#reader').click();page.locator('[data-stop="6"]').click();page.wait_for_function('window.fieldnotesWorld.player.z === 3.2');page.wait_for_timeout(300);page.screenshot(path='/mnt/data/v189_close.png');print('errors',errors,flush=True);b.close()
