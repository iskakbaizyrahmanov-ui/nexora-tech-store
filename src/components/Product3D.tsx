import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ColorVariant, ModelName } from '../products';

function disposeObject(object: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  object.traverse(child => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      (Array.isArray(child.material) ? child.material : [child.material]).forEach(m => materials.add(m));
    }
  });
  materials.forEach(m => m.dispose());
}
const palette: Record<ColorVariant, string> = {graphite:'#424f54',sand:'#baa283',mint:'#65b29f'};

export default function Product3D({ model, productName, colorVariant }: {model: ModelName; productName: string; colorVariant: ColorVariant}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const originalColors = useRef(new Map<THREE.MeshPhongMaterial, THREE.Color>());
  const colorRef = useRef(colorVariant);
  const [status, setStatus] = useState('Загружаем 3D-модель…');
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const rotateRef = useRef(true);

  function applyColor() {
    for (const [material, initial] of originalColors.current) {
      material.color.copy(initial);
      if (colorRef.current !== 'graphite') material.color.set(palette[colorRef.current]);
    }
  }
  useEffect(() => { colorRef.current = colorVariant; applyColor(); }, [colorVariant]);
  useEffect(() => { rotateRef.current = autoRotate; if (controlsRef.current) controlsRef.current.autoRotate = autoRotate; }, [autoRotate]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let active = true;
    setError(false);
    setStatus('Загружаем 3D-модель…');
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({antialias:true, alpha:true}); }
    catch { setStatus('WebGL недоступен'); setError(true); return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
    camera.position.set(2.6, 1.7, 3.6);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setClearColor(0,0);
    mount.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xe5fff8,0x52636b,2.3));
    scene.add(new THREE.AmbientLight(0xffffff,1.05));
    for (const [color, intensity, x,y,z] of [[0xffffff,3.0,3.5,5,4],[0x83d9ca,1.65,-4,1.5,2.5],[0x9daaff,2.0,1.5,3,-4]]) {
      const light = new THREE.DirectionalLight(color,intensity); light.position.set(x,y,z); scene.add(light);
    }
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(1.26,1.3,.075,80),new THREE.MeshStandardMaterial({color:0x263936,metalness:.35,roughness:.4}));
    platform.position.y = -.94; scene.add(platform);
    const line = new THREE.Mesh(new THREE.TorusGeometry(1.25,.012,10,100),new THREE.MeshStandardMaterial({color:0x7de5d0,emissive:0x174d46}));
    line.rotation.x = Math.PI/2; line.position.y = -.893; scene.add(line);
    const controls = new OrbitControls(camera,renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true; controls.enablePan = false;
    controls.minDistance = 2.35; controls.maxDistance = 8;
    controls.minPolarAngle = .22; controls.maxPolarAngle = 2.05;
    controls.autoRotate = rotateRef.current; controls.autoRotateSpeed = .7;
    controls.target.set(0,-.08,0); controls.update(); controls.saveState();
    const path = `${import.meta.env.BASE_URL}models/`;
    const mtlLoader = new MTLLoader().setPath(path).setResourcePath(path);
    const objLoader = new OBJLoader().setPath(path);
    const fail = () => { if(active){setStatus('Не удалось загрузить модель');setError(true);} };
    let loadedMaterials: ReturnType<MTLLoader['parse']> | undefined;
    const loadObj = (withMaterials: boolean) => {
      objLoader.load(`${model}.obj`, object => {
        if(!active){disposeObject(object);return;}
        const bounds = new THREE.Box3().setFromObject(object);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const largest = Math.max(size.x,size.y,size.z);
        if(!Number.isFinite(largest) || largest<=0){disposeObject(object);fail();return;}
        const scale = 1.78/largest;
        object.scale.setScalar(scale);
        object.position.set(-center.x*scale,-.87-bounds.min.y*scale,-center.z*scale);
        object.traverse(child=>{
          if(child instanceof THREE.Mesh){
            const mats = Array.isArray(child.material)?child.material:[child.material];
            mats.forEach(material=>{
              material.side=THREE.DoubleSide;
              if(material instanceof THREE.MeshPhongMaterial && ['body','matte_black'].includes(material.name)) originalColors.current.set(material,material.color.clone());
            });
          }
        });
        applyColor(); scene.add(object);
        setStatus(withMaterials?'3D-модель готова':'3D-модель готова (без MTL)');
      },undefined,fail);
    };
    mtlLoader.load(`${model}.mtl`, materials=>{
      if(!active)return;
      loadedMaterials = materials;
      materials.preload(); objLoader.setMaterials(materials); loadObj(true);
    },undefined,()=>{if(active)loadObj(false);});
    const resize=()=>{
      const width=Math.max(mount.clientWidth,1),height=Math.max(mount.clientHeight,1);
      camera.aspect=width/height; camera.updateProjectionMatrix(); renderer.setSize(width,height,false);
    };
    const observer=new ResizeObserver(resize);observer.observe(mount);resize();
    let frame=0;
    const animate=()=>{frame=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);};
    animate();
    return ()=>{
      active=false;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();controlsRef.current=null;
      disposeObject(scene); if(loadedMaterials)Object.values(loadedMaterials.materials).forEach(m=>m.dispose());
      originalColors.current.clear();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    };
  },[model,retry]);

  return <div className="viewer-shell">
    <div className="viewer-topline"><span className="viewer-pill"><span className="live-dot"/> INTERACTIVE 3D</span><span className="viewer-status" role="status">{status}</span></div>
    <div className="viewer-canvas" ref={mountRef} aria-label={`Интерактивная 3D-модель ${productName}`}>
      {error && <div className="viewer-error"><img src={`${import.meta.env.BASE_URL}images/${model}.png`} alt={productName}/><span>3D недоступно. Проверьте поддержку WebGL и наличие файлов модели.</span><button type="button" onClick={()=>setRetry(n=>n+1)}>Повторить загрузку</button></div>}
    </div>
    <div className="viewer-bottomline"><span>↔ Перетаскивайте, чтобы вращать</span><span>Колесо / жест — масштаб</span><button type="button" className="reset-view" onClick={()=>setAutoRotate(v=>!v)}>{autoRotate?'Пауза':'Вращать'}</button><button type="button" className="reset-view" onClick={()=>controlsRef.current?.reset()}>Сбросить вид ↗</button></div>
  </div>;
}
