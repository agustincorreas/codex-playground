// Materiales compartidos: sol en dos cascadas, follaje translúcido con viento, impostores.
import * as THREE from 'three';
export const U = { t: { value: 0 }, viento: { value: 1 }, mojado: { value: 0 }, nubes: { value: 0 }, solDir: { value: new THREE.Vector3(0, 1, 0) }, noche: { value: 0 }, cam: { value: new THREE.Vector3() }, niebla: { value: new THREE.Vector4(.00022, .012, 0, 0) }, nieblaSol: { value: new THREE.Color(1, .9, .7) } };

// La luz 0 es el sol con sombra cercana; la 1 sólo aporta el mapa de sombras lejano (todo el predio).
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  DirectionalLight directionalLight = directionalLights[ 0 ];
  getDirectionalLightInfo( directionalLight, directLight );
  float sombraSol = 1.0;
  #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 )
  if ( receiveShadow ) {
    vec4 c0 = vDirectionalShadowCoord[ 0 ];
    DirectionalLightShadow s0 = directionalLightShadows[ 0 ];
    vec2 q0 = abs( c0.xy / c0.w - .5 ) * 2.0; float cerca = 1.0 - smoothstep( .84, .98, max( q0.x, q0.y ) );
    float a = 1.0, b = 1.0;
    if ( cerca > 0.0 ) a = getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowIntensity, s0.shadowBias, s0.shadowRadius, c0 );
    #if NUM_DIR_LIGHT_SHADOWS > 1
    if ( cerca < 1.0 ) { DirectionalLightShadow s1 = directionalLightShadows[ 1 ]; b = getShadow( directionalShadowMap[ 1 ], s1.shadowMapSize, s1.shadowIntensity, s1.shadowBias, s1.shadowRadius, vDirectionalShadowCoord[ 1 ] ); }
    #endif
    sombraSol = mix( b, a, cerca );
  }
  #endif
  directLight.color *= sombraSol;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`);
if (!THREE.ShaderChunk.lights_fragment_begin.includes('sombraSol')) console.error('no se pudo aplicar el parche de luz');

// Niebla atmosférica con densidad por altura y resplandor hacia el sol
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogP;\n#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogP = ( inverse( viewMatrix ) * mvPosition ).xyz;\n#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogP; uniform float fogNear; uniform float fogFar; uniform float fogDensity;\n#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  { vec3 fd = vFogP - cameraPosition; float fl = length( fd ); float hm = max( .0, ( vFogP.y + cameraPosition.y ) * .5 );
    float fogFactor = 1.0 - exp( - fl * fogDensity * exp( - hm * .012 ) );
    #if NUM_DIR_LIGHTS > 0 && defined( STANDARD )
      vec3 sd = normalize( ( vec4( directionalLights[ 0 ].direction, 0. ) * viewMatrix ).xyz ); float g = pow( max( dot( fd / fl, sd ), 0. ), 6. );
      vec3 fc = fogColor + directionalLights[ 0 ].color * g * .035;
    #else
      vec3 fc = fogColor;
    #endif
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fc, clamp( fogFactor, 0., 1. ) ); }
#endif`;

const VIENTO = /* glsl */`
uniform float uT; uniform float uViento;
vec3 mecer( vec3 p, vec3 base, float k, float fase ) {
  float a = sin( uT * .9 + base.x * .06 + base.z * .05 ) * .6 + sin( uT * 1.7 + base.x * .11 ) * .4;
  float h = sin( uT * 4.3 + fase + p.y * 2. ) * .5 + sin( uT * 6.7 + fase * 1.7 + p.x * 3. ) * .5;
  p.x += uViento * k * k * ( .16 + .22 * a ) + uViento * k * h * .028; p.z += uViento * k * k * .12 * a + uViento * k * h * .022; p.y += uViento * k * h * .018; return p; }`;
const base = m => { m.customProgramCacheKey = () => m.name; return m; };

export function matCorteza(maps) {
  const m = base(new THREE.MeshStandardMaterial({ name: 'corteza', map: maps.d, normalMap: maps.n, roughness: .95 }));
  m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.uniforms.uViento = U.viento; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 viento;' + VIENTO).replace('#include <begin_vertex>', `vec3 transformed = position;
    #ifdef USE_INSTANCING
    transformed = mecer( transformed, instanceMatrix[3].xyz, viento.x, viento.y );
    #endif`).replace('#include <common>', '#include <common>\nvarying float vCal;').replace('#include <begin_vertex>', '#include <begin_vertex>').replace('#include <project_vertex>', `vCal = 0.;
    #ifdef USE_INSTANCING
    { vec2 q = instanceMatrix[3].xz - vec2( -205., 95. ); float hy = position.y * length( instanceMatrix[1].xyz ); vCal = step( dot( q, q ), 8100. ) * ( 1.35 - hy ) * step( viento.x, .12 ) * step( .3, fract( instanceMatrix[3].x * 1.37 ) ); }
    #endif
    #include <project_vertex>`);
    s.uniforms.uMojado = U.mojado; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCal; uniform float uMojado;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .62, .61, .57 ) * ( .55 + diffuseColor.g * 1.6 ), smoothstep( 0., .06, vCal ) * .85 ) * mix( 1., .6, uMojado );'); };
  return m;
}
const ATLAS = /* glsl */`
vec4 hoja( sampler2D t, vec2 uv ) { vec4 c = texture2D( t, uv ); c.rgb /= max( c.a, .02 ); c.rgb = pow( min( c.rgb, 1. ), vec3( 2.2 ) ); return c; }`;
const TRANS = /* glsl */`#include <lights_fragment_begin>
  #if NUM_DIR_LIGHTS > 0
  { float bk = saturate( - dot( normal, directLight.direction ) * .8 + .35 ); float vl = pow( saturate( - dot( geometryViewDir, directLight.direction ) ), 4. );
    reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3( 1.05, 1.15, .42 ) * ( bk * .34 + vl * .6 ) * vAO; }
  #endif`;
const NORMAL_COPA = `float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;`;

export function matFollaje(atlas, a2c) {
  const m = base(new THREE.MeshStandardMaterial({ name: 'follaje' + (a2c ? 'A' : ''), map: atlas, side: THREE.DoubleSide, roughness: .78, metalness: 0, envMapIntensity: 1., alphaToCoverage: !!a2c }));
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.t; s.uniforms.uViento = U.viento;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 viento; varying float vAO; varying float vTono;' + VIENTO).replace('#include <begin_vertex>', `vec3 transformed = position; vAO = viento.z; vTono = 0.;
      #ifdef USE_INSTANCING
      transformed = mecer( transformed, instanceMatrix[3].xyz, viento.x, viento.y ); vTono = fract( sin( dot( instanceMatrix[3].xz, vec2( 12.98, 78.23 ) ) ) * 437.5 ) - .5;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAO; varying float vTono;' + ATLAS)
      .replace('#include <map_fragment>', `vec4 hj = hoja( map, vMapUv ); vec2 dd = fwidth( vMapUv ) * 4096.; float mip = max( 0., .5 * log2( max( dot( dd, dd ), 1e-6 ) ) );
        float al = hj.a; float az = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) );
        ${a2c ? 'al = mix( clamp( ( al - .45 ) / max( fwidth( al ), .001 ) + .5, 0., 1. ), clamp( al * 1.15 + ( az - .5 ) * .25, 0., 1. ), smoothstep( .8, 2.6, mip ) ); if ( al < .06 ) discard; diffuseColor.a = al;' : 'if ( al * 1.1 < mix( .45, .15 + .7 * az, smoothstep( .8, 2.6, mip ) ) ) discard;'}
        diffuseColor.rgb = hj.rgb * vec3( 1. + vTono * .22, 1. + vTono * .08, 1. - vTono * .1 ) * mix( .72, 1.18, vAO );`)
      .replace('#include <normal_fragment_begin>', NORMAL_COPA).replace('#include <lights_fragment_begin>', TRANS)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix( .25, 1.1, vAO ); reflectedLight.indirectSpecular *= vAO * vAO * .35; reflectedLight.directSpecular *= .45;');
  };
  return m;
}
export function matSombraFollaje(atlas) {
  const m = base(new THREE.MeshDepthMaterial({ name: 'sfollaje', depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: .4, side: THREE.DoubleSide }));
  m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.uniforms.uViento = U.viento; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 viento;' + VIENTO).replace('#include <begin_vertex>', `vec3 transformed = position;
      #ifdef USE_INSTANCING
      transformed = mecer( transformed, instanceMatrix[3].xyz, viento.x, viento.y );
      #endif`); };
  return m;
}

// Impostores: 16 modelos × (8 acimutes × 2 elevaciones). iA = posición, iB = (escala, giro, modelo, visible)
export const IMP = { N: 16, radio: 13 };
const IMPV = /* glsl */`
attribute vec4 iA; attribute vec3 iB; varying vec2 vI0; varying vec2 vI1; varying float vMez; varying float vGiro; varying float vTono; varying float vAO; uniform vec3 uSolDir; uniform float uTam[ 16 ]; uniform float uSombra; uniform vec2 uLejos;
vec2 celdaImp( float mod_, float az, float el, vec2 q ) { return ( vec2( az + el * 8., 15. - mod_ ) + q * .984 + .008 ) / 16.; }`;
const IMPB = /* glsl */`
  float R = uTam[ int( iB.y + .5 ) ] * iA.w; vec3 cen = iA.xyz + vec3( 0., R * .92, 0. ); vec3 ver = uSombra > .5 ? uSolDir : normalize( uCam - cen );
  float dist = distance( uCam.xz, iA.xz ); float vis = uSombra > 1.5 ? 1. : step( .5, iB.z );
  vec3 der = normalize( cross( vec3( 0., 1., 0. ), ver ) + vec3( 1e-5, 0., 0. ) ); float ele = asin( clamp( ver.y, -1., 1. ) ); float alto = smoothstep( .35, .5, ele );
  vec3 arr = alto > .5 ? normalize( cross( ver, der ) ) : normalize( mix( vec3( 0., 1., 0. ), cross( ver, der ), .35 ) );
  vec3 impPos = cen + ( der * position.x + arr * position.y ) * R * vis;
  float az = atan( ver.z, ver.x ) + iB.x; az = fract( az / 6.2831853 + 1. ) * 8.; float a0 = floor( az ), a1 = mod( a0 + 1., 8. ); vMez = az - a0; vec2 q = position.xy * .5 + .5;
  vI0 = celdaImp( iB.y, mod( a0, 8. ), step( .5, alto ), q ); vI1 = celdaImp( iB.y, a1, step( .5, alto ), q ); vGiro = iB.x; vTono = fract( sin( dot( iA.xz, vec2( 12.98, 78.23 ) ) ) * 437.5 ) - .5;`;
export function matImpostor(alb, nor, tam, cerca) {
  const lej = { value: new THREE.Vector2(cerca, 0) };
  const uni = (s, k) => { s.uniforms.uTam = { value: tam }; s.uniforms.uSombra = k; s.uniforms.uSolDir = U.solDir; s.uniforms.uLejos = lej; s.uniforms.uCam = U.cam; };
  const m = base(new THREE.MeshStandardMaterial({ name: 'impostor', map: alb, roughness: .8, envMapIntensity: 1. })); m.lejos = lej;
  m.onBeforeCompile = s => {
    uni(s, { value: 0 }); s.uniforms.uNor = { value: nor };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uCam;' + IMPV).replace('#include <beginnormal_vertex>', IMPB + 'vec3 objectNormal = vec3( 0., 1., 0. );').replace('#include <begin_vertex>', 'vec3 transformed = impPos; vAO = 1.;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vI0; varying vec2 vI1; varying float vMez; varying float vGiro; varying float vTono; varying float vAO; uniform sampler2D uNor; vec4 nImp; float aoI;' + ATLAS)
      .replace('#include <map_fragment>', `float dt = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ); vec2 iv = dt < smoothstep( .25, .75, vMez ) ? vI1 : vI0; vec2 gx = dFdx( vI0 ), gy = dFdy( vI0 );
        vec4 hj = textureGrad( map, iv, gx, gy ); float mp = max( 0., .5 * log2( max( max( dot( gx, gx ), dot( gy, gy ) ) * 16777216., 1e-6 ) ) ); if ( hj.a * ( 1. + mp * .18 ) < .42 ) discard;
        float aT = hj.a; hj.rgb = pow( min( hj.rgb / max( hj.a, .02 ), 1. ), vec3( 2.2 ) ); nImp = textureGrad( uNor, iv, gx, gy ); nImp.rgb /= max( aT, .02 ); aoI = 1.;
        diffuseColor.rgb = hj.rgb * vec3( 1. + vTono * .22, 1. + vTono * .08, 1. - vTono * .1 );`)
      .replace('#include <normal_fragment_begin>', `vec3 no = nImp.xyz * 2. - 1.; float cg = cos( vGiro ), sg = sin( vGiro ); no = vec3( no.x * cg + no.z * sg, no.y, - no.x * sg + no.z * cg ); vec3 normal = normalize( ( viewMatrix * vec4( no, 0. ) ).xyz ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;`)
      .replace('#include <lights_fragment_begin>', TRANS).replace('#include <aomap_fragment>', 'float ax = clamp( dot( diffuseColor.rgb, vec3( 3.2 ) ) + .35, 0., 1. ); reflectedLight.indirectDiffuse *= ax; reflectedLight.indirectSpecular *= .25; reflectedLight.directSpecular *= .4;');
  };
  const kS = { value: 1 };
  const d = base(new THREE.MeshDepthMaterial({ name: 'simpostor', depthPacking: THREE.RGBADepthPacking, map: alb, alphaTest: .4, side: THREE.DoubleSide }));
  d.onBeforeCompile = s => { uni(s, kS); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uCam;' + IMPV).replace('#include <begin_vertex>', IMPB + 'vec3 transformed = impPos;\n#ifdef USE_MAP\n vMapUv = vMez > .5 ? vI1 : vI0;\n#endif'); };
  m.sombra = d; m.modoSombra = kS; return m;
}

// Curva AgX con más contraste y color ("punchy"), parecida a una cámara digital
// ningún píxel puede salir infinito o indefinido: el resplandor lo extendería a toda la pantalla
THREE.ShaderChunk.opaque_fragment = 'outgoingLight = vec3( outgoingLight.r < 60. ? outgoingLight.r : 60., outgoingLight.g < 60. ? outgoingLight.g : 60., outgoingLight.b < 60. ? outgoingLight.b : 60. );\n' + THREE.ShaderChunk.opaque_fragment;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace( 'vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
  color = vec3( color.r < 200. ? color.r : 200., color.g < 200. ? color.g : 200., color.b < 200. ? color.b : 200. ); // destellos de sol fuera de rango

  vec3 c = AgXToneMapping( color ); c = pow( max( c, 0. ), vec3( 1.2 ) ) * 1.14; float l = dot( c, vec3( .2126, .7152, .0722 ) ); return clamp( l + ( c - l ) * 1.08, 0., 1. ); }` );
if ( ! THREE.ShaderChunk.tonemapping_pars_fragment.includes( 'AgXToneMapping( color )' ) ) console.error( 'curva de color sin aplicar' );
