#!/usr/bin/env python3
"""Genera categorias/biblioteca/tienda/diccionario en español desde Parlem.
Uso: python3 tools/generar-categorias-biblioteca.py
Lee traduccion-bloque{1,2,3}.json + traduccion-categorias.json (tools/)
y los archivos de Parlem; escribe data/*.json de esta app.
"""
import json, os, re
APP = os.path.join(os.path.dirname(__file__), '..')
PARLEM = os.path.join(APP, '..', '..', 'your_files', 'cat-lingo', 'data')
def load(p): return json.load(open(p, encoding='utf-8'))
def dump(obj, name):
    with open(os.path.join(APP, 'data', name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write('\n')

trad = {}
for i in (1, 2, 3): trad.update(load(os.path.join(APP, 'tools', f'traduccion-bloque{i}.json')))
trad.update({  # nombres solo en botiga de Parlem
 'xef estrella': ['la chef estrella', 'f', 'las chefs estrella', 'star chef'],
 'directora general': ['la directora general', 'f', 'las directoras generales', 'general manager'],
 'advocat': ['el abogado', 'm', 'los abogados', 'lawyer'],
 'advocada': ['la abogada', 'f', 'las abogadas', 'lawyer'],
 'dissenyador de moda': ['el diseñador de moda', 'm', 'los diseñadores de moda', 'fashion designer'],
 'dissenyadora de moda': ['la diseñadora de moda', 'f', 'las diseñadoras de moda', 'fashion designer'],
})
cats = load(os.path.join(APP, 'tools', 'traduccion-categorias.json'))
cat_src = load(os.path.join(PARLEM, 'categories_emoji.json'))
bib_src = load(os.path.join(PARLEM, 'biblioteca_emoji.json'))
botiga_src = load(os.path.join(PARLEM, 'botiga_emoji.json'))

# nivel de desbloqueo: reparte cada categoría por la ruta 1-100
def nivel(cat_idx, i, total):
    base = 1 + (cat_idx * 100 // 36)
    return min(100, base + (i * 8 // max(total, 1)))

def entrada(emoji, nom_cat, cat_key, cat_idx, i, total):
    es, genero, plural, glosa = trad[nom_cat]
    clave, nombre_es, nombre_en = cats[cat_key]
    if not plural: plural = es
    return {
        'emoji': emoji, 'es': es, 'nombre': es,
        'glosa_puente': glosa, 'en': glosa, 'genero': genero,
        'plural': plural, 'categoria': clave,
        'categoria_nombre': nombre_es, 'categoria_glosa': nombre_en,
        'mundo': clave, 'nivel': nivel(cat_idx, i, total),
    }

categorias = {}
for idx, (cat_key, items) in enumerate(cat_src.items()):
    clave = cats[cat_key][0]
    categorias[clave] = [entrada(e['emoji'], e.get('nom', e.get('nom_cat')), cat_key, idx, i, len(items))
                         for i, e in enumerate(items)]

cat_order = list(cat_src.keys())
biblioteca = []
counters = {}
for e in bib_src:
    cat_key = e['categoria']; idx = cat_order.index(cat_key)
    i = counters.get(cat_key, 0); counters[cat_key] = i + 1
    total = sum(1 for x in bib_src if x['categoria'] == cat_key)
    biblioteca.append(entrada(e['emoji'], e['nom_cat'], cat_key, idx, i, total))

assert len(categorias) == 36, len(categorias)
assert sum(len(v) for v in categorias.values()) == 685
assert len(biblioteca) == 726, len(biblioteca)
assert all(x['glosa_puente'] and x['genero'] in 'mf' and x['plural'] for x in biblioteca)
dump(categorias, 'categorias_emoji.json')
dump(biblioteca, 'biblioteca_emoji.json')

# --- Tienda: 65 packs de Parlem adaptados ---
PACKS = {
 'pack_persones_base': ('pack_personas_base','Personas base','People basics','7 personas básicas sin tono de piel','7 basic people with no skin tone'),
 'pack_persones_skin1': ('pack_personas_piel_clara','Personas piel clara','Light skin people','Cosmético: mismas personas con tono de piel claro. No desbloquea palabra nueva.','Cosmetic: same people, light skin tone. Unlocks no new word.'),
 'pack_persones_skin2': ('pack_personas_piel_clara_media','Personas piel clara media','Medium-light skin people','Cosmético: mismas personas con tono de piel claro medio. No desbloquea palabra nueva.','Cosmetic: same people, medium-light skin tone. Unlocks no new word.'),
 'pack_persones_skin3': ('pack_personas_piel_media','Personas piel media','Medium skin people','Cosmético: mismas personas con tono de piel medio. No desbloquea palabra nueva.','Cosmetic: same people, medium skin tone. Unlocks no new word.'),
 'pack_persones_skin4': ('pack_personas_piel_oscura','Personas piel oscura','Dark skin people','Cosmético: mismas personas con tono de piel oscuro. No desbloquea palabra nueva.','Cosmetic: same people, dark skin tone. Unlocks no new word.'),
 'pack_persones_skin5': ('pack_personas_piel_muy_oscura','Personas piel muy oscura','Very dark skin people','Cosmético: mismas personas con tono de piel muy oscuro. No desbloquea palabra nueva.','Cosmetic: same people, very dark skin tone. Unlocks no new word.'),
 'pack_sanitat': ('pack_sanidad','Sanidad y rescate','Health and rescue','Médicos, bomberos y jueces','Doctors, firefighters and judges'),
 'pack_educacio': ('pack_educacion','Educación y ciencia','Education and science','Profesores, científicos e informáticos','Teachers, scientists and computer scientists'),
 'pack_oficis': ('pack_oficios','Oficios de lujo','Top jobs','Chefs estrella, directores, abogados y diseñadores','Star chefs, CEOs, lawyers and designers'),
 'pack_creatius': ('pack_creativos','Creativos y arte','Creatives and art','Artistas, cantantes y empresarios','Artists, singers and businesspeople'),
 'pack_viatge': ('pack_viaje','Viaje y espacio','Travel and space','Pilotos y astronautas','Pilots and astronauts'),
 'pack_mascotes': ('pack_mascotas','Mascotas','Pets','Perro, gato, hámster y más','Dog, cat, hamster and more'),
 'pack_granja': ('pack_granja','Granja','Farm','Animales de granja','Farm animals'),
 'pack_aus': ('pack_aves','Aves','Birds','Pájaros, pingüinos y rapaces','Birds, penguins and birds of prey'),
 'pack_salvatges': ('pack_salvajes','Animales salvajes','Wild animals','Lobo, caballo, insectos y más','Wolf, horse, insects and more'),
 'pack_mari': ('pack_marino','Vida marina','Sea life','Animales marinos','Sea animals'),
 'pack_reptils': ('pack_reptiles','Reptiles','Reptiles','Tortuga, serpiente, cocodrilo','Turtle, snake, crocodile'),
 'pack_fruites': ('pack_frutas','Frutas y verduras','Fruit and vegetables','Frutas y verduras frescas','Fresh fruit and vegetables'),
 'pack_pa': ('pack_pan','Pan y lácteos','Bread and dairy','Pan, queso, huevos y verduras','Bread, cheese, eggs and vegetables'),
 'pack_menjar_rapid': ('pack_comida_rapida','Comida rápida','Fast food','Hamburguesa, pizza, tacos','Burger, pizza, tacos'),
 'pack_menjar_asiatic': ('pack_comida_asiatica','Comida asiática','Asian food','Sushi, ramen, curry','Sushi, ramen, curry'),
 'pack_esports': ('pack_deportes','Deportes','Sports','Fútbol, baloncesto, tenis','Football, basketball, tennis'),
 'pack_extrems': ('pack_extremos','Deportes extremos','Extreme sports','Esquí, boxeo, escalada','Skiing, boxing, climbing'),
 'pack_transport_terra': ('pack_transporte_tierra','Transporte terrestre','Land transport','Coche, autobús, moto','Car, bus, motorbike'),
 'pack_transport_vol': ('pack_transporte_aire','Transporte aéreo','Air transport','Avión, helicóptero, cohete','Plane, helicopter, rocket'),
 'pack_transport_mar': ('pack_transporte_mar','Transporte marítimo','Sea transport','Barco, ferri, yate','Ship, ferry, yacht'),
 'pack_casa': ('pack_edificios','Edificios','Buildings','Casa, escuela, hospital','House, school, hospital'),
 'pack_llocs_publics': ('pack_lugares_publicos','Lugares públicos','Public places','Fábrica, castillo, mezquita','Factory, castle, mosque'),
 'pack_paisatges': ('pack_paisajes','Paisajes','Landscapes','Playa, desierto, ciudad','Beach, desert, city'),
 'pack_arbre_plantes': ('pack_arboles_plantas','Árboles y plantas','Trees and plants','Árboles, cactus, hierba','Trees, cactus, grass'),
 'pack_flors_natura': ('pack_flores_naturaleza','Flores y naturaleza','Flowers and nature','Flores y plantas','Flowers and plants'),
 'pack_muntanya': ('pack_montana','Montaña y espacio','Mountain and space','Montaña, volcán, espacio','Mountain, volcano, space'),
 'pack_clima': ('pack_clima','Clima','Weather','Sol, lluvia, nieve','Sun, rain, snow'),
 'pack_fenomens': ('pack_fenomenos','Fenómenos naturales','Natural phenomena','Arcoíris, tornado','Rainbow, tornado'),
 'pack_accions': ('pack_acciones','Acciones','Actions','Correr, caminar, bailar','Run, walk, dance'),
 'pack_esports_accio': ('pack_acciones_deportivas','Acciones deportivas','Sporting actions','Nadar, surf, escalada','Swim, surf, climb'),
 'pack_emocions': ('pack_emociones','Emociones','Emotions','Sonreír, reír, llorar','Smile, laugh, cry'),
 'pack_cares': ('pack_caras','Caras','Faces','Beso, lengua, guiño','Kiss, tongue, wink'),
 'pack_tecno': ('pack_tecnologia','Tecnología','Technology','Móvil, ordenador, cámara','Phone, computer, camera'),
 'pack_eines': ('pack_herramientas','Herramientas y objetos','Tools and objects','Herramientas y objetos','Tools and objects'),
 'pack_festa': ('pack_fiesta','Fiesta','Party','Fiesta, regalo, trofeo','Party, gift, trophy'),
 'pack_musica': ('pack_musica','Música','Music','Instrumentos musicales','Musical instruments'),
 'pack_roba': ('pack_ropa','Ropa','Clothing','Camiseta, pantalones, abrigo','T-shirt, trousers, coat'),
 'pack_simbol_so_temps_numero': ('pack_simbolos','Símbolos, sonido, tiempo y números','Symbols, sound, time and numbers','Para que el mini-juego nunca deje claves vacías','So the mini-game never leaves empty slots'),
 'pack_afegit_familia': ('pack_familia','Familia','Family','Emojis de familia de la biblioteca','Family emojis from the library'),
 'pack_afegit_granja_extra': ('pack_granja_extra','Granja extra','Farm extra','Cabra y oveja de la biblioteca','Goat and sheep from the library'),
 'pack_afegit_oficis_reals': ('pack_oficios_reales','Oficios reales','Real jobs','Mecánico, cocinero, agricultor y obrero','Mechanic, cook, farmer and worker'),
 'pack_afegit_objecte_casa': ('pack_objetos_casa','Objetos de casa y escuela','Home and school objects','Objetos de la biblioteca para coleccionar','Library objects to collect'),
 'pack_afegit_llocs_extra': ('pack_lugares_extra','Lugares extra','Extra places','Coliseo, moái, templo, muralla, noria, mapa','Colosseum, moai, temple, wall, Ferris wheel, map'),
 'pack_afegit_emocions_extra': ('pack_emociones_extra','Emociones extra','Extra emotions','Triste, enfadado, llorar, miedo, sorpresa','Sad, angry, crying, fear, surprise'),
 'pack_afegit_direccio': ('pack_direccion','Dirección','Direction','Direcciones que el mini-juego necesita','Directions the mini-game needs'),
 'pack_afegit_temps_numero': ('pack_tiempo_numeros','Tiempo y números','Time and numbers','Horas y números de la biblioteca','Times and numbers from the library'),
 'pack_afegit_forma_color': ('pack_forma_color','Forma y color','Shape and color','Formas y colores de la biblioteca','Shapes and colors from the library'),
 'pack_afegit_so_extra': ('pack_sonido_extra','Sonido extra','Extra sound','Campana silenciosa y sin sonido','Silent bell and mute'),
 'pack_afegit_banderes': ('pack_banderas','Banderas','Flags','Banderas de la biblioteca','Flags from the library'),
 'pack_afegit_transport_extra': ('pack_transporte_extra','Transporte extra','Extra transport','Locomotora de la biblioteca','Locomotive from the library'),
 'pack_afegit_mare_pare': ('pack_madre_padre','Madre y padre','Mother and father','Madre e hija y padre e hijo','Mother and daughter, father and son'),
 'pack_empresa': ('pack_empresa','Empresa y equipo','Business and team','12 emojis de empresa y equipo para la biblioteca','12 business and team emojis for the library'),
 'pack_diners': ('pack_dinero','Dinero y presupuesto','Money and budget','10 emojis de dinero y presupuesto para la biblioteca','10 money and budget emojis for the library'),
 'pack_tecnologia_ia': ('pack_tecnologia_ia','Tecnología y agentes IA','Technology and AI agents','10 emojis de tecnología y agentes IA para la biblioteca','10 technology and AI agent emojis for the library'),
 'pack_ciencia': ('pack_ciencia','Ciencia y planeta','Science and planet','10 emojis de ciencia y planeta para la biblioteca','10 science and planet emojis for the library'),
 'pack_societat': ('pack_sociedad','Sociedad y ciudad','Society and city','10 emojis de sociedad y ciudad para la biblioteca','10 society and city emojis for the library'),
 'pack_benestar': ('pack_bienestar','Bienestar','Well-being','8 emojis de bienestar para la biblioteca','8 well-being emojis for the library'),
 'pack_viatge_negocis': ('pack_viaje_negocios','Viaje de negocios','Business travel','8 emojis de viaje de negocios para la biblioteca','8 business travel emojis for the library'),
 'pack_cultura': ('pack_cultura','Cultura','Culture','14 emojis de cultura para la biblioteca','14 culture emojis for the library'),
}
tienda = []
for p in botiga_src:
    pid, nombre, glosa, desc, desc_en = PACKS[p['id']]
    emojis = []
    for e in p['emojis']:
        es, genero, plural, g = trad[e['nom_cat']]
        emojis.append({'emoji': e['emoji'], 'es': es, 'nombre': es, 'glosa_puente': g,
                       'genero': genero, 'plural': plural,
                       'categoria': cats[e['categoria']][0]})
    tienda.append({'id': pid, 'nombre': nombre, 'glosa_puente': glosa,
                   'descripcion': desc, 'descripcion_en': desc_en,
                   'precio': p['preu'], 'emoji': p['icona_pack'], 'pack': pid,
                   'emojis': emojis})
assert len(tienda) == 65, len(tienda)
dump(tienda, 'tienda_emoji.json')

# --- Diccionario: existente + lemas de las 726 ---
dic_path = os.path.join(APP, 'data', 'diccionario_emoji.json')
dic = load(dic_path); palabras = dic['palabras']
antes = len(palabras)
def lema(nombre):
    x = re.sub(r'^(el|la|los|las)\s+', '', nombre.lower())
    return x
for e in biblioteca:
    for forma in (lema(e['es']), lema(e['plural'])):
        if forma and forma not in palabras:
            palabras[forma] = e['emoji']
dic['nota'] = 'emoji por palabra/forma; marcas gramaticales incluidas; alineado con las 726 palabras de la biblioteca'
dump(dic, 'diccionario_emoji.json')
print(f"categorias 36/{sum(len(v) for v in categorias.values())} biblioteca {len(biblioteca)} tienda {len(tienda)} packs diccionario {antes}->{len(palabras)}")
