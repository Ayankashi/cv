from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_content((ROOT / "standalone.html").read_text(encoding="utf-8"))
    page.locator("#start").click()
    page.wait_for_function("document.querySelector('#panelName').textContent.includes('PROFILE')", timeout=20000)
    page.locator("#fastTravel").click()
    for i in range(2, 6):
        page.locator(".dest").nth(i).click()
        page.locator(f"#room-{i} .project-link").first.click()
        page.frame_locator("#offlineApp").locator("h1").first.wait_for()
        page.locator("#offlineReturn").click()
    for i in (6,7): page.locator(".dest").nth(i).click()
    assert page.locator("#count").inner_text() == "8 / 8"
    page.locator("#journalOpen").click()
    with page.expect_download(): page.locator("#postcard").click()
    page.locator("#journal [data-close]").click()
    assert not errors, errors
    browser.close()
