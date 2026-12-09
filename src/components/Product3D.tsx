import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type ColorVariant = 'graphite' | 'sand' | 'mint';

export default function Product3D({ colorVariant = 'graphite' }: { colorVariant?: ColorVariant }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState('Загружаем 3D-модель…');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(2.7, 1.65, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xe5fff8, 0x20252b, 2.0));
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
    keyLight.position.set(3.5, 5, 4);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x83d9ca, 2.0);
    fillLight.position.set(-4, 1.5, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x7d8cff, 2.2);
    rimLight.position.set(1.5, 3, -4);
    scene.add(rimLight);

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.18, 0.075, 96),
      new THREE.MeshStandardMaterial({ color: 0x1c2527, metalness: 0.72, roughness: 0.28 }),
    );
    platform.position.y = -0.94;
    platform.receiveShadow = true;
    scene.add(platform);

    const platformLine = new THREE.Mesh(
      new THREE.TorusGeometry(1.11, 0.012, 10, 120),
      new THREE.MeshStandardMaterial({ color: 0x7de5d0, emissive: 0x174d46, metalness: 0.7, roughness: 0.25 }),
    );
    platformLine.rotation.x = Math.PI / 2;
    platformLine.position.y = -0.89;
    scene.add(platformLine);

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 2.5;
    controls.maxDistance = 7;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = 2.15;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;
    controls.target.set(0, 0.05, 0);
    controls.update();

    const mtlLoader = new MTLLoader();
    mtlLoader.setPath('/models/');
    mtlLoader.load(
      'headphones.mtl',
      (materials) => {
        const palette: Record<ColorVariant, Record<string, string>> = {
          graphite: {},
          sand: { matte_black: '#8b7963', soft_cushion: '#c1b19b', inner_graphite: '#39332d' },
          mint: { matte_black: '#285047', soft_cushion: '#7da99d', inner_graphite: '#172c29' },
        };
        Object.entries(palette[colorVariant]).forEach(([name, color]) => {
          const material = materials.materials[name];
          if (material instanceof THREE.MeshPhongMaterial) material.color.set(color);
        });
        materials.preload();
        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        objLoader.setPath('/models/');
        objLoader.load(
          'headphones.obj',
          (object) => {
            const bounds = new THREE.Box3().setFromObject(object);
            const size = bounds.getSize(new THREE.Vector3());
            const center = bounds.getCenter(new THREE.Vector3());
            const maxDimension = Math.max(size.x, size.y, size.z) || 1;
            const scale = 1.72 / maxDimension;
            object.scale.setScalar(scale);
            object.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
            object.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                const materialsArray = Array.isArray(child.material) ? child.material : [child.material];
                materialsArray.forEach((material) => {
                  if (material instanceof THREE.MeshPhongMaterial || material instanceof THREE.MeshStandardMaterial) {
                    material.side = THREE.DoubleSide;
                    material.needsUpdate = true;
                  }
                });
              }
            });
            scene.add(object);
            setStatus('3D-модель готова');
          },
          undefined,
          () => setStatus('Не удалось загрузить OBJ-модель. Проверьте файлы в public/models.'),
        );
      },
      undefined,
      () => setStatus('Не удалось загрузить MTL-материалы.'),
    );

    const resize = () => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      controls.dispose();
      controlsRef.current = null;
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          mats.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
    };
  }, [colorVariant]);

  return (
    <div className="viewer-shell">
      <div className="viewer-topline">
        <span className="viewer-pill"><span className="live-dot" /> INTERACTIVE 3D</span>
        <span className="viewer-status">{status}</span>
      </div>
      <div className="viewer-canvas" ref={mountRef} aria-label="Интерактивная 3D-модель наушников" />
      <div className="viewer-bottomline">
        <span><span className="mouse-icon">↔</span> Перетаскивайте, чтобы вращать</span>
        <span>Колесо мыши — масштаб</span>
        <button className="reset-view" type="button" onClick={() => controlsRef.current?.reset()}>Сбросить вид ↗</button>
      </div>
    </div>
  );
}