import os
base = os.path.dirname(os.path.abspath(__file__))
leer = lambda p: open(os.path.join(base, p), encoding='utf-8').read()
html = leer('src/plantilla.html') + '\n<script>\n' + leer('src/arte.js') + '\n' + leer('src/musica.js') + '\n' + leer('src/juego.js') + '\n</script>\n'
open(os.path.join(base, 'colmado.html'), 'w', encoding='utf-8').write(html)
open(os.path.join(base, 'prueba-local.html'), 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + html)
print('ok', os.path.getsize(os.path.join(base, 'colmado.html')), 'bytes')
