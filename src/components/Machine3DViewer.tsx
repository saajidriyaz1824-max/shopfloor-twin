import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, Center } from "@react-three/drei";

interface ModelProps {
  url: string;
}

const MachineModel: React.FC<ModelProps> = ({ url }) => {
  const { scene } = useGLTF(url);
  return (
    <Center>
      <primitive object={scene} scale={1.2} />
    </Center>
  );
};

interface Machine3DViewerProps {
  modelUrl: string;
  title: string;
}

export const Machine3DViewer: React.FC<Machine3DViewerProps> = ({
  modelUrl,
  title,
}) => {
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
      <div className="absolute left-3 top-3 z-10 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur">
        3D View: {title}
      </div>
      <Canvas camera={{ position: [4, 3, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1.2} />
        <Suspense fallback={null}>
          <MachineModel url={modelUrl} />
          <Environment preset="warehouse" />
        </Suspense>
        <OrbitControls enableDamping />
      </Canvas>
    </div>
  );
};