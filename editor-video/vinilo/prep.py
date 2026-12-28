import subprocess
C=[("A1","A",2.6,12.6,"Hoy te traigo tres temas de rock de los años 70|setenta que no podés dejar de conocer, y que tienen riffs que son una locura total."),
("A2","A",23.8,28.8,"El primero es Brown|braun Sugar|shugar de Sticky|stiki Fingers|finguers, de los Stones|estons, obviamente."),
("A3","A",38.4,40.8,"Año 1971|milnovecientossetentayuno"),
("A4","A",149.2,154.2,"El segundo es Sweet|suit Leaf|lif, de Master of Reality|rialiti, de Black|blak Sabbath|sabat."),
("A5","A",192.4,195,"Año 1971|milnovecientossetentayuno"),
("A6","A",224.1,229.6,"Y el tercero es Sucio y Desprolijo, de Pappo's|papos Blues|blus 3,|tres año 1972.|milnovecientossetentaydos"),
("A7","Av",274.8,279.0,"Dejame tu favorito en los comentarios. Este es el mío."),
("A8","Av",269.0,274.2,"Dejame tu favorito en los comentarios. Este es el mío."),
("B1","B",3.9,8.7,"Este es el disco que tiene los mejores riffs de toda la historia del rock."),
("B2","B",11.6,22.4,"De los nueve temas que tiene Led Zeppelin|zepelin II|dos hay por lo menos cinco que tienen riffs distinguibles, y hay tres que forman, para mí, parte de la historia del rock."),
("B3","B",25.2,27.8,"Y ahora te los voy a mostrar en este video."),
("B4","B",90.6,96,"Ese era Whole|jol Lotta|lota Love,|lov obviamente. Y ahora te voy a mostrar el primer corte del lado B."),
("B5","B",139.3,146.1,"Ese era Heartbreaker.|jartbreiker Y ahora te voy a mostrar el anteúltimo tema de este mismo lado, que es una locura."),
("B6","Bv",187.4,197.9,"Este tema obviamente es Moby|mobi Dick.|dik Y decime en los comentarios si sabés cuáles son los otros dos temas de este disco que tienen riffs bien conocidos."),
("B7","Bv",197.9,212,"El perfume que asocio con este disco y con esta banda es este: Burberry|barberi Hero|jero Elixir. Intenso, especial, pero comercial y muy fácil de gustar.")]
ps=[]
for n,s,a,b,t in C:
    f,o={"A":("dlA/src_16k.wav",0),"B":("dlB/src_16k.wav",0),"Av":("dem/A_voc.wav",228),"Bv":("dem/B_voc.wav",160)}[s]
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a-o),"-t",str(b-a),"-i",f,"-ac","1","-ar","16000",f"al/{n}.wav"],check=True)
    open(f"al/{n}.txt","w").write(t+"\n");open(f"al/{n}.off","w").write(str(a))
