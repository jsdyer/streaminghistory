"""Serve the release on its real subpath and exercise it at three widths."""
import csv,json
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import tempfile, shutil, os, threading
from playwright.sync_api import sync_playwright
TOOL=json.loads(Path('tool.json').read_text())['id']
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    shutil.copytree('dist',Path(tmp)/TOOL)
    (Path(tmp)/'assets').mkdir()
    (Path(tmp)/'assets/tool-metrics.js').write_text('')
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=tmp,**kw)
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    root=f'http://127.0.0.1:{server.server_port}/{TOOL}/'
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    Path('browser-checks').mkdir(exist_ok=True)
    for width in [1280,390,320]:
        page=browser.new_page(viewport={'width':width,'height':850})
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        def check():
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
            assert page.locator('#detail .sources a').first.get_attribute('href').startswith('https://')
            assert not errors,errors
        page.goto(root)
        page.wait_for_selector('#detail .sources a')
        check()
        page.screenshot(path=f'browser-checks/{width}.png',full_page=True)
        page.click('[data-open="mbone-concert"]')
        assert 'Australia' in page.inner_text('#detail')
        page.click('[data-open="puretracks"]')
        assert 'downloads' in page.inner_text('#detail')
        page.select_option('#gap-sort','shortest')
        assert '162 days' in page.locator('.gap').first.inner_text()
        page.select_option('#gap-sort','longest')
        assert '1,252 days' in page.locator('.gap').first.inner_text()
        page.locator('.gap').filter(has_text='Spotify').locator('button').last.click()
        assert '#event=spotify-canada' in page.url
        check()
        page.fill('#q','Spotify')
        assert 'Spotify' in page.inner_text('#items')
        page.click('#reset')
        page.click('[data-open="spotify-canada"]')
        assert 'Canada' in page.inner_text('#detail')
        assert '#event=spotify-canada' in page.url
        page.select_option('#compare',index=1)
        assert page.locator('#comparison .pair button').count()>1
        page.select_option('#market','Canada')
        page.select_option('#kind','Launch')
        assert 'Spotify arrives in Canada' in page.inner_text('#detail')
        page.click('#prev')
        assert 'Spotify arrives in Canada' not in page.inner_text('#detail')
        page.click('#next')
        assert 'Spotify arrives in Canada' in page.inner_text('#detail')
        page.click('[data-open="rdio-end"]')
        assert 'Rdio stops streaming' in page.inner_text('#detail')
        page.click('#next')
        assert 'Pandora buys' in page.inner_text('#detail')
        check()
        page.reload()
        page.wait_for_selector('#detail .sources a')
        check()
        page.fill('#q','xyz nomatches xyz')
        assert page.is_disabled('#csv')
        page.click('#reset')
        with page.expect_download() as download:page.click('#csv')
        with download.value.path().open() as f:
            assert len(list(csv.reader(f)))>10
        check()
        page.close()
    browser.close()
    server.shutdown()
