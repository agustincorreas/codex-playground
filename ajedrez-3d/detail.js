/* Materiales con detalle de cerca, calculado en el sombreador (sin imágenes).
   window.Detail = { KIND, uber(skinned), GLSL }
   Cada vértice trae "fin" = (tipo, aspereza, metal); así una figura entera se dibuja de una sola vez. */
(function () {
  'use strict';
  var KIND = { liso: 0, tela: 1, piel: 2, metal: 3, pelo: 4, piedra: 5, madera: 6, malla: 7, jaguar: 8, sillar: 9 };
  var GLSL = [
    'float h3(vec3 p){ p=fract(p*.3183099+vec3(.1,.17,.13)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }',
    'float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);',
    ' return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }',
    'vec3 bumpN(vec3 vp, vec3 N, float h){ vec3 sx=dFdx(vp), sy=dFdy(vp), a=cross(sy,N), b=cross(N,sx); float d=dot(sx,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*N-g+N*1e-9); }'
  ].join('\n');
  function uber(skinned) {
    var m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.85, skinning: !!skinned });
    m.extensions = { derivatives: true };
    m.customProgramCacheKey = function () { return 'uber' + !!skinned; };
    m.onBeforeCompile = function (s) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fin; varying vec3 vP; varying vec3 vFin;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = position; vFin = fin;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vFin;\n' + GLSL)
        .replace('#include <color_fragment>', ['#include <color_fragment>',
          'float kd = floor(vFin.x + .5), dH = 0., dR = 0., px = length(fwidth(vP));',
          'float trama = 1. - smoothstep(.0008, .002, px), fino = 1. - smoothstep(.0025, .008, px), medio = 1. - smoothstep(.012, .04, px);',
          'float big = n3(vP * 13.), mid = medio > 0. ? n3(vP * 47.) : .5;',
          'if (kd == 1.) {', // tela: trama, desgaste y arrugas
          '  float th = sin(vP.y * 1500.) * sin((vP.x + vP.z) * 1250.); diffuseColor.rgb *= .8 + .3 * big + .1 * (mid - .5) * medio + .09 * th * trama; dH = th * .00025 * trama + mid * .003 * medio + big * .008 * medio; dR = .08;',
          '} else if (kd == 2.) {', // piel
          '  diffuseColor.rgb *= mix(vec3(1.), vec3(1.1, .9, .86), smoothstep(.35, .8, big)) * (.8 + .1 * mid); dH = n3(vP * 330.) * .0004 * fino; dR = (mid - .5) * .2;',
          '} else if (kd == 3.) {', // metal: abolladuras, óxido y brillo desparejo
          '  float sc = n3(vec3(vP.x * 60., vP.y * 420., vP.z * 60.)); diffuseColor.rgb *= .7 + .32 * big; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.62, .46, .34), smoothstep(.55, .95, mid * .5 + n3(vP * 95.) * .5) * .5); dH = mid * .0025 * medio + sc * .0003 * fino; dR = (big - .4) * .35 + (sc - .5) * .15 * fino;',
          '} else if (kd == 4.) {', // pelo y crines
          '  float st = n3(vec3(vP.x * 260., vP.y * 34., vP.z * 260.)); diffuseColor.rgb *= .58 + .75 * mix(.5, st, fino * .6 + medio * .4); dH = st * .002 * medio;',
          '} else if (kd == 5.) {', // piedra: manchas, grietas y líquenes
          '  float gr = n3(vP * 150.); float cr = 1. - smoothstep(.0, .05, abs(n3(vP * 9. + 4.) - .5)); diffuseColor.rgb *= .68 + .42 * big + .22 * (mid - .5) + .16 * (gr - .5) * medio; diffuseColor.rgb *= 1. - .22 * cr * medio; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.82, .92, .68), smoothstep(.6, .85, n3(vP * 5. + 9.)) * .5); dH = mid * .007 * medio + gr * .0018 * fino;',
          '} else if (kd == 6.) {', // madera: veta a lo largo
          '  float ve = n3(vec3(vP.x * 90., vP.y * 7., vP.z * 90.)); diffuseColor.rgb *= .62 + .7 * mix(.5, ve, medio); dH = ve * .002 * medio;',
          '} else if (kd == 7.) {', // malla de anillos
          '  vec2 q = vec2(atan(vP.x, vP.z) * 15., vP.y * 105.); q.x += .5 * mod(floor(q.y), 2.); vec2 f = fract(q) - .5; float an = 1. - smoothstep(.1, .2, abs(length(f) - .33)); an = mix(.55, an, medio); diffuseColor.rgb *= (.22 + .85 * an) * (.8 + .3 * big); dH = an * .003 * medio;',
          '} else if (kd == 8.) {', // pelaje de jaguar: rosetas partidas sobre el lomo, manchas llenas en patas y cabeza
          '  vec3 q = vP * vec3(17., 17., 15.), ci = floor(q), cf = fract(q); float d1 = 9., id = 0.; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) { vec3 o = vec3(a, b, c); float h = h3(ci + o); vec3 e = o + .2 + .6 * vec3(h, fract(h * 17.3), fract(h * 43.7)) - cf; float l = dot(e, e); if (l < d1) { d1 = l; id = h; } }',
          '  d1 = sqrt(d1) + (n3(vP * 90.) - .5) * .16; float ro = smoothstep(.13, .2, d1) * (1. - smoothstep(.3, .37, d1)) * step(.33, n3(vP * 60. + id * 9.)); float ll = 1. - smoothstep(.2, .27, d1); float cu = smoothstep(.23, .32, vP.y) * (1. - smoothstep(.27, .33, vP.z));',
          '  float pe = n3(vec3(vP.x * 240., vP.y * 240., vP.z * 60.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .74, .5), (1. - smoothstep(-.35, .3, normalize(vec3(vP.x, vP.y - .37, .0001)).y + .4)) * cu) * (.75 + .4 * mix(.5, pe, medio)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.68, .55, .42), (1. - smoothstep(.13, .2, d1)) * cu); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .011, .006), mix(ll, ro, cu)); dH = pe * .0012 * medio;',
          '} else if (kd == 9.) {', // muro de sillares: hiladas trabadas, juntas hundidas y cada bloque de otro tono
          '  vec2 q = vec2((vP.x + vP.z) * 11., vP.y * 25.); q.x += .5 * mod(floor(q.y), 2.) + .2 * h3(vec3(floor(q.y), 3., 1.)); vec2 id = floor(q), f = min(fract(q), 1. - fract(q)); float ju = smoothstep(.02, .09, f.x * 2.) * smoothstep(.03, .12, f.y); ju = mix(.8, ju, medio); float to = h3(vec3(id, 5.));',
          '  float gr = n3(vP * 150.); diffuseColor.rgb *= (.66 + .3 * to + .28 * (big - .3) + .14 * (gr - .5) * medio) * (.42 + .58 * ju); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.7, .84, .52), smoothstep(.5, .85, n3(vP * 6. + 9.)) * (1. - smoothstep(.0, .5, vP.y)) * .7); dH = ju * .006 * medio + mid * .003 * medio + gr * .001 * fino;',
          '} else { diffuseColor.rgb *= .86 + .24 * big; dH = n3(vP * 210.) * .0005 * fino; dR = (mid - .5) * .25; }',
          skinned ? 'if (kd != 2. && kd != 8.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .115, .07), (1. - smoothstep(0., .17, vP.y)) * (.2 + .45 * mid));' : '' // barro en el ruedo
        ].join('\n'))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vFin.y + dR, .08, 1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFin.z;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = bumpN(-vViewPosition, normal, dH);')
        .replace(/(vec3 outgoingLight = [^;]*;)/, '$1\n { float fr = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); if (kd == 2.) outgoingLight += diffuseColor.rgb * vec3(.3, .08, .04) * (.15 + fr); else if (kd == 1.) outgoingLight += diffuseColor.rgb * fr * .22; }');
    };
    return m;
  }
  // En pantallas chicas las figuras se arman con menos triángulos: ahí no se nota la diferencia.
  window.Detail = { LOW: Math.min(screen.width, screen.height) < 620, KIND: KIND, uber: uber, GLSL: GLSL };
})();
