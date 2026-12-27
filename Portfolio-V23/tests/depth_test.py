from playwright.sync_api import sync_playwright
from pathlib import Path
h=(Path(__file__).resolve().parents[1]/'standalone.html').read_text()
check='''if(!gl){const A=[[0,0,0],[12,0,12],[0,12,0]],B=[[0,0,6],[12,0,6],[0,12,6]],out=new Uint32Array(144),z=new Float32Array(144);z.fill(-Infinity);cpuTriangle(A[0],A[1],A[2],1,out,z,12,12);cpuTriangle(B[0],B[1],B[2],2,out,z,12,12);const expected=out.slice();z.fill(-Infinity);out.fill(0);cpuTriangle(B[0],B[1],B[2],2,out,z,12,12);cpuTriangle(A[0],A[1],A[2],1,out,z,12,12);window.depthRegression=out.every((p,i)=>p===expected[i])&&out[1]===2&&out[9]===1;}'''
h=h.replace("await boot.step(90,'Opening the expedition'",check+"\nawait boot.step(90,'Opening the expedition'",1)
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox','--disable-webgl']);page=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(h,wait_until='domcontentloaded');page.locator('#worldBoot').wait_for(state='hidden',timeout=20000);print('ready',page.evaluate('window.fieldnotesWorld'),errors,flush=True);assert page.evaluate('window.depthRegression===true');assert page.evaluate('window.fieldnotesWorld.faces===window.fieldnotesWorld.prepared')
 for i in range(8):
  page.locator('#rotate').click();page.wait_for_timeout(100);d=page.evaluate('window.fieldnotesWorld');assert d['prepared']==d['faces'];assert d['depthTest'];assert not errors,errors
 print('8 orbit views and depth order regression passed',flush=True)
 page.locator('#zoomIn').click();page.locator('#zoomIn').click();page.locator('#zoomIn').click();page.wait_for_timeout(150);page.locator('#reset').click();page.locator('#theme').click();page.wait_for_timeout(150);page.locator('#fastTravel').click()
 for i in range(2,6):
  page.locator('#destinations button').nth(i).click();page.locator(f'#room-{i} .project-link').first.click();page.frame_locator('#offlineApp').locator('h1').first.wait_for(timeout=10000);page.locator('#offlineReturn').click()
 print('4 apps launch passed',errors,flush=True)
 page2=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page2.on('pageerror',lambda e:errors.append(str(e)));page2.set_content(h);page2.locator('#worldBoot').wait_for(state='hidden',timeout=20000);assert page2.evaluate('document.documentElement.scrollWidth===innerWidth');assert not errors,errors;print('mobile passed',flush=True);b.close()
