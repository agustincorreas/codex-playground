# Estilo «cata» (bebidas): La Alazana 10 años

Pedido del dueño (1/1/2027): una cata de whisky con una edición distinta a la de perfumes. Aprobada por él el mismo día («Me gusta»). La versión B (estilo senda) está en `../la-alazana-b/`; la botella de su ficha se recortó del crudo (segundo 184) con `work/cutout.py`.

- **Identidad:** sale de la etiqueta. Fraunces (serif) + Raleway espaciada, crema, tinta marrón y cobre como único acento.
- **Subtítulos:** frases enteras en cintas negras a la izquierda, nunca de a una palabra; las notas, en cobre y cursiva.
- **Capítulos:** Color, Nariz y Boca, cada uno sobre el gesto (copa a cámara, olfateo, trago).
- **Notas:** escritas en la pared, detrás de él, a la derecha; se suman a medida que las dice. Sin medallones ni tarjetas.
- **Planos:** el crudo 4K se recorta en primeros planos reales (`CUADRO` en `plan.py`), con acercamientos del 3 %.
- **Sonido:** solo el del crudo: corcho, chorro y vaso (`AUDIO["keep"]` evita que se atenúen). Sin efectos ni música.
- **Datos:** la destilería está en Las Golondrinas, Lago Puelo, Chubut, y es la primera de single malt argentina
  (laalazanawhisky.com, Forbes Argentina). Se cortaron «el único whisky del mundo hecho en la Patagonia» y «Esquel».

```bash
python3 -I videos/la-alazana/tramos.py build/edl/edl_ala.json      # lista de tramos elegida a mano
echo '{"rows":[],"samples":[]}' > analysis/silhouette_none.json
python3 -I work/build_project.py build/edl/edl_ala.json build/pala --video videos/la-alazana --theme cata --set captions=off \
  --set src_scale=2 --set silhouette=silhouette_none.json --set chroma_defect_period=0 --set sharpen=0.15 \
  --set grade="curves=master='0/0 0.12/0.09 0.30/0.27 0.55/0.55 0.75/0.77 0.90/0.91 1/0.985',colorbalance=rs=.03:bs=-.03:rm=.035:bm=-.045:rh=.015:bh=-.04,vignette=angle=0.34"
```
