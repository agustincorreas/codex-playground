# Madrid en 24 horas — lista de montaje (orden de edición). Lo ejecuta assemble.py.
# k: talk (voz del clip, palabra a palabra) | amb (toma de apoyo, sonido ambiente bajo) | live (sonido en vivo, tablao) | hook (solo imagen)
# pic: imagen alternativa sobre la voz (corte J): [(clip, in, dur|None)], "same" = su propia imagen.
def T(clip, first, last, label=None, after=0.0, pic=None): return {"k": "talk", "clip": clip, "first": first, "last": last, "label": label, "after": after, "pic": pic}
def B(clip, t_in, dur, label=None, k="amb", vol=None): return {"k": k, "clip": clip, "in": t_in, "dur": dur, "label": label, "vol": vol}
HK = 14 / 30
ENTRIES = [
    # ---- gancho: siete fogonazos con el título
    B("IMG_7652", 0.6, HK, k="hook"), B("IMG_7645", 12.3, HK, k="hook"), B("IMG_7539", 8.2, HK, k="hook"), B("IMG_7611", 9.3, HK, k="hook"),
    B("IMG_7657", 21.2, HK, k="hook"), B("IMG_7512", 4.6, HK, k="hook"), B("IMG_7642", 1.6, 16 / 30, k="hook"),
    # ---- llegada y Plaza de España (tarde del día 1)
    B("IMG_7367", 4.0, 1.5, "Llegada"), B("IMG_7369", 3.0, 1.2),
    B("IMG_7385", 3.9, 1.4, "Plaza de España"),
    T("IMG_7389", "Miren", "España"),
    B("IMG_7390", 1.4, 1.6), 
    T("IMG_7394", "Súper", "buena"),
    
    # ---- Gran Vía de noche
    B("IMG_7405", 2.4, 2.0, "Gran Vía"), B("IMG_7416", 3.0, 1.8),
    # ---- día 2: Palacio Real y Catedral
    B("IMG_7491", 1.0, 1.6), B("IMG_7512", 2.4, 1.9), B("IMG_7520", 0.5, 1.5, "Palacio Real"), B("IMG_7524", 1.0, 1.4, "Catedral de la Almudena"),
    
    T("IMG_7557", "la llaman", "Madrid", "Cúpula de la Almudena", after=4.5, pic=[("same", None, 7.0), ("IMG_7527", 3.0, None)]),
    T("IMG_7557", "Y el otro", "II", after=14.5),
    T("IMG_7557", "La arrancaron", "hacerla", after=24.0, pic=[("IMG_7560", 5.0, None)]),
    T("IMG_7558", "y hay", "Leticia"),
    
    
    T("IMG_7559", "Y este es", "zarzuela", after=10.0),
    # ---- caganers
    T("IMG_7564", "De las cosas", "así", "Caganers"),
    T("IMG_7564", "con los calzones", "suarete", after=7.0),
    
    
    T("IMG_7565", "Donald", "estatuita"),
    T("IMG_7566", "es una tradición", "siguiente"),
    T("IMG_7567", "Y se llaman", "caganer"),
    # ---- Mercado de San Miguel
    
    T("IMG_7571", "Esto sí es", "marisco", "Mercado de San Miguel", after=25.0),
    
    T("IMG_7574", "Son las", "españoles"),
    T("IMG_7579", "Cuando", "romanos"),
    # ---- Plaza Mayor de día
    T("IMG_7583", "Esta es", "Mayor", "Plaza Mayor"),
    T("IMG_7584", "Pesebre", "dulces"),
    
    # ---- Puerta del Sol
    
    T("IMG_7589", "se dice", "25", "Puerta del Sol", after=30.0),
    T("IMG_7593", "Miren", "gas"),
    T("IMG_7593", "En Navidad", "Pérez", after=5.0),
    # ---- perfumería y colonia clásica
    T("IMG_7594", "encontré", "Madrid", "Perfumería Padilla"),
    
    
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
    T("IMG_7660", "Acá tienen", "caramelizada", after=5.0),
    T("IMG_7659", "abanicos", "color"),
    T("IMG_7658", "Acá venís", "madrileño", after=4.0),
    
    # ---- cierre en Plaza Mayor
    T("IMG_7657", "Y cerramos", "feria", pic=[("same", None, 4.6), ("IMG_7657", 21.0, None)]),
    T("IMG_7657", "Mucha", "acá", after=45.0),
    # ---- despedida: embarcando, saludo a cámara (sin voz, con la música)
    B("IMG_7666", 0.5, 2.5),
]
