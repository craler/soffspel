// Ritar en 3D-scen som pixlar. Skyddet mot flimmer är fyra saker:
// 1. Scenen ritas större än pixelrutnätet och varje pixel får medelvärdet.
// 2. Stjärnorna fäster i rutnätet, så att de flyttar en hel pixel i taget.
// 3. Ytornas mönster förenklas på håll i stället för att plockas slumpvis.
// 4. Färgen ur färgkartan väljs på ytan, innan medelvärdet. Då följer färggränserna
//    med skeppet i stället för att hoppa mellan pixlar på skärmen.
import * as T from '../../games/tick/vendor/three.module.min.js'

// En fast färgkarta, ordnad i skalor från mörkt till ljust. Används när scenen är byggd för pixlar.
const farger=`0b1222 131d33 22304a 3a4a66 5f7390 1d1420 2e2029 463039 604544 7f5f58 a07c6c c19c83 e0c3a4 f6e6cc
3a2118 5c3220 82492a ab6636 d18b4b 4a1a1c 7a2622 a93a2c d8553a ff8a66 ffb49a 14302f 234c49 3a6d64 5c9382 8fbfa6
ff6a1c ff9a2e ffc35a ffe59a fffbe0 0f5f78 1f9fc0 47e6ff b6f7ff 1f7a35 3fd05a a9f59a 3c2c5c 7357a8 bb9aff dccbff 3f8a72 84e7bf 6d9a3a a4e469 d8f79a 4a86ab 8ad6ff d9b43c ffe370 3d3420 6b5728 a08436 c4e85c`.split(/\s+/)

export function pixlar(duk){
  const r=new T.WebGLRenderer({canvas:duk,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  r.setPixelRatio(1)
  r.shadowMap.enabled=true
  r.shadowMap.type=T.PCFShadowMap
  let stor,bredd=0,hojd=0,gangar=0
  const mat=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{bild:{value:null},djup:{value:null},byggd:{value:1},kant:{value:1},plan:{value:new T.Vector2(.5,400)},karta:{value:farger.map(h=>new T.Vector3(...[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)))},n:{value:1},steg:{value:22},raster:{value:.5}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D bild;uniform int n;uniform float steg,raster,byggd,kant;uniform sampler2D djup;uniform vec2 plan;uniform vec3 karta[${farger.length}];
    float z(ivec2 p){float d=texelFetch(djup,clamp(p*n+n/2,ivec2(0),textureSize(djup,0)-1),0).r;return plan.x*plan.y/(plan.y-d*(plan.y-plan.x));}
    float b2(vec2 p){p=floor(mod(p,2.));return p.x*2.+p.y*3.-4.*p.x*p.y;}
    vec3 narmast(vec3 c){float bast=9.;vec3 val=c;for(int i=0;i<${farger.length};i++){vec3 s=karta[i]-c;float a=dot(s*s,vec3(.9,1.5,.7));if(a<bast){bast=a;val=karta[i];}}return val;}
    void main(){ivec2 p=ivec2(gl_FragCoord.xy)*n;vec3 c=vec3(0.);
      for(int y=0;y<n;y++)for(int x=0;x<n;x++){vec3 s=texelFetch(bild,p+ivec2(x,y),0).rgb;s=pow(clamp(s/(s*.22+.86),0.,1.),vec3(.4545));c+=byggd>.5?narmast(s):s;}
      c/=float(n*n);
      float d=(b2(gl_FragCoord.xy*.5)*.25+b2(gl_FragCoord.xy))/4.-.47;
      if(byggd>.5){
        // Mörk kontur på den närmaste ytan, där något ligger tydligt längre bort.
        ivec2 q=ivec2(gl_FragCoord.xy);float m=z(q),langst=max(max(z(q+ivec2(1,0)),z(q-ivec2(1,0))),max(z(q+ivec2(0,1)),z(q-ivec2(0,1))));
        float e=kant*smoothstep(.035,.06,(langst-m)/m)*step(m,60.)*(1.-smoothstep(.6,.8,c.r));c*=mix(1.,.42,e);
        gl_FragColor=vec4(c,1.);return;
      }
      float l=dot(c,vec3(.3,.6,.1));c=floor(c*steg+.5+d*raster*smoothstep(.06,.25,l))/steg;
      gl_FragColor=vec4(c,1.);}`})
  const scen2=new T.Scene(),kam2=new T.Camera()
  const tri=new T.BufferGeometry()
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const yta=new T.Mesh(tri,mat)
  yta.frustumCulled=false
  scen2.add(yta)
  const api={r,mat,skydd:true,
    // mal = ungefär hur många pixlar bilden ska vara på höjden
    storlek(mal,w,h,tathet=1){
      const k=Math.max(1,Math.round(h*tathet/mal))
      bredd=Math.ceil(w*tathet/k)
      hojd=Math.ceil(h*tathet/k)
      r.setSize(bredd,hojd,false)
      duk.style.width=bredd*k/tathet+'px'
      duk.style.height=hojd*k/tathet+'px'
      gangar=0
      return {bredd,hojd,k}
    },
    rita(scen,kam){
      const g=api.skydd?3:1
      if(g!==gangar){
        gangar=g
        stor?.depthTexture.dispose()
        stor?.dispose()
        stor=new T.WebGLRenderTarget(bredd*g,hojd*g,{type:T.HalfFloatType,samples:g>1?4:0,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
        stor.depthTexture=new T.DepthTexture(bredd*g,hojd*g,T.UnsignedIntType)
      }
      kam.aspect=bredd/hojd
      kam.updateProjectionMatrix()
      scen.userData.lage?.(api.skydd,bredd,hojd,g)
      r.setRenderTarget(stor)
      r.render(scen,kam)
      mat.uniforms.bild.value=stor.texture
      mat.uniforms.djup.value=stor.depthTexture
      mat.uniforms.n.value=g
      r.setRenderTarget(null)
      r.render(scen2,kam2)
    },
    get matt(){return [bredd,hojd]}
  }
  return api
}
