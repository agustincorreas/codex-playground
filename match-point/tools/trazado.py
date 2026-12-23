"""Trazado manual sobre imagen satelital. Metros locales: e = este, n = norte.
Origen: -34.5297066, -59.1296496. rot = grados antihorario desde el este (eje largo = w)."""
# volúmenes: (e, n, w, d, rot, alto, techo, material_pared, material_techo)
CASAS = [
 dict(id='c01', nombre='Casa blanca de la esquina', estilo='moderna', v=[(-335,223,30,8,-37,3.3,'plano','blanco','losa'),(-325,229,11,10,-37,6.2,'plano','blanco','losa')], pileta=(-334,237,9,3.6,-37), deck=(-333.5,235.5,13,8,-37)),
 dict(id='c02', nombre='Casa del pinar', estilo='chalet', v=[(-359,190,13,11,-38,3.2,'plano','piedra','losa'),(-362,185,10,9,-38,5.4,'cuatro','piedra','pizarra')], pileta=(-371,197,9.5,4.6,-40)),
 dict(id='c03', nombre='Casa de techo negro', estilo='chalet', v=[(-226,248,14,10,12,3.4,'cuatro','blanco','pizarra'),(-237,244,9,16,12,3.6,'dos_n','blanco','pizarra'),(-224,239,7,7,12,2.9,'cuatro','blanco','pizarra')], pileta=(-229,268,4.6,10,10), deck=(-227.5,261,7.5,9,10)),
 dict(id='c04', nombre='Casa de las lucarnas', estilo='chalet', v=[(-152,265,19,9,22,3.4,'dos','ladrillo','pizarra'),(-159,258,8,9,22,3.2,'dos_n','ladrillo','pizarra'),(-145,262,7,9,22,3.0,'dos_n','ladrillo','pizarra')], pileta=(-164,284,11,5,23), deck=(-164.5,285.5,14,8,23), galpon=(-166,250,5,5,22)),
 dict(id='c05', nombre='Casa de las terrazas', estilo='moderna', v=[(-98,299,16,8,-38,3.4,'plano','crema','losa'),(-95,304,8,12,-38,6.0,'plano','blanco','losa')], pileta=(-119,314,8,3.4,58), deck=(-119,314.5,12,8,58)),
 dict(id='c06', nombre='Casa larga', estilo='campo', v=[(158,250,27,7.5,52,3.2,'dos','blanco','chapa_gris')], galeria=['s','n'], pileta=(184.5,214.5,9.5,4,-36), deck=(184.5,214.5,12,6.5,-36)),
 dict(id='c07', nombre='Casa del tanque', estilo='chalet', v=[(74,95,21,10,98,3.4,'dos','ladrillo','chapa_gris')], galeria=['s'], pileta=(129,105.5,7,6,8)),
 dict(id='c08', nombre='Casa de tejas del parque', estilo='colonial', v=[(94,40,24,10,100,3.4,'dos','blanco','teja'),(103,29,9,6,10,3.0,'dos','blanco','teja'),(88,53,10,5,-25,2.8,'dos','blanco','teja')], pileta=(135.5,52,10,3.6,10), deck=(135,52,13,6,10), pergola=(101.5,42,9,3.4,100)),
 dict(id='c09', nombre='Casa de pizarra', estilo='chalet', v=[(195,-14,16,8,-20,3.2,'dos','blanco','pizarra'),(194,-20,8,9,-20,5.0,'dos_n','blanco','pizarra')], pileta=(210,1,4,8.5,-24), deck=(210.5,2.5,6,12,-24)),
 dict(id='c10', nombre='Casa en L', estilo='campo', v=[(251,-28,20,7.5,-15,3.3,'dos','ladrillo','pizarra'),(255,-38,6.5,13,-15,3.1,'dos_n','ladrillo','pizarra')], galeria=['n'], pileta=(258.5,7,12,5,-14), deck=(258,6.5,16,9,-14)),
 # c11: planta ajustada con un video público; el modelo detallado está en js/casa_torre.js
 dict(id='c11', nombre='Casa de la torre', estilo='colonial', especial=1, v=[(318,-44.75,14,9.5,0,3.0,'dos','blanco','teja'),(306.9,-40.0,15,7.6,-45,3.0,'dos','blanco','teja'),(327.5,-41.6,11.5,7.6,45,5.4,'dos','blanco','teja'),(328.8,-50.1,6.6,4.8,-45,3.0,'dos','blanco','teja'),(307.4,-49.8,6.6,5,45,3.0,'dos','blanco','teja')], pileta=(317,-16,14,6,-3), deck=(318,-16,20,9.4,-3), patio=(319,-54,16,9,0), camino=(320,-30.8,1.5,17.5,0)),
 dict(id='c12', nombre='Casa del reparo', estilo='campo', v=[(240,-116,14,11,-22,3.4,'dos','ladrillo','teja'),(240,-124,10,6,-22,2.9,'dos','blanco','chapa_gris')], pileta=(270,-135,9.5,4.4,-20)),
 dict(id='c13', nombre='Casa de hormigón', estilo='moderna', v=[(-351,32,25,9.5,0,3.6,'plano','hormigon','losa'),(-331,40.5,20,7,0,3.4,'plano','hormigon','losa'),(-318,31,9,12,0,3.4,'plano','hormigon','losa')], pileta=(-358,41.8,12,5,-1), deck=(-354,42,28,8.5,-1), galpon=(-382,44,6,18,2), galpon2=(-380,64,6,6,-5)),
 dict(id='c14', nombre='Casa de techo verde', estilo='campo', v=[(-352,-35,21,9.5,126,3.3,'dos','madera','chapa_verde'),(-352,-22,7,6,126,2.8,'dos','madera','chapa_verde')], galeria=['n'], pileta=(-335,-17.5,11,4.6,-50), deck=(-335.5,-17,16,7,-50)),
 dict(id='c15', nombre='Casa de las dos tejas', estilo='colonial', v=[(-394,157,13,8,58,3.4,'cuatro','blanco','teja_vieja'),(-400.5,146,11,9,58,3.4,'cuatro','blanco','teja_vieja')], galeria=['s']),
 dict(id='c16', nombre='Casita del monte', estilo='campo', v=[(-309,109,15,7.5,-6,3.0,'dos','ladrillo','teja_vieja')], galeria=['s'], pileta=(-324,93.5,3.5,5,0)),
 dict(id='c17', nombre='Casa del sur', estilo='chalet', v=[(-167,-314,19,14,28,3.4,'cuatro','ladrillo','pizarra')], galeria=['n'], tanque=(-147,-323)),
 dict(id='c18', nombre='Casa verde del sur', estilo='campo', v=[(-72,-357,21,10.5,-6,3.2,'dos','madera','chapa_verde')], galeria=['n']),
 dict(id='c19', nombre='Casa de piedra', estilo='colonial', v=[(-24,-342,20,9,-12,3.5,'cuatro','piedra','teja_vieja'),(-20,-357,8,13,-18,3.2,'dos_n','piedra','teja_vieja')], pileta=(-6,-323,11,5.5,-42), deck=(-13,-333,18,9,-20)),
 dict(id='c20', nombre='Casa escondida', estilo='moderna', v=[(70,-275,13,7,-25,3.3,'plano','blanco','losa'),(74,-280,8,9,-25,3.0,'dos','blanco','chapa_gris')]),
]
CLUB = dict(
 clubhouse=(-210,-105,19,15,-35),
 quincho=(-138,-85,13,9,40), vestuario=(-252,-84,13,8.5,33),
 servicio=[(-258,-147,9,8,25),(-272,-156,14,8,28),(-290,-166,9,8,28)],
 pileta_L=[(-152,-59),(-141,-69.5),(-145,-74),(-152,-69.5),(-157,-72.5),(-160.5,-68)],
 pileta_rect=(-97.5,-57,14,8.5,-38), deck_rect=(-98.5,-57,19,13.5,-38),
 tenis=[(-188.5,-203.5,17.5,33.5,1),(-171.5,-195,18.3,35,1)], tenis_pasto=(-152,-201,16.5,30,1),
 paddle=[(-304,-117,20,10,30),(-326,-131,20,10,30)],
 fogon=(-148,-23,5.5),
)
PORTAL = dict(porton=(251.5,-226.5,-47), porteria=(243,-240,7,5,-47))  # posición estimada
CAMPO = [(-172,192),(-150,188),(-110,180),(-60,155),(-20,122),(20,60),(40,20),(55,-25),(85,-55),(150,-88),(148,-100),(138,-130),(112,-155),(60,-168),(20,-186),(-6,-205),(-14,-225),(-60,-233),(-95,-245),(-99,-225),(-80,-200),(-79,-165),(-84,-148),(-100,-140),(-78,-135),(-66,-120),(-56,-95),(-50,-65),(-52,-45),(-70,-20),(-85,-10),(-104,-8),(-115,8),(-130,18),(-160,18),(-178,10),(-195,28),(-215,42),(-222,60),(-222,95),(-205,108),(-180,122),(-162,142),(-160,165)]
# caminos de acceso y huellas (ancho m)
ENTRADAS = [
 (3.2,[(-378,-106),(-366,-116),(-355,-122),(-330,-113),(-300,-93),(-280,-73),(-262,-52),(-240,-38),(-228,-28)]),
 (2.6,[(-252,-46),(-238,-62),(-226,-84),(-215,-92)]),
 (3,[(-300,207),(-312,206),(-322,213),(-320,220)]),(2.6,[(-315,193),(-322,200),(-340,193)]),
 (2.6,[(-262,220),(-245,232),(-228,235)]),(3,[(-148,230),(-152,240),(-154,252)]),
 (2.6,[(-74,296),(-84,297)]),(2.6,[(120,268),(132,256),(146,248)]),
 (2.6,[(61,88),(68,90)]),(2.6,[(66,18),(76,22),(86,28)]),(2.6,[(207,-70),(203,-50),(200,-28)]),
 (3,[(230,-72),(233,-55),(238,-42),(248,-40),(252,-52),(240,-64),(230,-72)]),
 (3.2,[(320,-101),(326,-88),(324,-76),(316,-62)]),(2.6,[(-395,76),(-380,71),(-372,62),(-350,53)]),
 (2.6,[(-396,-58),(-378,-50),(-362,-32)]),(2.6,[(-68,-392),(-66,-378),(-68,-364)]),
 (2.6,[(-36,-392),(-26,-378),(-28,-360)]),(2.6,[(48,-338),(56,-310),(66,-288)]),
 (2.2,[(-80,258),(-66,228),(-46,196)]),(2.6,[(-136,229),(-100,215),(-60,196),(-20,167),(20,140),(52,112)]),
 (3.5,[(310,-103),(336,-108),(362,-95),(400,-72),(440,-45),(452,-30)]),(2.4,[(190,-107),(210,-110),(228,-113)]),
 (2.4,[(-181,-324),(-174,-326)]),(2.2,[(-361,146),(-380,150),(-388,152)]),
]

# parque abierto frente al Club House: la detección automática confundía sombras con copas (corregido a mano contra la imagen)
PARQUE = [(-250,-64),(-214,-62),(-196,-60),(-172,-70),(-170,-92),(-184,-99),(-193,-99),(-206,-92),(-218,-91),(-226,-88),(-232,-80),(-244,-78)]
ARBOLES_PARQUE = [(3,-203,-79,12.5),(8,-190,-69,3.6),(8,-184,-64.5,3.2),(8,-238,-70,3.4),(8,-244,-76,2.6)]
def limpiar_parque(pts):
  def den(e,n):
    k=False;P=PARQUE;j=len(P)-1
    for i in range(len(P)):
      if (P[i][1]>n)!=(P[j][1]>n) and e<(P[j][0]-P[i][0])*(n-P[i][1])/(P[j][1]-P[i][1])+P[i][0]: k=not k
      j=i
    return k
  # alrededor de la casa de la torre: especies y claros según el video público
  T0=[(318.5,-34.5),(315,-25.5),(306,-24.5),(317.5,-53),(300,-46)];T1=[(8,308.5,-29,12.5),(5,297,-30,13),(4,330.5,-62,7.5),(8,298.5,-57,5)]
  pts=[a for a in pts if a[:3] and not any(abs(a[1]-e)<.6 and abs(a[2]-n)<.6 for e,n in T0)]
  pts=[a for a in pts if not any(list(t)==a for t in T1)]+[list(t) for t in T1]
  return [a for a in pts if not den(a[1],a[2])]+[list(a) for a in ARBOLES_PARQUE]
