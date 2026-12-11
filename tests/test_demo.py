"""Teste de navegação real. Requer Python, playwright e Chromium.
Execute na raiz: python tests/test_demo.py. Não utiliza dados externos.
"""
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import shutil

ROOT = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'

def login(page, user, terminal=None, password='girassol123'):
    if terminal:
        page.locator('#tab-pos').click()
        page.locator('#terminal').fill(terminal)
    else:
        page.locator('#tab-work').click()
    page.locator('#username').fill(user)
    page.locator('#password').fill(password)
    page.locator('#login-submit').click()

try:
    with sync_playwright() as p:
        executable = shutil.which('chromium') or shutil.which('chromium-browser')
        browser = p.chromium.launch(executable_path=executable, args=['--no-sandbox'])
        page = browser.new_page(viewport={'width':1440,'height':900})
        page.set_default_timeout(3000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        import sys
        inline = '--inline' in sys.argv
        def inline_load(page, saved=None):
            # Fallback para ambientes que bloqueiam navegação HTTP. Simula storage.
            html=(ROOT/'index.html').read_text()
            html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+ (ROOT/'style.css').read_text()+'</style>')
            for f in ['demo-config.js','script.js','portal.js']:
                html=html.replace(f'<script defer src="{f}"></script>','')
            import base64
            svg=base64.b64encode((ROOT/'assets/sunflower.svg').read_bytes()).decode()
            html=html.replace('assets/sunflower.svg','data:image/svg+xml;base64,'+svg)
            page.set_content(html)
            page.evaluate("saved=>{const m=new Map(Object.entries(saved||{}));Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}", saved)
            for f in ['demo-config.js','script.js','portal.js']:
                page.add_script_tag(content=(ROOT/f).read_text())
        if inline: inline_load(page)
        else: page.goto(url)
        assert page.locator('#portal').is_visible()
        if '--screenshots' in sys.argv: page.screenshot(path=str(ROOT.parent/'girassol-portal.png'))
        login(page,'caixa',password='errada')
        assert 'inválidos' in page.locator('#login-error').inner_text()
        login(page,'estoque','CX-01')
        assert 'não possui' in page.locator('#login-error').inner_text()
        login(page,'caixa','CX-99')
        assert 'inválido' in page.locator('#login-error').inner_text()
        login(page,'caixa')
        assert page.locator('#content h1').inner_text()=='Olá, Ana.'
        if '--screenshots' in sys.argv: page.screenshot(path=str(ROOT.parent/'girassol-workspace.png'))
        assert page.locator('nav [data-page=finance]').count()==0
        page.evaluate("location.hash='#finance'")
        page.wait_for_function("location.hash === '#home'")
        assert page.locator('#content h1').inner_text()=='Olá, Ana.'
        page.locator('nav [data-page=attendance]').click()
        assert 'Nenhum registro real' in page.locator('#content').inner_text()
        page.locator('#logout').click()
        login(page,'caixa','CX-01')
        assert page.locator('#content h1').inner_text()=='Frente de caixa'
        if '--screenshots' in sys.argv: page.screenshot(path=str(ROOT.parent/'girassol-caixa.png'))
        page.locator('#saleSearch').fill('1001')
        page.locator('#saleSearch').press('Enter')
        assert '24,90' in page.locator('#cart').inner_text()
        page.locator('[data-action=finish]').click()
        assert 'Venda concluída' in page.locator('#toast').inner_text()
        assert page.evaluate("JSON.parse(localStorage.getItem(key)).products[0].stock")==31
        assert page.evaluate("JSON.parse(localStorage.getItem(key)).sales[0].terminal")=='CX-01'
        assert page.evaluate("JSON.parse(localStorage.getItem(key)).sales[0].employeeId")==3
        if inline:
            saved=page.evaluate("({[key]:localStorage.getItem(key)})")
            page.close()
            page=browser.new_page(viewport={'width':1440,'height':900})
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('dialog',lambda d:d.accept())
            inline_load(page,saved)
        else: page.reload()
        assert page.locator('#portal').is_visible()
        login(page,'estoque')
        page.locator('nav [data-page=products]').click()
        assert page.locator('[data-action=product]').count()==0
        assert page.locator('[data-action=export]').count()==0
        page.locator('nav [data-page=stock]').click()
        page.locator('[data-action=move]').first.click()
        page.locator('#f-qty').fill('2')
        page.locator('#form button[type=submit]').click()
        assert page.evaluate("JSON.parse(localStorage.getItem(key)).products[0].stock")==33
        page.locator('#logout').click()
        login(page,'dono')
        for name in ['dashboard','products','stock','team','suppliers','finance','sales','profile','schedule','attendance','home']:
            page.locator(f'nav [data-page={name}]').click()
            assert page.locator('#content h1').count()==1
        page.locator('nav [data-page=products]').click()
        page.locator('#file').set_input_files(str(ROOT/'demo_products.json'))
        page.wait_for_function("JSON.parse(localStorage.getItem(key)).products.length===10")
        assert page.evaluate("JSON.parse(localStorage.getItem(key)).sales.length")==1
        assert page.evaluate("JSON.parse(localStorage.getItem(key)).moves.length")==2
        page.locator('#logout').click()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        login(page,'gerente')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors,errors
        browser.close()
        print('PASS: login, credenciais inválidas, terminais, perfis, rota restrita, ponto ilustrativo, venda, saldo, persistência, movimentação, importação e layout mobile.')
finally:
    server.shutdown()
