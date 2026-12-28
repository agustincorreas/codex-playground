"""Arma plan.json desde texto: 'segundo|frase|altura' ('segundo|-' = pausa; la altura se hereda)"""
import json,sys
def caps(txt,y0):
    L=[l.strip().split('|') for l in txt.strip().splitlines() if l.strip()];C=[];Z=[];gap=True;y=y0
    for i,l in enumerate(L):
        t=float(l[0])
        if l[1]=='-': gap=True;continue
        if len(l)>2: y=int(l[2])
        nx=L[i+1];t0=round(max(0,t-(.1 if gap else .05)),2);t1=round(float(nx[0])+(.04 if nx[1]=='-' else -.05),2)
        C.append([t0,t1,l[1]]);Z.append([t0,t1,y]);gap=False
    return C,Z
B=lambda t,l,c,s,bg,fg:dict(t=t,lines=l,cover=c,size=s,bg=bg,fg=fg,key=fg)
base=dict(speed=1.04,font='fonts/Poppins-Bold.ttf',size=58,cx='auto',match=1,grade='eq=contrast=1.03:saturation=1.05')
T='#005F73';W='#FFFFFF';au=['Aurum Summer','de Ajmal'];ac=[85,1165,590,1432]
c,z=caps(open('ca.txt').read(),1260)
json.dump(dict(base,bg='#D93A16',fg=W,key='#FFE9A8',ignore='u?r.?m$|aur|mmer|mer$|ajm|jma|mal$|^ur|^mm',caps=c,zones=z,blocks=[
 B([0,4.26],['¿Un perfume','con caracoles','adentro?'],[190,1000,632,1318],76,T,W),
 B([15.12,16.74],['2 horas','de bomba'],[140,1060,515,1400],78,T,W),B([16.74,17.6],['2 horas','de bomba'],[140,1060,515,1350],78,T,W),
 B([20.46,22.84],au,ac,62,T,W),B([78.28,79.82],['45 grados','a la sombra'],[100,1062,570,1412],72,T,W),B([86.23,87.74],au,ac,62,T,W)]),open('ca_plan.json','w'),ensure_ascii=False,indent=0)
import os
if os.path.exists('my.txt'):
    c,z=caps(open('my.txt').read(),1454);V='#F6C7E2';D='#3B0A5C'
    json.dump(dict(base,bg='#4A1277',fg=W,key='#FFC2EA',ignore='inferno|infer|marb|myk|kono|ykon|extrait|parfum|nerno|onos',caps=c,zones=z,blocks=[
     B([0,4.58],['No me gusta decir','“baja tanga”'],[250,765,818,975],66,V,D),B([4.58,7.42],['2 perfumes seductores','para la noche'],[250,765,818,975],66,V,D),
     B([19.66,20.72],['Marbella','de Mykonos'],[270,995,815,1200],80,V,D),B([78.62,79.95],['Inferno','de Mykonos'],[500,1172,910,1360],72,V,D)]),open('my_plan.json','w'),ensure_ascii=False,indent=0)
