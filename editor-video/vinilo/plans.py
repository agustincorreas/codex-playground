# Cada tramo: (tipo, entrada, salida, tomas). tomas: [(inicio en el crudo, plano)]. Tiempos en segundos del crudo.
STONES=dict(a="#D3261F",b="#F2A71B",c="#4A2318"); SAB=dict(a="#6B3FA8",b="#2F9160",c="#1F1730"); PAP=dict(a="#1C86C9",b="#EE6A2C",c="#152638")
Z1=dict(a="#E0662A",b="#F0B51C",c="#5A2E1C"); Z2=dict(a="#2C8C6A",b="#EE7438",c="#20352F"); Z3=dict(a="#B5432A",b="#E9A92B",c="#4A2A1E")
A=dict(src="A",
 songs=[dict(n=1,title="Brown Sugar",art="The Rolling Stones",disc="Sticky Fingers",yr="1971",pal=STONES),
        dict(n=2,title="Sweet Leaf",art="Black Sabbath",disc="Master of Reality",yr="1971",pal=SAB),
        dict(n=3,title="Sucio y Desprolijo",art="Pappo’s Blues",disc="Volumen 3",yr="1972",pal=PAP)],
 kick="Tema {n} de 3", segs=[
 ("talk",1.97,12.05,[(1.97,"ZP"),(3.00,"W"),(7.55,"W1"),(9.45,"W")]),
 ("talk",24.28,28.20,[(24.28,"W")]),
 ("needle",36.10,37.55,[(36.10,"TL")],1),
 ("talk",38.65,40.25,[(38.65,"MD")]),
 ("song",42.30,62.38,[(42.30,"RP"),(43.74,"ZZ"),(45.83,"SL"),(48.28,"RP"),(50.17,"TL"),(52.32,"S2"),(54.47,"SL"),(56.82,"RP"),(58.89,"S2"),(60.21,"TL")],1,45.83),
 ("needle",147.40,148.25,[(147.40,"TL")],2),
 ("talk",149.65,153.85,[(149.65,"W")]),
 ("song",155.72,178.77,[(155.72,"CV"),(158.49,"RP"),(160.47,"SL"),(162.97,"TL"),(164.92,"RP"),(168.18,"S2"),(171.69,"SL"),(174.87,"TL"),(176.90,"RP")],2,160.47),
 ("talk",192.75,194.50,[(192.75,"W1")]),
 ("talk",224.95,229.35,[(224.95,"W")]),
 ("song",237.05,258.975,[(237.05,"TL"),(238.23,"SL"),(241.30,"RP"),(243.52,"S2"),(246.07,"TL"),(248.03,"SL"),(250.25,"RP"),(251.58,"S2"),(253.79,"SL"),(256.24,"RP")],3,238.23),
 ("over",274.69,279.10,[(274.69,"W")],3)])
B=dict(src="B",
 songs=[dict(n=1,title="Whole Lotta Love",art="Led Zeppelin",disc="Led Zeppelin II · Lado A",yr="1969",pal=Z1),
        dict(n=2,title="Heartbreaker",art="Led Zeppelin",disc="Led Zeppelin II · Lado B",yr="1969",pal=Z2),
        dict(n=3,title="Moby Dick",art="Led Zeppelin",disc="Led Zeppelin II · Lado B",yr="1969",pal=Z3)],
 kick="Riff {n} de 3", segs=[
 ("talk",4.50,8.45,[(4.50,"W")]),
 ("talk",12.60,22.10,[(12.60,"W"),(18.25,"W1")]),
 ("song",46.12,67.96,[(46.12,"TL"),(48.73,"RP"),(50.71,"S2"),(52.40,"SL"),(55.37,"TL"),(57.25,"RP"),(59.97,"S2"),(62.68,"SL"),(65.36,"RP")],1,52.40),
 ("needle",99.10,99.95,[(99.10,"RP")],2),
 ("song",102.10,124.93,[(102.10,"TL"),(104.26,"S2"),(105.55,"RP"),(108.24,"SL"),(110.80,"TL"),(113.81,"S2"),(115.68,"SL"),(117.60,"RT"),(121.90,"TL")],2,108.24),
 ("needle",149.60,150.40,[(149.60,"RP")],3),
 ("song",165.50,176.475,[(165.50,"TL"),(168.38,"SL"),(170.32,"RP"),(171.61,"S2"),(173.88,"SL")],3,168.38),
 ("over",189.97,211.55,[(189.97,"W"),(192.20,"W1"),(198.30,"W")],3)])
# rótulos: (dicho, desde, hasta, kicker, título, bajada)
STK={"A":[("0",3.00,7.40,"","3 temas de rock","de los 70",STONES),
  ("1",25.10,28.20,"El primero","Brown Sugar","The Rolling Stones · Sticky Fingers",STONES),
  ("y",38.80,40.25,"Año","1971","",STONES),
  ("2",150.58,153.85,"El segundo","Sweet Leaf","Black Sabbath · Master of Reality",SAB),
  ("y",192.95,194.50,"Año","1971","",SAB),
  ("3",225.88,229.35,"El tercero","Sucio y Desprolijo","Pappo’s Blues Volumen 3 · 1972",PAP)],
 "B":[("0",4.50,8.45,"El disco con los","mejores riffs","de la historia del rock",Z1),
  ("p",203.15,206.80,"El perfume de este disco","Burberry Hero Elixir","",Z3)]}
EMPH={"A":"riffs locura dejar favorito mio".split(),"B":"nueve cinco tres distinguibles historia primer lado locura anteultimo comentarios dos intenso especial comercial gustar".split()}
CAPS={"A":["A1","A2","A4","A6","A7"],"B":["B1","B2","B6","B7"]}
