import { readFileSync } from 'node:fs';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { Box3, Vector3, Mesh } from 'three';
const names=['headphones','speaker','watch','phone','laptop','mouse','keyboard','camera'];
for(const name of names){
  const read=ext=>readFileSync(new URL(`../public/models/${name}.${ext}`,import.meta.url),'utf8');
  const materials=new MTLLoader().parse(read('mtl'),'');materials.preload();
  const model=new OBJLoader().setMaterials(materials).parse(read('obj'));
  let meshes=0, triangles=0, missing=0;
  model.traverse(child=>{if(child instanceof Mesh){meshes++;triangles+=child.geometry.attributes.position.count/3;for(const mat of Array.isArray(child.material)?child.material:[child.material])if(!materials.materials[mat.name])missing++;}});
  const size=new Box3().setFromObject(model).getSize(new Vector3());
  if(!meshes||!triangles||missing||!size.toArray().every(Number.isFinite)||size.length()<=0)throw new Error(`Invalid model: ${name}`);
  console.log(`${name}: ${meshes} meshes, ${triangles} triangles, materials OK`);
}
