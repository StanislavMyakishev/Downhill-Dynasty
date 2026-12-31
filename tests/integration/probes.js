// Functions are appended to Playwright responses in the browser only.
export function viewProbe() {
  window.fit=(state)=>{
    const g=window.m5Game();
    Object.assign(g.riders[0],{s:110,x:0,v:16},state);
    draw(g,0,false);
    const {lean,b,r}=riders[0];
    lean.updateWorldMatrix(true,true);
    let seat=-Infinity,body=Infinity;
    for(const root of [b.getObjectByName("body"),r])root.traverse(m=>{
      if(!m.isMesh)return;
      if(m.isSkinnedMesh)m.skeleton.update();
      const p=V();
      const matrix=lean.matrixWorld.clone().invert().multiply(m.matrixWorld);
      for(let j=0;j<m.geometry.attributes.position.count;j++){
        m.getVertexPosition(j,p).applyMatrix4(matrix);
        if(Math.abs(p.x)<.045&&p.z>-.24&&p.z<-.14&&p.y>.6){
          if(root===r)body=Math.min(body,p.y);
          else seat=Math.max(seat,p.y);
        }
      }
    });
    return {seat,clearance:body-seat};
  };

  window.inspectRoute = (r, blocked) => {
    const center = place(r.s, r.x, deck(r.s, r.x) + r.h + 1);
    const exit = place(r.s + 3, r.x, deck(r.s + 3, r.x) + 0.85);
    const solids = scene.children.filter(
      (m) =>
        m.visible &&
        m.isMesh &&
        [wall, concrete, soil, cliff, solid, sea.material].includes(m.material),
    );
    if (sea.visible && r.finish && sea.position.y >= center.y - 1) {
      throw new Error("finish lane submerged at " + r.s);
    }
    if (blocked) {
      const slab = new T.Mesh(new T.BoxGeometry(1, 1, 1));
      slab.position.lerpVectors(camera.position, exit, 0.5);
      slab.updateMatrixWorld();
      solids.push(slab);
    }
    function visible(pt) {
      const ndc = pt.clone().project(camera),
        delta = pt.clone().sub(camera.position);
      const ray = new T.Raycaster(
        camera.position,
        delta.clone().normalize(),
        0.07,
        delta.length() - 0.05,
      );
      return (
        Math.max(Math.abs(ndc.x), Math.abs(ndc.y), Math.abs(ndc.z)) < 1 &&
        !ray.intersectObjects(solids, false).length
      );
    }
    return { rider: visible(center), exit: visible(exit) };
  };
}
export function gameProbe() {
  window.m5Game=()=>{const g=race("solo",1,2400);g.t=2;g.riders.length=1;return g};
  window.m5Frame=(state,name,i,capture)=>{
    let wipeout=false;
    const original=ctx.fillText;
    ctx.fillText=function(text,...args){
      if(String(text).includes("WIPEOUT"))wipeout=true;
      return original.call(this,text,...args);
    };
    const {route}=window.paint(state,{render:true});
    ctx.fillText=original;
    const r=state.riders[0];
    out.fillStyle="#101b2c";out.fillRect(0,420,600,30);
    out.fillStyle="#ffbf43";out.font="bold 16px Arial";
    out.fillText(name,12,440);
    out.fillStyle="white";
    out.fillText((r.wreck[0]?.kind || (r.wing?"flight":"riding")).toUpperCase()+"   /   "+r.s.toFixed(1)+" m   /   tick "+(i+1),235,440);
    return {route,wipeout,data:capture?picture.toDataURL("image/jpeg",.94).split(",")[1]:null};
  };

  const picture = document.createElement("canvas");
  picture.width = 600;
  picture.height = 450;
  const out = picture.getContext("2d");
  window.readControls = (x, y) => controls({ axes: [x, y], buttons: [] });
  window.paint = (state, options) => {
    g = state;
    id = 0;
    menu.hidden = true;
    const r = g.riders[0];
    if (!voiceMuted()) toggleVoice();
    const shot = g.shots.find((s) => s.to === 0);
    if (options.render) draw(g, 0, false);
    hud();
    function yellow() {
      const p = ctx.getImageData(240, 26, 120, 26).data;
      let count = 0;
      for (let i = 0; i < p.length; i += 4)
        if (
          p[i] > 235 &&
          p[i + 1] > 175 &&
          p[i + 1] < 235 &&
          p[i + 2] < 135 &&
          p[i + 3] > 180
        )
          count++;
      return count > 12;
    }
    const visible = yellow();
    const pixels = ctx.getImageData(472, 282, 128, 14).data;
    let gold = 0;
    for (let i = 0; i < pixels.length; i += 4)
      if (pixels[i] > 218 && pixels[i + 1] > 180 && pixels[i + 2] < 130) gold++;
    const ready = gold > 20;
    let data, route;
    if (options.render) {
      route = window.inspectRoute({ ...r, s: r.s + r.roll }, options.blocked);
      out.drawImage($("world"), 0, 0, 600, 450);
      out.drawImage($("hud"), 0, 0, 600, 450);
      if (options.capture)
        data = picture.toDataURL("image/jpeg", 0.91).split(",")[1];
    }
    let bystander = false;
    if (shot) {
      id = 4;
      hud();
      bystander = yellow();
      id = 0;
      hud();
    }
    return { ready, visible, bystander, route, data, muted: voiceMuted() };
  };
}
