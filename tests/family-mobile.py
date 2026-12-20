"""Run with Python Playwright and WebKit with a temporary local origin."""
import json,http.server,threading,functools
from pathlib import Path
class Silent(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Silent,directory=str(Path(__file__).resolve().parents[1])))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'

from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.webkit.launch()
    ctx=browser.new_context(**pw.devices['iPhone 13'])
    p=ctx.new_page()
    p.set_default_timeout(8000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url,wait_until='domcontentloaded')
    p.wait_for_function("document.querySelector('#net-label').textContent.includes('就緒')",timeout=60000)
    p.wait_for_function('!!navigator.serviceWorker.controller')
    server.shutdown()
    server.server_close()
    p.close()
    p=ctx.new_page()
    p.set_default_timeout(8000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url,wait_until='domcontentloaded')
    def tap(sel):
        p.locator(sel).first.tap()
    def family(key):
        tap('#dialog [data-family="'+key+'"]')
    tap('[data-day="4"]')
    tap('[data-place="tawara"]')
    assert 'G18' in p.inner_text('.family .checkpoint')
    family('go-1')
    assert '京成' in p.inner_text('.family .checkpoint')
    tap('#dialog-close')
    tap('[data-place="metro"]')
    assert '京成' in p.inner_text('.family .checkpoint')
    tap('#dialog-close')
    tap('[data-day="1"]')
    tap('.family-start')
    family('list')
    family('go-6')
    tap('.bus-times summary')
    p.fill('#bus-time','12:15')
    assert '13:15' in p.inner_text('#bus-result')
    tap('#dialog-close')
    p.goto(url,wait_until='domcontentloaded')
    tap('.family-start')
    assert 'ながたや' in p.inner_text('.family .checkpoint')
    tap('.dialog-help')
    family('em-0')
    assert '子ども' in p.inner_text('.staff')
    assert p.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert not errors,errors
    print(json.dumps(dict(engine='WebKit',version=browser.version,device='iPhone 13 emulation',localServerStopped=True,transfers=True,bus=True,resume=True,childHelp=True,pageErrors=errors)))
    browser.close()
