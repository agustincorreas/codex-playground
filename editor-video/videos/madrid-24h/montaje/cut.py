# Madrid en 24 horas — lista de montaje (orden de edición). Lo ejecuta assemble.py.
# k: talk (voz del clip, palabra a palabra) | amb (toma de apoyo, sonido ambiente bajo) | live (sonido en vivo, tablao) | hook (solo imagen)
# pic: imagen alternativa sobre la voz (corte J): [(clip, in, dur|None)], "same" = su propia imagen.
def T(clip, first, last, label=None, after=0.0, pic=None, fix=None, **kw): return {"k": "talk", "clip": clip, "first": first, "last": last, "label": label, "after": after, "pic": pic, "fix": fix or {}, **kw}
# kw: gap_max (no acortar pausas internas más cortas que esto), out (fin forzado en el clip, s)
def B(clip, t_in, dur, label=None, k="amb", vol=None): return {"k": k, "clip": clip, "in": t_in, "dur": dur, "label": label, "vol": vol}
HK = 14 / 30
import os
HOOK = os.environ.get("HOOK", "quorum")      # quorum | raton | palacio | paella: versiones que solo cambian el gancho
if HOOK == "corto": HOOK = "palacio"   # la corta usa el gancho del palacio (lista propia al final)
ENTRIES = [
    # ---- gancho: el precio del Quorum en Padilla, después siete fogonazos con el título
    *({"quorum": [T("IMG_7594", "el", "regalado", after=52.75, fix={"cuero": "Quorum"})],
       "raton": [T("IMG_7593", "miren", "Pérez", after=7.0, spans=[(7.5, 10.7), (12.3, 14.75)], pic=[("same", None, 3.2), ("IMG_7593", 10.7, None)]),
                 T("IMG_7593", "Increíble", "ratoncito", after=20.0, pic=[("IMG_7593", 24.0, None)])],
       "palacio": [T("IMG_7559", "este", "Buckingham", after=10.5)],
       "paella": [T("IMG_7571", "paella", "con marisco", after=21.8)]}[HOOK]),
    *([] if HOOK == "paella" else [B("IMG_7652", 0.6, HK, k="hook")]), B("IMG_7645", 12.3, HK, k="hook"), B("IMG_7539", 8.2, HK, k="hook"), B("IMG_7611", 9.3, HK, k="hook"),
    B("IMG_7657", 21.2, HK, k="hook"), B("IMG_7520", 1.2, HK, k="hook"), B("IMG_7642", 1.6, 16 / 30, k="hook"),
    # ---- llegada y Plaza de España (tarde del día 1)
    B("IMG_7367", 4.0, 1.5, "Llegada"), B("IMG_7369", 3.0, 0.8 if HOOK == "paella" else 1.2),
    
    # ---- Gran Vía de noche
    B("IMG_7405", 2.4, 1.4 if HOOK == "paella" else 2.0, "Gran Vía"),
    # ---- día 2: Palacio Real y Catedral
    B("IMG_7491", 1.0, 1.6), B("IMG_7520", 0.5, 1.5, "Palacio Real"), B("IMG_7524", 1.0, 1.4, "Catedral de la Almudena"),
    
    T("IMG_7557", "la llaman", "Madrid", "Cúpula de la Almudena", after=4.5, pic=[("same", None, 7.0), ("IMG_7527", 3.0, None)]),
    T("IMG_7557", "Y el otro", "II", after=14.5),
    T("IMG_7557", "La arrancaron", "hacerla", after=24.0, pic=[("IMG_7560", 5.0, None)]),
    T("IMG_7558", "y hay", "Leticia"),
    
    
    T("IMG_7559", "Y este es", "zarzuela", after=10.0) if HOOK != "palacio" else T("IMG_7559", "tiene", "zarzuela", after=16.0),
    
    
    # ---- Mercado de San Miguel
    
    *([] if HOOK == "paella" else [T("IMG_7571", "Esto sí es", "marisco", "Mercado de San Miguel", after=25.0)]),
    
    T("IMG_7574", "Son las", "españoles", "Mercado de San Miguel" if HOOK == "paella" else None),
    T("IMG_7579", "Cuando", "romanos"),
    # ---- Plaza Mayor de día
    T("IMG_7583", "Esta es", "Mayor", "Plaza Mayor"),
    T("IMG_7584", "Pesebre", "dulces"),
    
    # ---- Puerta del Sol
    
    T("IMG_7589", "se dice", "25", "Puerta del Sol", after=30.0),
    # (en la versión del Ratón Pérez esta parte va entera en el gancho)
    *([] if HOOK == "raton" else [T("IMG_7593", "Miren", "gas"),
        T("IMG_7593", "En Navidad", "Pérez", after=5.0, spans=[(6.5, 10.7), (12.3, 14.75)], pic=[("same", None, 4.2), ("IMG_7593", 10.7, None)])]),
    # ---- perfumería y colonia clásica
    T("IMG_7594", "Miren", "Madrid", "Perfumería Padilla", gap_max=9.0),
    T("IMG_7594", "algunas", "Revlon", after=10.0),
    T("IMG_7594", "El", "4711", after=20.0),
    T("IMG_7594", "el", "euros", after=38.7, fix={"super": "Sculpture", "cool": ""}),
    T("IMG_7594", "este", "9", after=42.9, fix={"la": "Lafayette", "fayette": ""}),
    *([] if HOOK == "quorum" else [T("IMG_7594", "el", "regalado", after=52.75, fix={"cuero": "Quorum"})]),
    T("IMG_7604", "Más", "Madrid"),
    T("IMG_7604", "Cool", "44", after=6.0, fix={"jodo": "Eau", "rollas": "Rochas"}),
    T("IMG_7604", "CK", "29", after=22.0, fix={"shop": "Shock"}),
    T("IMG_7604", "acá", "18", after=36.0, out=38.86),
    
    
    T("IMG_7605", "Me compré", "Gómez"),
    T("IMG_7606", "Huele", "verdes"),
    # ---- Reina Sofía
    T("IMG_7610", "Vine", "Picasso", "Museo Reina Sofía"),
    B("IMG_7611", 8.6, 2.6),
    # ---- Barrio de las Letras
    
    
    T("IMG_7626", "Las guitarras", "España", "Guitarras Manuel Rodríguez", pic=[("same", None, 2.4), ("IMG_7626", 7.0, None)]),
    B("IMG_7627", 0.6, 2.0),
    # ---- tablao (sonido en vivo)
    B("IMG_7637", 4.0, 2.2, "Tablao Torres Bermejas", k="live"), B("IMG_7642", 1.0, 3.4, k="live"), B("IMG_7640", 9.0, 3.0, k="live"),
    B("IMG_7645", 11.0, 3.0, k="live"), B("IMG_7646", 16.0, 2.6, k="live"), B("IMG_7644", 38.0, 2.6, k="live"),
    # ---- noche
    B("IMG_7652", 5.5, 1.0),
    T("IMG_7660", "Y", "manzana caramelizada", after=5.3, out=9.12),
    T("IMG_7659", "abanicos", "color"),
    T("IMG_7658", "Acá venís", "madrileño", after=4.0),
    
    # ---- cierre en Plaza Mayor
    T("IMG_7657", "Y cerramos", "feria", pic=[("same", None, 4.6), ("IMG_7657", 21.0, None)]),
    T("IMG_7657", "Mucha", "acá", after=45.0),
    # ---- despedida: embarcando, saludo a cámara (sin voz, con la música)
    B("IMG_7666", 0.5, 2.5),
]

# ---- versión corta (60-90 s) para Instagram: gancho del Palacio, lo mejor de cada parte
if os.environ.get("HOOK") == "corto":
    ENTRIES = [
        T("IMG_7559", "este", "Buckingham", after=10.5),
        B("IMG_7652", 0.6, HK, k="hook"), B("IMG_7645", 12.3, HK, k="hook"), B("IMG_7539", 8.2, HK, k="hook"), B("IMG_7611", 9.3, HK, k="hook"),
        B("IMG_7657", 21.2, HK, k="hook"), B("IMG_7520", 1.2, HK, k="hook"), B("IMG_7642", 1.6, 16 / 30, k="hook"),
        T("IMG_7559", "tiene", "zarzuela", after=16.0),
        B("IMG_7524", 1.0, 1.4, "Catedral de la Almudena"),
        T("IMG_7558", "acá", "Leticia"),
        T("IMG_7571", "Esto sí es", "marisco", "Mercado de San Miguel", after=25.0),
        T("IMG_7593", "Miren", "gas"),
        T("IMG_7593", "En Navidad", "Pérez", after=5.0, spans=[(6.5, 10.7), (12.3, 14.75)], pic=[("same", None, 4.2), ("IMG_7593", 10.7, None)]),
        T("IMG_7594", "Miren", "Madrid", "Perfumería Padilla", gap_max=9.0),
        T("IMG_7594", "el", "euros", after=38.7, fix={"super": "Sculpture", "cool": ""}),
        T("IMG_7594", "este", "9", after=42.9, fix={"la": "Lafayette", "fayette": ""}),
        T("IMG_7594", "el", "regalado", after=52.75, fix={"cuero": "Quorum"}),
        T("IMG_7604", "Cool", "44", after=6.0, fix={"jodo": "Eau", "rollas": "Rochas"}),
        T("IMG_7604", "CK", "29", after=22.0, fix={"shop": "Shock"}),
        T("IMG_7604", "acá", "18", after=36.0, out=38.86),
        T("IMG_7610", "Vine", "Picasso", "Museo Reina Sofía"),
        B("IMG_7611", 8.6, 2.6),
        B("IMG_7637", 4.0, 2.2, "Tablao Torres Bermejas", k="live"), B("IMG_7642", 1.0, 3.4, k="live"), B("IMG_7645", 11.0, 3.0, k="live"),
        T("IMG_7657", "Y cerramos", "feria", "Plaza Mayor", pic=[("same", None, 4.6), ("IMG_7657", 21.0, None)]),
        B("IMG_7666", 0.5, 2.5),
    ]
