import * as THREE from "https://esm.run/three";
export function initScene(canvas){
  if(!canvas)return;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,0,8);
  scene.add(new THREE.AmbientLight(0x9bdfff,1.7));
  const cyan=new THREE.PointLight(0x36eaff,25,15);cyan.position.set(-2,2,4);scene.add(cyan);
  const violet=new THREE.PointLight(0x9d76ff,22,15);violet.position.set(2,-1,3);scene.add(violet);
  const orb=new THREE.Group();scene.add(orb);
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1.32,64,64),new THREE.MeshPhysicalMaterial({color:0x123c61,metalness:.45,roughness:.18,transparent:true,opacity:.38,transmission:.38,clearcoat:1}));
  orb.add(sphere);
  const wire=new THREE.Mesh(new THREE.SphereGeometry(1.38,32,32),new THREE.MeshBasicMaterial({color:0x53eaff,wireframe:true,transparent:true,opacity:.16}));orb.add(wire);
  for(let i=0;i<3;i++){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.62+i*.12,.018,8,150),new THREE.MeshBasicMaterial({color:[0x69efff,0xa58cff,0xffffff][i],transparent:true,opacity:.9}));
    ring.rotation.set(.7+i*.45,.3+i*.6,.4);orb.add(ring);
  }
  // Rostro holográfico abstracto, no una persona real.
  const face=new THREE.Group();orb.add(face);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.48,32,32),new THREE.MeshStandardMaterial({color:0x9befff,emissive:0x1a8db5,emissiveIntensity:1.4,metalness:.35,roughness:.25,transparent:true,opacity:.88}));
  head.scale.set(.78,1.05,.55);head.position.y=.12;face.add(head);
  const visor=new THREE.Mesh(new THREE.TorusGeometry(.39,.025,8,60),new THREE.MeshBasicMaterial({color:0xc5fbff}));visor.position.set(0,.18,.36);face.add(visor);
  const eyeMat=new THREE.MeshBasicMaterial({color:0x071b32});
  for(const x of [-.17,.17]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,12,12),eyeMat);eye.position.set(x,.18,.44);face.add(eye);}
  const shoulders=new THREE.Mesh(new THREE.TorusGeometry(.48,.13,12,48,Math.PI),new THREE.MeshStandardMaterial({color:0x64dfff,emissive:0x167caa,emissiveIntensity:1.2,transparent:true,opacity:.75}));shoulders.position.y=-.48;shoulders.rotation.z=Math.PI;face.add(shoulders);
  // Biblia abierta, construida con geometría sencilla.
  const bible=new THREE.Group();scene.add(bible);bible.position.set(1.65,-1.18,.1);bible.rotation.set(-.25,-.35,-.12);
  const gold=new THREE.MeshStandardMaterial({color:0xd9b66e,metalness:.72,roughness:.3});
  const cover=new THREE.Mesh(new THREE.BoxGeometry(.95,.11,.62),gold);cover.position.y=-.04;bible.add(cover);
  const pageMat=new THREE.MeshStandardMaterial({color:0xf6e8c5,roughness:.8,side:THREE.DoubleSide});
  const left=new THREE.Mesh(new THREE.BoxGeometry(.44,.025,.57),pageMat);left.position.set(-.23,.04,0);left.rotation.z=.04;bible.add(left);
  const right=new THREE.Mesh(new THREE.BoxGeometry(.44,.025,.57),pageMat);right.position.set(.23,.04,0);right.rotation.z=-.04;bible.add(right);
  const spine=new THREE.Mesh(new THREE.BoxGeometry(.035,.06,.59),gold);spine.position.y=.02;bible.add(spine);
  const linesMat=new THREE.MeshBasicMaterial({color:0x9c8052,transparent:true,opacity:.6});
  for(let p of [-1,1])for(let i=0;i<5;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(.27,.003,.006),linesMat);line.position.set(p*.23,.058,(i-2)*.075);bible.add(line);}
  const stars=new THREE.Group();scene.add(stars);
  for(let i=0;i<70;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.018,6,6),new THREE.MeshBasicMaterial({color:i%2?0x70eaff:0xb29cff,transparent:true,opacity:.7}));dot.position.set((Math.random()-.5)*7,(Math.random()-.5)*4.5,(Math.random()-.5)*2);stars.add(dot);}
  function resize(){const w=canvas.clientWidth||500,h=canvas.clientHeight||350;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const clock=new THREE.Clock();
  function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();orb.rotation.y=t*.16;orb.rotation.x=Math.sin(t*.35)*.08;orb.position.y=Math.sin(t*.8)*.08;bible.position.y=-1.18+Math.sin(t*1.1+.8)*.12;bible.rotation.y=-.35+Math.sin(t*.45)*.18;stars.rotation.y=t*.012;renderer.render(scene,camera);}
  animate();
}
