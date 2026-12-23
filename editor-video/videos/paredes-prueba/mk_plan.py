"""Arma plan.json desde texto: 'segundo|frase' (o 'segundo|-' para pausa)"""
import json
def caps(txt):
    L=[l.strip().split('|') for l in txt.strip().splitlines() if l.strip()];C=[];prev_gap=True
    for i,(t,s) in enumerate(L):
        t=float(t)
        if s=='-': prev_gap=True;continue
        t0=max(0,t-(.12 if prev_gap else .05));nx=L[i+1] if i+1<len(L) else None
        t1=9999 if nx is None else float(nx[0])+(.04 if nx[1]=='-' else -.05)
        C.append([round(t0,2),round(t1,2),s]);prev_gap=False
    return C
B=lambda t,l,c,s,bg,fg,key=None:dict(t=t,lines=l,cover=c,size=s,bg=bg,fg=fg,key=key or fg)
f='fonts/Poppins-Bold.ttf'
N,Yw='#0A2463','#FFD21F'
pa=dict(speed=1.04,font=f,size=58,bg=N,fg='#FFFFFF',key=Yw,cx=490,grade='eq=contrast=1.03:saturation=1.05',
 ignore='gola|fears|wild|wld|ldp|ml|3.?4|oz|mango.?m|^mang$|^manga$|^mango$|ngo|eaudep|monhal|extrait|ristretto|intense ?c|pears|arine|tale|fler|flar|fia',
 zones=[[0,49.0,1255],[49.0,53.33,1547],[53.33,999,1255]],
 blocks=[B([0,3.55],['¿Qué pasó con el perfume','de Leandro Paredes?'],[90,285,990,480],64,Yw,N),
 B([3.55,6.95],['Lo fui a buscar','en Argentina'],[235,790,845,1100],76,Yw,N),
 B([23.8,26.32],['Édition Privée','distribuidor oficial'],[120,1035,615,1295],48,Yw,N),
 B([42.0,46.33],['Agotado','y discontinuado'],[32,1045,1060,1345],96,Yw,N),
 B([54.12,55.12],['Cedrat','Lova'],[110,1040,595,1300],84,Yw,N),
 B([57.72,59.55],['Wild','Pears'],[175,1040,585,1300],84,Yw,N),
 B([63.15,65.1],['Mango','Manga'],[120,1040,614,1300],84,Yw,N),
 B([70.7,73.1],['Fougères','Marine'],[48,1040,625,1300],84,Yw,N),
 B([77.4,78.97],['Modo bestia','los más potentes'],[34,1035,1048,1290],84,Yw,N),
 B([79.3,83.6],['Arabians Tonka','el más vendido'],[44,1040,560,1275],54,Yw,N),
 B([85.88,88.0],['Ristretto','Intense Café'],[46,1040,602,1300],72,Yw,N),
 B([88.95,91.72],['Starry','Nights'],[80,1040,500,1270],84,Yw,N)],
 caps=caps('''0|“Yo compré acá
0.5|ese perfume
1.6|si está rebajado
2.3|con *agua*...
2.6|yo lo consigo
3.0|en *París* nomás”
3.6|Tanto que se habla
4.3|de si a *Paredes*
5.0|le vendieron un perfume
5.8|*trucho*
6.2|de Montale
6.9|me vine a la única
7.5|perfumería que lo tiene
8.4|en la *Argentina*
9.1|para ver si está
10.4|y si son *originales*
11.9|-
14.0|Miren
14.4|acá está
15.0|-
15.27|*Montale*
15.92|-
16.1|Miren todos
17.1|los que tienen
17.6|de la marca
18.5|Por más que la marca
19.5|se llama Montale *París*
21.1|no quiere decir
22.0|que solo se consigan
23.0|en *París*
23.5|-
26.35|Se lo podemos preguntar
27.2|a alguien
27.5|que trabaje acá
28.3|Escuchame:
28.8|¿son *originales* estos?
29.9|Claro que sí
30.5|Nosotros somos los
31.7|únicos distribuidores
32.6|en la Argentina
33.2|*oficiales*
34.1|Tratamos directamente
35.0|con la marca
35.8|Así que sí
36.2|obvio que sí que son
36.8|*originales*
38.2|Ahora, me puse
39.1|a buscar
39.8|el de *Paredes*
40.8|Ese *no está*
41.95|-
46.45|Pero sí que lo tenían
47.4|acá
47.7|Y él lo podría haber
48.3|comprado *acá*
49.1|Pero acabo de ver *cuatro*
49.9|que son *nuevos*
50.5|lanzamientos
51.1|y les acaban de llegar
52.6|y los voy a probar
53.4|El primero es este
54.2|-
55.2|que huele súper *cítrico*
56.1|amaderado
56.8|Rico
57.4|Este se llama
57.8|-
59.7|que obviamente huele
60.5|a *pera* dulce, intensa
61.9|No es
62.1|de lo que más
62.5|me gusta a mí
63.2|-
65.2|súper *frutal*, tropical
66.9|Pero si te gustan
68.0|el mango y las frutas
69.1|este va
69.9|Y este *me encantó*
70.8|-
73.2|estilo de perfume
73.9|*fresco* y bien
74.7|*masculino*
75.4|Después te voy
75.8|a mostrar cuáles
76.4|son para mí
77.4|-
79.05|*empezando* por
79.4|-
83.7|Si te gustan
84.2|los perfumes
84.7|de *rosas* y *café*
86.0|-
88.4|Después
88.9|-
91.8|súper *intenso*
92.6|y amaderado
93.6|oscuro
94.3|*especiado*
95.6|-'''))
R,O='#7A0F22','#FFB454'
se=dict(speed=1.04,font=f,size=58,bg='#141414',fg='#FFFFFF',key=O,cx=490,grade='eq=contrast=1.03:saturation=1.05',
 ignore='of ?you|proud|absolu|^of|^you|assol|absoate|188',zones=[[0,999,1433]],
 blocks=[B([0,4.75],['¿Un perfume seductor','por solo 40 lucas?'],[28,272,1020,452],64,R,'#FFFFFF'),
 B([4.88,7.02],['40 lucas','en Argentina'],[350,1385,950,1660],80,R,'#FFFFFF'),
 B([7.84,9.92],['Proud of You','Absolute'],[165,1240,1000,1575],100,R,'#FFFFFF'),
 B([81.0,82.62],['3 a 4','horitas'],[395,1235,1050,1590],110,R,'#FFFFFF')],
 caps=caps('''0.1|Este es uno de los
0.9|perfumes más
1.7|más *atractivos*
2.5|y *seductores*
3.5|que existen
4.0|para hombre
4.6|y vale
4.9|-
7.1|Y estoy hablando de
7.92|-
10.0|Trata de ser un *dupe*
11.0|uno a uno
11.8|del perfume
13.3|que tengo para acá atrás
14.5|El original está
15.3|*carísimo*
15.9|está cerca
16.4|de las *300 lucas*
17.7|a veces cerca
18.3|de las *200*
19.0|cuando están
19.5|con *descuento*
20.2|200 y pico
21.3|¿Y cómo huele esto?
22.0|Es una *belleza*
23.1|una *locura* total
24.6|aromático
25.8|con esa *lavanda*
27.0|que le da el toque
27.6|*masculino*
28.6|Tiene algo fresquito
29.6|en la salida
30.3|medio *cítrico*
31.1|pero que después
31.9|se va transformando
32.8|y evolucionando
33.6|en un perfume *oscuro*
35.3|*amaderado*
36.2|*avainillado*
37.5|Se siente como
38.2|esa *vainilla* tostadita
39.6|o madera tostadita
41.0|mezclada con un punto
42.1|de *ron*
42.8|como medio alcohólico
43.8|que es la diferencia
45.0|que tiene este
45.6|*Absolute*
46.0|con los otros
46.7|de la línea
47.5|Entonces
47.9|es bien *seductor*
48.9|bien *masculino*
49.6|atractivo
50.8|ideal para *citas*
52.0|ideal para
52.4|una salida de *cercanía*
54.1|Bueno, porque
54.7|esta versión
55.8|no es de lo más
56.9|*duradero*
57.8|ni de lo que más
58.4|*proyecta*
59.3|ni se caracteriza
60.3|por dejar
60.9|mucha *estela*
61.8|o mucha *proyección*
62.6|Entonces tengan
63.5|eso en cuenta
64.4|Obviamente vale
65.3|una *fracción*
66.2|de lo que vale
66.7|el original
67.2|entonces tampoco
67.9|le vamos a poder pedir
68.9|que dure *14 horas*
70.0|y sea
70.2|un *modo bestia*
71.2|por 43 mil pesos
72.4|que creo que es
72.7|lo que está
73.2|en la tienda oficial
73.9|de Fragrance World
74.7|en Mercado Libre
75.7|Bueno, y la duración...
77.0|no pasa nada
77.6|Te llevás un perfumero
78.7|te llevás el perfume
79.7|encima
80.3|te aplicás
81.05|-
82.65|te va a tirar
83.2|Ok, déjenme
84.0|en los *comentarios*
84.8|quienes ya lo probaron
85.8|lo tienen, a este
86.9|o al *original*
87.8|Y les dejo
88.5|en mis *historias*
89.6|el link a la tienda
90.5|oficial donde lo pueden
91.4|conseguir
91.9|y también queda
92.5|fijado
93.0|en mi *perfil*
94.0|-'''))
json.dump(pa,open('pa_plan.json','w'),ensure_ascii=False,indent=0);json.dump(se,open('se_plan.json','w'),ensure_ascii=False,indent=0)

G='#14532D'
lo=dict(speed=1.04,font=f,size=58,bg='#FFE14D',fg='#111111',key='#B3121D',cx=490,grade='eq=contrast=1.03:saturation=1.05',cuts=[[6.2,6.9333333]],
 ignore='kevin|giesso|ciess|gless|cies|^gi|clessd|burgu|nomad|nevin|^men$|eaude',zones=[[0,999,1373]],
 blocks=[B([0,4.54],['3 perfumes','nacionales por','menos de 60 lucas'],[165,790,915,1145],84,G,'#FFFFFF'),
 B([7.22,8.8],['Menos de','60 lucas'],[115,1055,875,1415],120,G,'#FFFFFF'),
 B([10.58,12.92],['Nómade Ocean','Kevingston'],[450,985,1030,1305],66,G,'#FFFFFF'),
 B([37.02,38.2],['El más barato','de los tres'],[570,1030,1034,1418],60,G,'#FFFFFF'),
 B([44.1,46.3],['Giesso Nº 01','Men'],[535,985,975,1300],62,G,'#FFFFFF'),
 B([48.75,50.85],['Mi top 3','low cost'],[498,1115,1074,1418],100,G,'#FFFFFF'),
 B([50.85,51.5],['Mi top 3'],[498,1115,1074,1318],100,G,'#FFFFFF'),
 B([79.3,82.25],['Balzac 8','Burgues'],[470,985,955,1300],84,G,'#FFFFFF')],
 caps=caps("""4.5|que te podés
5.0|comprar o *regalar*
6.93|que salen
7.3|-
8.9|El primero
9.2|es el más *fresco*
9.8|de todos
10.2|se llama
10.6|-
12.95|Y esto sería como
14.5|ir a la *oficina*
15.7|frente al *mar*
16.7|porque es
17.2|*elegante*
18.0|serio
18.4|pero a la vez
18.8|tiene una parte
19.9|*cítrica* y marina
21.0|que lo hacen
21.4|increíblemente
22.4|rico y *atractivo*
23.4|Y ojo
23.9|con este dato
24.5|que le gusta mucho
25.3|a las *mujeres*
25.9|Es un perfume
26.7|masculino
27.8|pero le encanta
28.7|a las *mujeres*
29.6|Para todos
29.9|los hombres
30.3|que sean fanáticos
31.1|del famoso
31.6|*Acqua di Giò*
32.1|Profondo
32.6|el azul
33.4|-
33.7|vayan por este
34.7|sin dudarlo
35.6|a ciegas
36.0|total
36.5|y aparte es
37.0|-
38.3|El *segundo*
38.7|que te recomiendo
39.4|pero este ya
39.8|tiene un poco más
40.4|de *personalidad*
41.8|es un poco
42.2|más *oscuro*
42.9|amaderado
43.5|e intenso
44.0|-
45.4|un perfume
45.9|más *maduro*
46.9|que a mí
47.2|personalmente
47.7|me *encanta*
48.2|Este está
48.6|en mi
48.75|-
50.95|que se consiguen
51.7|en Argentina
52.4|Es una *locura*
53.7|cuero
54.4|whisky
55.4|cardamomo
56.7|especias
57.6|maderas
58.6|puntos dulces
59.7|es una cosa
60.2|*espectacular*
60.8|Este es un perfume
61.4|para ponerte
61.9|con *traje*
62.5|bien vestido
63.2|para una ocasión
63.7|*especial*
64.6|una reunión
65.1|importante
66.4|una *cita*
67.6|Nada
68.0|una *locura*
68.7|lo que es
68.9|el Giesso 01
70.2|Este por ahí
70.8|no es tan
71.3|compra a ciegas
72.1|vayan
72.4|y *pruébenlo*
72.9|porque está
73.2|en todas
73.5|las perfumerías
74.1|y farmacias
74.5|del país
75.1|Y por último
75.6|uno de los perfumes
76.3|que para mí
76.8|fue una
77.3|*revelación*
77.9|de este año
79.0|es el
79.4|-
82.05|Este es un perfume
83.3|*raro*
83.6|distinto
84.4|*único*
85.2|también es *atractivo*
86.8|Es un perfume
87.5|por sobre
87.9|todas las cosas
88.6|*cálido*
89.0|*envolvente*
89.6|tiene tonka
90.5|ámbar
90.9|*vainilla*
91.9|una parte
92.4|alicorada
92.9|que lo hacen
93.6|muy *único*
94.5|muy particular
95.2|y muy *original*
96.4|Lo bueno es que
96.8|los tres
97.0|son de *L’Oval*
97.7|los tres
98.0|se consiguen *fácil*
99.1|son *accesibles*
100.5|y como dije
101.0|en cualquier
101.6|perfumería
102.3|o farmacia
103.1|del país
103.9|los podés encontrar
105.2|Me gustaría
105.6|que me dejen
106.0|en los *comentarios*
107.0|cuál de los tres
107.5|que les mostré
108.1|es su *favorito*
108.9|o el que más
109.7|les llama la atención
110.5|probar
111.2|-"""))
for c in lo['caps']:
    if c[2]=='que se consiguen': c.append([130,962])
json.dump(lo,open('lo_plan.json','w'),ensure_ascii=False,indent=0)
