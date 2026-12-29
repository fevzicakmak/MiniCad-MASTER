import base64
def icon(name,mime):
 return 'data:image/'+mime+';base64,'+base64.b64encode(Path('minicad',name).read_bytes()).decode()
edit('<title>Statik Mini</title>', '<title>MiniCad</title><meta name="theme-color" content="#101c28"><meta name="apple-mobile-web-app-title" content="MiniCad"><link rel="icon" type="image/png" sizes="32x32" href="'+icon('icon-32.png','png')+'"><link rel="apple-touch-icon" sizes="180x180" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest">')
edit('<header><div id="brand">',Path('splash.html').read_text().replace('MARK_WEBP',icon('mark.webp','webp'))+'<header><div id="brand">')
