import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// Beide modellen gebruiken meters, met hun neus langs +X en banden op Y=0.
export async function maakVoertuigen() {
  const lader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const voertuigen = await Promise.all([
    lader.loadAsync("/warehouse/autos/roadster.glb"),
    lader.loadAsync("/warehouse/autos/tiger.glb"),
  ]);
  return voertuigen.map(({ scene }) => {
    scene.traverse((deel) => {
      if (!deel.isMesh) return;
      deel.material.depthWrite = !deel.material.transparent;
      deel.castShadow = !deel.material.transparent;
      deel.receiveShadow = true;
    });
    return scene;
  });
}
