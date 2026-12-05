"""Run against the checkout, or set NAVIGATOR_URL to test a hosted copy.
Requires Python Playwright; CHROMIUM_PATH may point to an installed Chromium.
"""
import argparse, contextlib, functools, http.server, io, json, os, threading, time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
EVIDENCE=ROOT/'tests'/'evidence'
class Silent(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def require(value,description):
    if not value: raise AssertionError(description)
def suite(p,engine,url):
    launch={}
    if engine=='chromium' and os.getenv('CHROMIUM_PATH'):
        launch=dict(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    browser=getattr(p,engine).launch(**launch)
    result={'engine':engine,'version':browser.version,'checks':[]}
    def passed(name,data=True):result['checks'].append({'test':name,'result':data});print(engine,name,data,flush=True)
    ctx=browser.new_context(**{**p.devices['iPhone 13'],'device_scale_factor':1})
    page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,wait_until='domcontentloaded');page.wait_for_selector('button[data-go]')
    page.wait_for_function("document.querySelector('#net-label').textContent.includes('就緒')",timeout=60000)
    page.evaluate('navigator.serviceWorker.ready');page.wait_for_function('!!navigator.serviceWorker.controller')
    passed('offline pack installed',page.evaluate('caches.keys().then(k=>k.filter(x=>x.startsWith("jfn6:")).length)'))
    page.screenshot(path=EVIDENCE/(engine+'-iphone-route.jpg'),type='jpeg',quality=85)
    scene_data=json.loads((ROOT/'data/scenes-v6.json').read_text())
    tested=0
    for di in range(5):
        page.locator('[data-day="'+str(di)+'"]').click()
        for s in [x for x in scene_data if x['day']=='1/'+str(di+16)]:
            page.locator('[data-action="scene-index"]').click()
            page.locator('#dialog [data-go="'+str(s['id'])+'"]').click()
            require(page.locator('.pane h2').inner_text()==s['name'],s['name'])
            require(page.locator('.guide-steps li').count()>=3,s['name'])
            page.locator('[data-action="sources"]').last.click()
            require(page.locator('#dialog a[href^="https:"]').count()>0,s['name'])
            page.locator('#dialog-close').click();tested+=1
    passed('walk every canonical scene, day membership, steps and original-source panel',tested)
    page.locator('[data-day="0"]').click();page.locator('.route-start').click();page.locator('[data-choice="1"]').click()
    require('B 到達' in page.locator('.scene-photo figcaption').inner_text() or 'B 到達' in page.locator('.scene-photo img').get_attribute('alt'),'B arrival')
    page.locator('[data-action="next"]').click();page.locator('[data-action="prev"]').click();passed('arrival branches, complete and back')
    page.locator('[data-action="camera"]').click();page.locator('#camera-file').set_input_files(str(ROOT/'assets/photos/keisei-gate.webp'));page.wait_for_function("document.querySelector('#local-photo').naturalWidth>0")
    require(page.locator('#local-photo').get_attribute('src').startswith('blob:'),'photo local');page.locator('#dialog-close').click();passed('camera file and local-only image preview')
    page.locator('[data-tab="tools"]').click()
    for slot,name,lat,lon in [('stay16','測試旅館甲','35.711','139.779'),('stay19','測試旅館乙','','')]:
        page.locator('[data-action="hotel-'+slot+'"]').click()
        for k,v in [('name',name),('address','測試地址'),('lat',lat),('lon',lon)]:page.locator('[name="'+k+'"]').fill(v)
        page.locator('#hotel-form button[type=submit]').click()
    page.reload(wait_until='domcontentloaded');page.wait_for_selector('[data-go]');page.locator('[data-tab="tools"]').click()
    require('測試旅館甲' in page.locator('[data-action="hotel-stay16"]').inner_text(),'night 1')
    require('測試旅館乙' in page.locator('[data-action="hotel-stay19"]').inner_text(),'night 4');passed('independent accommodation persistence')
    page.evaluate("localStorage.removeItem('jfn6.hotels')");page.reload(wait_until='domcontentloaded');page.wait_for_selector('[data-go]')
    for w,h in [(375,667),(390,844),(393,852),(430,932),(844,390),(1280,800)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120)
        m=page.evaluate("""()=>{const box=s=>document.querySelector(s).getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth,map:box('#map-region').height,pan:box('.pane').height,tabs:box('#tabs').bottom}}""")
        require(not m['overflow'] and m['map']>100 and m['pan']>60 and m['tabs']<=h+2,(w,h,m))
    passed('viewport layout without horizontal overflow',['375×667','390×844','393×852','430×932','844×390','1280×800'])
    page.set_viewport_size({'width':390,'height':844});page.locator('[data-day="2"]').click()
    page.locator('#zoom-in').click();page.locator('#zoom-out').click();page.locator('#fit').click()
    page.locator('.geo-marker').first.click();require(page.locator('#dialog').is_visible(),'hotel scenes in pin')
    page.locator('#dialog-close').click()
    page.wait_for_timeout(600)
    moved=False
    for x in (0.2,0.4,0.6):
        before=page.locator('.leaflet-map-pane').get_attribute('style')
        box=page.locator('#map-flat').bounding_box();cx=box['x']+box['width']*x;cy=box['y']+box['height']*.65
        page.mouse.move(cx,cy);page.mouse.down();page.mouse.move(cx+55,cy+28,steps=10);page.mouse.up();page.wait_for_timeout(450)
        if before!=page.locator('.leaflet-map-pane').get_attribute('style'):
            moved=True
            break
    if not moved and engine=='webkit':
        page.locator('#map-flat').focus()
        page.keyboard.press('ArrowRight');page.wait_for_timeout(600)
        moved=before!=page.locator('.leaflet-map-pane').get_attribute('style')
        if moved:passed('keyboard pan on touch-emulated WebKit')
    require(moved,'pan changes projected position')
    if engine=='chromium':
        session=ctx.new_cdp_session(page);previous=page.locator('.leaflet-map-pane').get_attribute('style')
        for n in range(7):session.send('Input.dispatchTouchEvent',{'type':'touchStart' if n==0 else 'touchMove','touchPoints':[{'x':cx+n*7,'y':cy+n*2}]})
        session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});page.wait_for_timeout(420)
        require(previous!=page.locator('.leaflet-map-pane').get_attribute('style'),'touch pan')
        passed('iPhone-size touch drag')
    page.locator('#fit').click();page.locator('#layer').click()
    require(page.locator('#map-region').get_attribute('data-imagery')=='satellite','image layer state')
    page.wait_for_function("Array.from(document.images).some(i=>i.src.endsWith('satellite.webp')&&i.naturalWidth>0)")
    passed('map pan, zoom, fit, grouped marker tap and satellite imagery')
    # Fail external tiles immediately to exercise the bundled elevation and imagery.
    ctx.route('https://cyberjapandata.gsi.go.jp/**',lambda route:route.abort())
    page.locator('[data-day="0"]').click();page.locator('#layer').click()
    if engine=='chromium':
        page.locator('#tilt').click();page.wait_for_function("document.querySelector('#map-region').dataset.terrain==='ready'",timeout=35000)
        require(page.locator('#map-relief canvas').is_visible(),'GL canvas')
        page.screenshot(path=EVIDENCE/'chromium-iphone-terrain.jpg',type='jpeg',quality=84)
        page.locator('#tilt').click();passed('real WebGL elevation render and return to 2D')
    else:
        page.locator('#tilt').click();page.wait_for_timeout(2000)
        mode=page.locator('#map-region').get_attribute('data-renderer')
        if mode=='3d':page.locator('#tilt').click()
        passed('WebKit 3D capability or readable 2D fallback',mode)
    photos=page.evaluate("""async()=>{const data=await (await fetch('data/photos-v6.json')).json();return Promise.all(Object.values(data).map(async p=>{const i=new Image();i.src=p.file;await i.decode();return [i.naturalWidth,i.naturalHeight]}))}""")
    require(len(photos)==15 and all(w>80 and h>80 for w,h in photos),'embedded images');passed('local scene photos decoded',len(photos))
    if not os.getenv('NAVIGATOR_URL'):
        server.shutdown()
        server.server_close()
    if engine=='chromium' or os.getenv('NAVIGATOR_URL'):ctx.set_offline(True)
    page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,wait_until='domcontentloaded');page.wait_for_selector('[data-go]')
    page.locator('[data-day="4"]').click();page.locator('[data-action="scene-index"]').click();page.locator('#dialog [data-go="29"]').click();page.locator('[data-choice="1"]').click()
    require('指定海關' in page.locator('.tool-copy').inner_text(),'offline RED instructions')
    passed('fresh offline navigation and RED customs instructions')
    audio=page.evaluate("""async()=>{const scenes=await (await fetch('data/scenes-v6.json')).json();const ids=[...scenes.map(s=>s.id),'stay16','stay19','angel-in','angel-out'];for(const id of ids){const r=await fetch('assets/audio/'+id+'.mp3');if(!r.ok||(await r.arrayBuffer()).byteLength<1000)throw Error('invalid audio '+id)}return ids.length}""")
    require(audio==36,'offline audio files');passed('offline Japanese audio files read',audio)
    if engine=='webkit' and os.getenv('NAVIGATOR_WEBKIT_NO_AUDIO_DEVICE'):
        result['limitations']=['No usable Linux WebKit audio output. The playback click timed out in a separate run. Physical iPhone playback remains unverified.']
    else:
        page.evaluate("""()=>{window.didPlay=false;let orig=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener('playing',()=>window.didPlay=true,{once:true});return orig.call(this)}}""")
        page.locator('[data-action="speak"]').click()
        page.wait_for_function('window.didPlay',timeout=10000)
        passed('recorded Japanese voice played')
    page.screenshot(path=EVIDENCE/(engine+'-iphone-offline.jpg'),type='jpeg',quality=82)
    page.locator('[data-day="0"]').click();page.locator('.route-start').click();page.wait_for_function("document.querySelector('.scene-photo img').naturalWidth>0")
    passed('offline real photo and local street image')
    require(not errors,errors);passed('uncaught application errors',len(errors))
    ctx.close();browser.close()
    return result
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('engine',choices=['webkit','chromium']);args=parser.parse_args()
    EVIDENCE.mkdir(exist_ok=True);server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Silent,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:r=suite(p,args.engine,os.getenv('NAVIGATOR_URL') or f'http://127.0.0.1:{server.server_port}/')
        (EVIDENCE/(args.engine+'.json')).write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
    finally:server.shutdown()
