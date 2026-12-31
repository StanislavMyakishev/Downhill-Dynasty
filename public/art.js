import * as T from "three";
import { split } from "./sim.js";
let seed = 923;
const rng = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function tile(w, h, paint, repeat = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d", { willReadFrequently: true }), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipMapNearestFilter;
  return t;
}
// Fixed palette, baked contrast and local variation before filtering.
async function source(file, size) {
  const im = new Image();
  im.src = file + ".jpg";
  await im.decode();
  return tile(
    size,
    size,
    (a, w, h) => {
      a.imageSmoothingQuality = "high";
      a.drawImage(im, 0, 0, w, h);
      const p = a.getImageData(0, 0, w, h);
      for (let i = 0; i < p.data.length; i += 4) {
        const v =
          Math.floor(
            Math.min(
              255,
              p.data[i] * 0.32 + p.data[i + 1] * 0.6 + p.data[i + 2] * 0.08
            ) / 4
          ) * 4;
        p.data[i] = p.data[i + 1] = p.data[i + 2] = v;
      }
      a.putImageData(p, 0, 0);
    },
    true
  );
}
const [dirt, grass, rock] = await Promise.all([
  source("forest_ground_04", 128),
  source("aerial_grass_rock", 128),
  source("mossy_rock", 256),
]);
export const cliff = new T.MeshBasicMaterial({
  map: rock,
  side: T.DoubleSide,
  vertexColors: true,
});
export const soil = new T.MeshLambertMaterial({
  map: dirt,
  vertexColors: true,
  side: T.DoubleSide,
});
soil.onBeforeCompile = (s) => {
  s.uniforms.grass = { value: grass };
  s.uniforms.cliff = { value: rock };
  s.fragmentShader =
    "uniform sampler2D grass, cliff;\n" +
    s.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
 vec2 st=vMapUv;
 float grit=texture2D(map,st).r;
 float turf=texture2D(grass,st*.64).r;
 float veins=texture2D(cliff,st*.32).r;
 float patchNoise=texture2D(grass,st*.15).r;
 float grassEdge=vColor.r+.12*sin(st.y*2.+st.x*11.)+2.35*(turf-.115)+3.6*(patchNoise-.14)+1.2*(veins-.18);
 float mask=smoothstep(.08,.81,grassEdge);
 float ruts=texture2D(map,vec2(st.x*1.6,st.y*.26)).r;
 mask=max(mask,.72*smoothstep(.105,.32,ruts+veins*.19));
 vec3 path=mix(vec3(.24,.125,.061),vec3(1.,.675,.39),clamp(grit*2.7+veins*.84,0.,1.));
 vec3 leaves=mix(vec3(.023,.078,.018),vec3(.42,.85,.155),smoothstep(.06,.308,turf*.76+patchNoise*.47));
 float grooves=abs(abs(st.x)-.27);
 path*=1.-.24*(1.-smoothstep(.012,.065,grooves))*smoothstep(.03,.24,grit);
 path=mix(path,leaves,mask);
 path*=clamp(.65+1.42*ruts+.83*veins,.65,1.34);
 vec3 stone=mix(vec3(.049,.084,.067),vec3(.44,.55,.31),smoothstep(.02,.31,veins));
 vec3 land=mix(path,stone,vColor.b);
 if (vColor.r>1.5){
 float lava=smoothstep(.24,.57,veins+.3*turf+.2*grit+(vColor.r-2.)*.2);
 land=mix(vec3(.077,.024,.016)+vec3(.68,.27,.12)*grit,vec3(1.35,.17,.004),lava);
 }
 if (vColor.b>1.5)land=path*vec3(1.48,1.56,1.6);
 diffuseColor.rgb=land*vColor.g*.79;
 `
      )
      .replace("#include <color_fragment>", "");
};
export function terrain(s, x, bank) {
  const edge = Math.abs(Math.abs(x) - split(s));
  const verge = T.MathUtils.smoothstep(
    edge + Math.sin(0.36 * s + x) * 0.76,
    0.65,
    4.8
  );
  const shade =
    1.02 +
    0.18 * Math.cos(s * 0.26 + x * 0.37) +
    0.15 * Math.sin(0.63 * x - 0.09 * s) +
    0.06 * Math.cos(s * 0.88 + x);
  return new T.Color().setRGB(
    s >= 1200 && s < 1554 ? 2 + verge : s >= 2300 ? 0 : verge,
    shade *
      (s > 438 && s < 498 ? 0.62 : 1) *
      (1 - Math.min(0.43, bank * 0.041)),
    s >= 2300 ? 2 : Math.min(0.9, bank * 0.13)
  );
}
const leaf = tile(128, 128, (a) => {
  for (let i = 0; i < 78; i++) {
    let t = i / 78,
      y = 125 - 122 * t,
      width = Math.pow(Math.sin(Math.PI * t), 0.55) * 53;
    for (let side of [-1, 1]) {
      let x = 64 + width * side * (0.83 + rng() * 0.16);
      a.fillStyle = ["#427524", "#58892b", "#497720", "#629b34", "#326122"][
        Math.floor(rng() * 5)
      ];
      a.beginPath();
      a.moveTo(64, y + 3);
      a.lineTo(x, y + 15 - 32 * t);
      a.lineTo(x, y + 9 - 32 * t);
      a.lineTo(64, y - 2);
      a.fill();
    }
  }
  a.strokeStyle = "#91aa47";
  a.lineWidth = 3;
  a.beginPath();
  a.moveTo(64, 127);
  a.lineTo(64, 4);
  a.stroke();
});
export const foliage = new T.MeshBasicMaterial({
  map: leaf,
  alphaTest: 0.42,
  side: T.DoubleSide,
  vertexColors: true,
});
export function palm(parts, p, size, count) {
  for (let i = 0; i < count; i++) {
    let length = size * (0.72 + 0.48 * rng()),
      lift = rng() * 1.23 - 0.13;
    let g = new T.PlaneGeometry(length * 0.48, length, 1, 6),
      v = g.attributes.position,
      c = [];
    for (let j = 0; j < v.count; j++) {
      let t = g.attributes.uv.getY(j);
      v.setXYZ(
        j,
        v.getX(j),
        length * t * (lift + 0.45 - 0.89 * t),
        -length * t
      );
      let k = (0.35 + t * 0.84) * (0.72 + rng() * 0.5);
      c.push(k, k, k);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    parts.push(g.rotateY(i * 2.4 + rng() * 0.2).translate(...p));
  }
}
export function banner(text, red) {
  const m = tile(256, 64, (a, w, h) => {
    a.fillStyle = red ? "#ac1a0d" : "#acbfd2";
    a.fillRect(0, 0, w, h);
    a.fillStyle = red ? "#ffdf84" : "#165c95";
    a.font = "italic 1000 36px Arial";
    a.textAlign = "center";
    a.fillText(text, 128, 42, 228);
  });
  return new T.MeshBasicMaterial({ map: m, side: T.DoubleSide });
}
export const shadow = tile(64, 64, (a) => {
  a.filter = "blur(1.25px)";
  a.fillStyle = a.strokeStyle = "#141b20";
  a.lineWidth = 3;
  for (let y of [14, 50]) {
    a.beginPath();
    a.ellipse(39, y, 4.2, 11, -0.14, 0, 7);
    a.stroke();
  }
  a.beginPath();
  a.moveTo(40, 54);
  a.lineTo(34, 31);
  a.lineTo(39, 10);
  a.moveTo(34, 31);
  a.lineTo(16, 26);
  a.moveTo(26, 35);
  a.lineTo(19, 15);
  a.lineTo(40, 19);
  a.stroke();
  a.beginPath();
  a.ellipse(21, 29, 8, 11, -0.55, 0, 7);
  a.fill();
  a.beginPath();
  a.arc(13, 21, 5, 0, 7);
  a.fill();
});
export const puff = tile(64, 64, (a) => {
  let g = a.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, "white");
  g.addColorStop(1, "#ffffff00");
  a.fillStyle = g;
  a.fillRect(0, 0, 64, 64);
});
export function kit(o, i) {
  // Use bind-space coordinates to move the print with the skinned jersey.
  const kitColors = [
    0xf16a19, 0x765ad7, 0x26e6c6, 0xb7dc22, 0xff5588, 0x2091e1, 0xf6de22,
    0xfa3726, 0x76be53, 0xad6edb,
  ];
  const mat = new T.MeshLambertMaterial({ map: o.material.map });
  mat.onBeforeCompile = (s) => {
    s.uniforms.team = { value: new T.Color(kitColors[i]) };
    s.vertexShader =
      "varying vec3 rest;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nrest=position;"
      );
    s.fragmentShader =
      "varying vec3 rest; uniform vec3 team;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        `
 #include <map_fragment>
 vec3 p=rest;float x=abs(p.x);float y=p.y;
 float shade=clamp(dot(diffuseColor.rgb,vec3(.37,.45,.18))*2.2+.37,.34,1.1);
 if(y>.081&&y<.786&&x<.423){
 float stripe=abs(x-(.093+.084*smoothstep(.07,.52,y)));
 vec3 shirt=mix(vec3(.012,.017,.025),team,team.b>.12?.77:step(.151,x)*.58);
 if(stripe<.047||y<.085||x>.31)shirt=team;
 if(stripe<.013||abs(y-.55)<.012||abs(y-.13)<.011)shirt=vec3(.98,.91,.72);
 if(x<.078&&y>.28&&y<.49){
 shirt=vec3(.02);
 if(abs(y-.46)<.011 || abs(y-.32)<.009 || abs(x-.054)<.008 || (y>.365&&y<.41&&x<.037))shirt=vec3(.83,.84,.69);
 }
 diffuseColor.rgb=shirt*shade;
 }else if(y>.839){diffuseColor.rgb=mix(team,vec3(.92),step(.7,cos(122.*p.x+12.*p.z)))*shade;}
 else if(y>-.26&&y<.081&&x<.23)diffuseColor.rgb=mix(vec3(.024,.043,.088),vec3(.85,.76,.53),step(.49,team.b)*step(team.r,.28)*step(team.g,.18))*shade;
 `
      );
  };
  o.material = mat;
}
// A field-weighted resolve in display space. Keep the two 224-line fields stable.
export function display(renderer) {
  const buffer = new T.WebGLRenderTarget(512, 448, { samples: 0 });
  const output = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const shader = new T.ShaderMaterial({
    uniforms: {
      picture: { value: buffer.texture },
      heat: { value: 0 },
      clock: { value: 0 },
      speed: { value: 0 },
    },
    vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `uniform sampler2D picture;uniform float heat,clock,speed;varying vec2 coord;
 void main(){
 vec2 uv=coord,px=1./vec2(512.,448.);
 uv.x+=heat*.0018*sin(uv.y*88.+clock*8.)*sin(clock*3.+uv.x*13.);
 vec3 col=texture2D(picture,uv).rgb*.64;
 col+=(texture2D(picture,uv+vec2(0.,px.y)).rgb+texture2D(picture,uv-vec2(0.,px.y)).rgb)*.14;
 col+=(texture2D(picture,uv+vec2(px.x,0.)).rgb+texture2D(picture,uv-vec2(px.x,0.)).rgb)*.04;
 vec2 delta=uv-.5;
 col=mix(col,texture2D(picture,uv-delta*.012).rgb,speed*dot(delta,delta)*.36);
 col=pow(max(col,vec3(0.)),vec3(1.045))*vec3(.98,.996,1.02)+.005;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  });
  output.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
  const render = (scene, cam, t, cave, speed) => {
    if (renderer.domElement.style.imageRendering === "pixelated") {
      renderer.render(scene, cam);
      return;
    }
    shader.uniforms.clock.value = t;
    shader.uniforms.heat.value = +cave;
    shader.uniforms.speed.value = speed / 27;
    renderer.setRenderTarget(buffer);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(output, lens);
  };
  render.scale = factor => buffer.setSize(Math.round(512*factor),Math.round(448*factor));
  return render;
}
