# Cada tramo: (tipo, entrada, salida, tomas). tomas: [(inicio en el crudo, plano)]. Tiempos en segundos del crudo.
STONES=dict(a="#D3261F",b="#F2A71B",c="#4A2318"); SAB=dict(a="#6B3FA8",b="#2F9160",c="#1F1730"); PAP=dict(a="#1C86C9",b="#EE6A2C",c="#152638")
Z1=dict(a="#E0662A",b="#F0B51C",c="#5A2E1C"); Z2=dict(a="#2C8C6A",b="#EE7438",c="#20352F"); Z3=dict(a="#B5432A",b="#E9A92B",c="#4A2A1E")
A=dict(src="A",
 songs=[dict(n=1,title="Brown Sugar",art="The Rolling Stones",disc="Sticky Fingers",yr="1971",pal=STONES),
        dict(n=2,title="Sweet Leaf",art="Black Sabbath",disc="Master of Reality",yr="1971",pal=SAB),
        dict(n=3,title="Sucio y Desprolijo",art="Pappo’s Blues",disc="Volumen 3",yr="1972",pal=PAP)],
 kick="Tema {n} de 3", segs=[
 ("talk",3.20,12.05,[(3.20,"W"),(7.55,"W1"),(9.45,"W")]),
 ("talk",24.28,28.20,[(24.28,"W")]),
 ("needle",36.10,37.55,[(36.10,"TT")],1),
 ("talk",38.65,40.25,[(38.65,"MD")]),
 ("song",42.30,62.38,[(42.30,"W"),(45.83,"SL"),(50.17,"TT"),(54.47,"S2"),(57.33,"WM"),(60.21,"SL")],1,45.83),
 ("needle",147.40,148.25,[(147.40,"TT")],2),
 ("talk",149.65,153.85,[(149.65,"W")]),
 ("song",155.72,178.77,[(155.72,"TT"),(160.47,"SL"),(164.92,"W"),(168.18,"S2"),(172.14,"TT"),(174.87,"SL")],2,160.47),
 ("talk",192.75,194.50,[(192.75,"W1")]),
 ("talk",224.95,229.35,[(224.95,"W")]),
 ("song",237.05,258.975,[(237.05,"TT"),(238.23,"SL"),(242.18,"W"),(246.07,"S2"),(250.25,"TT"),(253.79,"WM"),(256.24,"SL")],3,238.23),
 ("over",274.69,279.10,[(274.69,"W")],3)])
B=dict(src="B",
 songs=[dict(n=1,title="Riff Nº 1",art="Led Zeppelin",disc="Led Zeppelin II · Lado A",yr="1969",pal=Z1,q=1),
        dict(n=2,title="Riff Nº 2",art="Led Zeppelin",disc="Led Zeppelin II · Lado B",yr="1969",pal=Z2,q=1),
        dict(n=3,title="Riff Nº 3",art="Led Zeppelin",disc="Led Zeppelin II · Lado B",yr="1969",pal=Z3,q=1)],
 kick="¿Lo reconocés?", segs=[
 ("talk",4.50,8.45,[(4.50,"W")]),
 ("talk",12.60,22.10,[(12.60,"W"),(18.25,"W1")]),
 ("talk",25.70,27.50,[(25.70,"W")]),
 ("song",46.12,67.96,[(46.12,"TT"),(49.59,"WM"),(52.40,"SL"),(56.64,"TT"),(60.38,"WM"),(64.34,"S2")],1,52.40),
 ("talk",91.25,95.75,[(91.25,"W")]),
 ("needle",99.10,99.95,[(99.10,"TT")],2),
 ("song",102.10,124.93,[(102.10,"WM"),(105.21,"TT"),(108.24,"SL"),(112.78,"W"),(116.39,"S2"),(120.68,"SL")],2,108.24),
 ("talk",139.90,145.95,[(139.90,"W")]),
 ("needle",149.60,150.40,[(149.60,"TT")],3),
 ("song",165.50,176.475,[(165.50,"TT"),(168.38,"SL"),(172.80,"WM")],3,168.38),
 ("over",186.98,211.55,[(186.98,"W"),(192.20,"W1"),(198.30,"W")],3)])
# rótulos: (dicho, desde, hasta, kicker, título, bajada)
STK={"A":[("0",3.20,7.40,"","3 temas de rock","de los 70",STONES),
  ("1",25.10,28.20,"El primero","Brown Sugar","The Rolling Stones · Sticky Fingers",STONES),
  ("y",38.80,40.25,"Año","1971","",STONES),
  ("2",150.58,153.85,"El segundo","Sweet Leaf","Black Sabbath · Master of Reality",SAB),
  ("y",192.95,194.50,"Año","1971","",SAB),
  ("3",225.88,229.35,"El tercero","Sucio y Desprolijo","Pappo’s Blues Volumen 3 · 1972",PAP)],
 "B":[("0",4.50,8.45,"El disco con los","mejores riffs","de la historia del rock",Z1),
  ("1",91.74,93.0,"Riff Nº 1","Whole Lotta Love","Led Zeppelin II",Z1),
  ("2",140.56,141.42,"Riff Nº 2","Heartbreaker","Led Zeppelin II",Z2),
  ("3",189.30,190.12,"Riff Nº 3","Moby Dick","Led Zeppelin II",Z3),
  ("p",203.15,206.80,"El perfume de este disco","Burberry Hero Elixir","",Z3)]}
EMPH={"A":"riffs locura dejar favorito mio".split(),"B":"nueve cinco tres distinguibles historia primer lado locura anteultimo comentarios dos intenso especial comercial gustar".split()}
CAPS={"A":["A1","A2","A4","A6","A7"],"B":["B1","B2","B3","B4","B5","B6","B7"]}
