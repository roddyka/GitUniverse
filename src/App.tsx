/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Stars, 
  Text, 
  Float, 
  PerspectiveCamera, 
  Environment,
  BakeShadows,
  Sparkles,
  Trail,
  Line,
  Stats
} from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Rocket, Info, Github, Users, Star as StarIcon, GitFork, X, Crosshair, Loader2, Compass, MousePointer2, Move } from 'lucide-react';
import axios from 'axios';

// --- Types ---

interface PlanetData {
  id: number;
  name: string;
  full_name: string;
  description: string;
  stars: number;
  forks: number;
  language: string;
  owner: string;
  url: string;
  population: number;
  position: [number, number, number];
  orbitRadius?: number;
  orbitSpeed?: number;
  orbitOffset?: number;
}

interface SystemData {
  owner: string;
  planets: PlanetData[];
  position: [number, number, number];
  totalStars: number;
}

// --- Components ---

const Planet = ({ data, onHover, onClick, highlight }: { 
  data: PlanetData; 
  onHover: (data: PlanetData | null) => void;
  onClick: (data: PlanetData) => void;
  highlight: boolean;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  const size = Math.max(0.6, Math.log10(data.population + 1) * 1.2) * (highlight ? 1.2 : 1);
  const orbitRadius = data.orbitRadius || 10;
  const orbitSpeed = data.orbitSpeed || 0.001;
  const orbitOffset = data.orbitOffset || 0;

  const color = useMemo(() => {
    const colors = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#ffffff'];
    const charSum = data.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[charSum % colors.length];
  }, [data.name]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * orbitSpeed + orbitOffset;
    if (groupRef.current) {
      groupRef.current.position.x = Math.cos(t) * orbitRadius;
      groupRef.current.position.z = Math.sin(t) * orbitRadius;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh 
          ref={meshRef}
          onPointerOver={(e) => { 
            e.stopPropagation(); 
            onHover(data); 
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => { 
            onHover(null);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => { e.stopPropagation(); onClick(data); }}
        >
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial 
            color={color} 
            emissive={highlight ? '#ffffff' : color}
            emissiveIntensity={highlight ? 0.5 : 0.8}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        <Text
          position={[0, size + 1, 0]}
          fontSize={size * 0.4}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.05}
          outlineColor="#000000"
        >
          {data.name}
        </Text>
      </Float>
    </group>
  );
};

const SolarSystem = ({ system, onHover, onClick, selectedLanguage }: { 
  system: SystemData; 
  onHover: (data: PlanetData | null) => void;
  onClick: (data: PlanetData) => void;
  selectedLanguage: string | null;
}) => {
  console.log(`SolarSystem mounting: ${system.owner}`);
  const sunSize = Math.max(5, Math.log10(system.totalStars + 10) * 4);

  const handleSunClick = (e: any) => {
    e.stopPropagation();
    // Create a virtual planet data for the sun/owner
    const sunData: PlanetData = {
      id: -Math.abs(system.owner.split('').reduce((a, b) => a + b.charCodeAt(0), 0)),
      name: system.owner,
      full_name: `${system.owner} (Core)`,
      description: `The central star of the ${system.owner} system. This entity controls ${system.planets.length} planetary bodies and generates ${system.totalStars.toLocaleString()} energy units.`,
      stars: system.totalStars,
      forks: system.planets.reduce((acc, p) => acc + p.forks, 0),
      language: "OWNER",
      owner: system.owner,
      url: `https://github.com/${system.owner}`,
      population: system.planets.reduce((acc, p) => acc + p.population, 0),
      position: system.position
    };
    onClick(sunData);
  };

  const handleSunHover = (hover: boolean) => {
    if (hover) {
      const sunData: PlanetData = {
        id: -1,
        name: system.owner,
        full_name: system.owner,
        description: `Central Star of the ${system.owner} system.`,
        stars: system.totalStars,
        forks: 0,
        language: "STAR",
        owner: system.owner,
        url: "",
        population: 0,
        position: system.position
      };
      onHover(sunData);
    } else {
      onHover(null);
    }
  };
  
  return (
    <group position={system.position}>
      {/* The Sun (User/Owner) */}
      <group 
        onClick={handleSunClick}
        onPointerOver={(e) => { e.stopPropagation(); handleSunHover(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { handleSunHover(false); document.body.style.cursor = 'auto'; }}
      >
        <mesh>
          <sphereGeometry args={[sunSize, 32, 32]} />
          <meshStandardMaterial 
            color="#ffcc00" 
            emissive="#ffaa00" 
            emissiveIntensity={5} 
          />
        </mesh>
        <pointLight intensity={10} distance={200} color="#ffcc00" />
        <Sparkles count={100} scale={sunSize * 2.5} size={3} speed={0.8} color="#ffcc00" />
        <Text
          position={[0, sunSize + 3, 0]}
          fontSize={sunSize * 0.5}
          color="white"
        >
          {system.owner.toUpperCase()}
        </Text>
      </group>

      {/* Orbiting Planets */}
      {system.planets.map((planet, idx) => {
        const orbitRadius = sunSize + 10 + (idx * 8);
        return (
          <group key={planet.id}>
            <Line 
              points={new Array(64).fill(0).map((_, i) => {
                const angle = (i / 64) * Math.PI * 2;
                return [Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius];
              })}
              color="white"
              opacity={0.1}
              transparent
              lineWidth={0.5}
            />
            <Planet 
              data={{
                ...planet,
                orbitRadius,
                orbitSpeed: 0.1 / (idx + 1),
                orbitOffset: idx * 1.5
              }} 
              onHover={onHover}
              onClick={onClick}
              highlight={selectedLanguage ? planet.language === selectedLanguage : false}
            />
          </group>
        );
      })}
    </group>
  );
};

// --- Keyboard Hook ---
const useKeyboard = () => {
  const [keys, setKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.code]: true }));
    const handleUp = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.code]: false }));
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, []);

  return keys;
};

const PilotedShip = ({ active }: { active: boolean }) => {
  const { camera, mouse } = useThree();
  const shipRef = useRef<THREE.Group>(null);
  const keys = useKeyboard();
  const velocity = useRef(new THREE.Vector3());
  const speed = 0.2; // Further reduced for slower movement
  const rotationSpeed = 0.005; // Reduced rotation speed
  const acceleration = 0.01; // Slower acceleration
  const damping = 0.95; // More damping for slower deceleration

  useFrame((state, delta) => {
    if (!active || !shipRef.current) return;

    // Steering: Ship rotates towards mouse position
    // We use the mouse position to apply incremental rotation
    const threshold = 0.05; // Lower threshold for finer control
    if (Math.abs(mouse.x) > threshold) {
      shipRef.current.rotateY(-mouse.x * rotationSpeed);
    }
    if (Math.abs(mouse.y) > threshold) {
      shipRef.current.rotateX(mouse.y * rotationSpeed);
    }

    // Roll effect based on horizontal movement/steering
    const targetRoll = -mouse.x * 0.1; // Reduced roll
    shipRef.current.rotation.z = THREE.MathUtils.lerp(shipRef.current.rotation.z, targetRoll, 0.05);

    // Movement logic with zero-gravity feel
    const moveDir = new THREE.Vector3(
      Number(keys['KeyD'] || false) - Number(keys['KeyA'] || false),
      Number(keys['Space'] || false) - Number(keys['ShiftLeft'] || false),
      Number(keys['KeyS'] || false) - Number(keys['KeyW'] || false)
    );
    
    if (moveDir.length() > 0) {
      moveDir.normalize().multiplyScalar(speed * delta * 60); // Scale by delta for frame rate independence
      velocity.current.add(moveDir);
    } else {
      // Apply damping when no input
      velocity.current.multiplyScalar(damping);
    }

    // Limit max velocity
    if (velocity.current.length() > 2) {
      velocity.current.normalize().multiplyScalar(2);
    }

    shipRef.current.position.add(velocity.current);

    // Camera follow logic (Third Person)
    // Position camera behind and slightly above the ship
    const relativeCameraOffset = new THREE.Vector3(0, 4, 12);
    const cameraOffset = relativeCameraOffset.applyQuaternion(shipRef.current.quaternion);
    const cameraTargetPos = shipRef.current.position.clone().add(cameraOffset);
    
    camera.position.lerp(cameraTargetPos, 0.05); // Smoother camera follow
    
    // Look at a point in front of the ship
    const lookAtOffset = new THREE.Vector3(0, 0, -20).applyQuaternion(shipRef.current.quaternion);
    const lookAtTarget = shipRef.current.position.clone().add(lookAtOffset);
    camera.lookAt(lookAtTarget);
  });

  if (!active) return null;

  return (
    <group ref={shipRef}>
      <pointLight intensity={20} distance={50} color="#00ffff" />
      {/* Ship Body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.8, 3, 8]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} />
      </mesh>
      {/* Wings */}
      <mesh position={[0, 0, 0.5]} rotation={[0, 0, 0]}>
        <boxGeometry args={[4, 0.1, 1]} />
        <meshStandardMaterial color="#0088ff" />
      </mesh>
      {/* Engine Glow */}
      <mesh position={[0, 0, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.5, 0.5, 8]} />
        <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={10} />
      </mesh>
      {/* Cockpit */}
      <mesh position={[0, 0.4, -0.5]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.6} />
      </mesh>
    </group>
  );
};

const StarshipView = ({ selectedPlanet, systems, isPiloting, orbitingSystem }: { 
  selectedPlanet: PlanetData | null; 
  systems: SystemData[];
  isPiloting: boolean;
  orbitingSystem: string | null;
}) => {
  const { camera, controls } = useThree() as any;
  const shipRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (isPiloting) return; // Handled by PilotedShip

    if (shipRef.current) {
      const system = orbitingSystem ? systems.find(s => s.owner === orbitingSystem) : null;
      
      if (system && !selectedPlanet) {
        // Orbit the system
        const time = state.clock.elapsedTime * 0.5;
        const orbitRadius = 40;
        const x = system.position[0] + Math.cos(time) * orbitRadius;
        const z = system.position[2] + Math.sin(time) * orbitRadius;
        const y = system.position[1] + Math.sin(time * 0.5) * 10;
        
        shipRef.current.position.lerp(new THREE.Vector3(x, y, z), 0.05);
        shipRef.current.lookAt(new THREE.Vector3(...system.position));
        shipRef.current.rotateY(Math.PI / 2); // Adjust orientation
      } else {
        // Ship follows camera with a slight delay/offset
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        const targetPos = camera.position.clone().add(direction.multiplyScalar(15));
        shipRef.current.position.lerp(targetPos, 0.1);
        shipRef.current.lookAt(camera.position.clone().add(direction.multiplyScalar(30)));
      }
      shipRef.current.rotation.z += Math.sin(state.clock.elapsedTime) * 0.05;
    }
  });

  // Handle camera jump on selection
  useEffect(() => {
    if (isPiloting) return;
    if (selectedPlanet && controls) {
      const system = systems.find(s => s.owner === selectedPlanet.owner);
      if (system) {
        const idx = system.planets.findIndex(p => p.id === selectedPlanet.id);
        const sunSize = Math.max(5, Math.log10(system.totalStars + 10) * 4);
        
        let targetWorldPos = new THREE.Vector3(...system.position);
        
        if (idx !== -1) {
          // It's a planet
          const orbitRadius = sunSize + 10 + (idx * 8);
          // Just pick a point on the orbit for the camera to look at
          targetWorldPos.x += orbitRadius;
        }

        // Smoothly move controls target
        if (controls.target) {
          // We use a one-time jump or a short animation if we had a tweening library, 
          // but since we want "free movement", let's just set the target.
          controls.target.set(targetWorldPos.x, targetWorldPos.y, targetWorldPos.z);
          camera.position.set(targetWorldPos.x, targetWorldPos.y + 20, targetWorldPos.z + 50);
          controls.update();
        }
      }
    }
  }, [selectedPlanet, systems, camera, controls]);

  return (
    <group ref={shipRef}>
      <pointLight intensity={5} distance={20} color="#00ffff" />
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.3, 1.5, 8]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} />
      </mesh>
      {/* Engine Glow */}
      <mesh position={[0, 0, -1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 0.5, 8]} />
        <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={5} />
      </mesh>
    </group>
  );
};

// --- Main App ---

export default function App() {
  const [planets, setPlanets] = useState<PlanetData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPiloting, setIsPiloting] = useState(false);
  const [orbitingSystem, setOrbitingSystem] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [githubToken, setGithubToken] = useState<string>('');
  const controlsRef = useRef<any>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Group planets into solar systems
  const systems = useMemo(() => {
    const groups: Record<string, PlanetData[]> = {};
    planets.forEach(p => {
      if (!groups[p.owner]) groups[p.owner] = [];
      groups[p.owner].push(p);
    });

    const result = Object.entries(groups).map(([owner, ownerPlanets], idx) => {
      const totalStars = ownerPlanets.reduce((acc, p) => acc + p.stars, 0);
      
      // Position systems in a spiral pattern
      const angle = idx * 0.8;
      const radius = 100 + idx * 60; 
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 40;

      return {
        owner,
        planets: ownerPlanets.sort((a, b) => b.stars - a.stars),
        position: [x, y, z] as [number, number, number],
        totalStars
      };
    }).sort((a, b) => b.totalStars - a.totalStars);

    console.log(`Calculated ${result.length} solar systems`);
    return result;
  }, [planets]);

  // Collect unique languages
  const languages = useMemo(() => {
    const langs = new Set<string>();
    planets.forEach(p => {
      if (p.language) langs.add(p.language);
    });
    return Array.from(langs).sort();
  }, [planets]);

  useEffect(() => {
    fetchPlanets();
  }, []);

  useEffect(() => {
    console.log("App State Update:", { loading, planetCount: planets.length, systemCount: systems.length });
  }, [loading, planets, systems]);

  const fetchPlanets = async () => {
    setLoading(true);
    try {
      console.log("Fetching planets...");
      const res = await axios.get('/api/planets');
      const data = res.data;
      console.log(`Fetched ${data.length} planets`);
      setPlanets(data);
      
      // Auto-seed if universe is empty
      if (data.length === 0) {
        console.log("Universe empty, auto-seeding...");
        await handleSeed();
      }
    } catch (err: any) {
      console.error("Fetch error:", err.message);
      setError("Failed to connect to the universe database.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`/api/github/user/${searchQuery}`, {
        headers: githubToken ? { 'Authorization': `token ${githubToken}` } : {}
      });
      const newRepos = res.data;
      
      if (newRepos.length === 0) {
        setError("No repositories found for this user.");
        setLoading(false);
        return;
      }

      for (const repo of newRepos) {
        await axios.post('/api/planets', repo);
      }
      
      await fetchPlanets();
      setSearchQuery('');
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch from GitHub.");
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    try {
      const res = await axios.post('/api/seed', {}, {
        headers: githubToken ? { 'Authorization': `token ${githubToken}` } : {}
      });
      if (res.data.added > 0) {
        await fetchPlanets();
        setError(`Universe expanded! Added ${res.data.added} new planets.`);
        setTimeout(() => setError(null), 5000);
      } else {
        setError("No new planets added. Universe might be at maximum capacity.");
        setTimeout(() => setError(null), 5000);
      }
    } catch (err: any) {
      console.error("Seed failed:", err.message);
      setError("Failed to expand universe: " + (err.response?.data?.error || err.message));
      setTimeout(() => setError(null), 5000);
    }
  };

  const resetCamera = () => {
    setSelectedPlanet(null);
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const teleportToCore = () => {
    setSelectedPlanet(null);
    if (controlsRef.current && cameraRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      cameraRef.current.position.set(0, 100, 200);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative w-full h-screen bg-[#000000] overflow-hidden font-sans text-white">
      {/* 3D Scene */}
      <Canvas 
        shadows 
        dpr={[1, 2]} 
        camera={{ position: [0, 500, 1000], fov: 50, near: 0.1, far: 20000 }}
        onCreated={({ camera }) => {
          cameraRef.current = camera as THREE.PerspectiveCamera;
          console.log("Canvas Created and Ready");
        }}
        style={{ 
          background: '#000000', 
          width: '100vw', 
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 0
        }}
      >
        <Stats />
        {!isPiloting && (
          <OrbitControls 
            ref={controlsRef}
            enableDamping 
            dampingFactor={0.05} 
            rotateSpeed={0.5}
            maxDistance={10000}
            minDistance={1}
            makeDefault
          />
        )}
        {isPiloting && null}
        
        <ambientLight intensity={1} />
        <pointLight position={[0, 0, 0]} intensity={5} color="#ffffff" />
        <directionalLight position={[1000, 1000, 1000]} intensity={2} />
        {/* <axesHelper args={[1000]} /> */}
        {/* <gridHelper args={[10000, 100, 0x444444, 0x222222]} position={[0, -500, 0]} /> */}

        {/* Galactic Core - Hidden */}
        {/* <group>
          <mesh>
            <sphereGeometry args={[40, 64, 64]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={10} />
          </mesh>
          <Sparkles count={500} scale={150} size={10} speed={2} color="#ffffff" />
        </group> */}

        {systems.map((system) => (
          <SolarSystem 
            key={system.owner} 
            system={system} 
            onHover={setHoveredPlanet}
            onClick={setSelectedPlanet}
            selectedLanguage={selectedLanguage}
          />
        ))}

        <Suspense fallback={<mesh><boxGeometry args={[100, 100, 100]} /><meshStandardMaterial color="red" /></mesh>}>
          <Stars radius={1200} depth={400} count={80000} factor={25} saturation={0.5} fade speed={1} />
          
          {/* <Text
            position={[0, 60, 0]}
            fontSize={20}
            color="white"
          >
            GALACTIC CORE
          </Text> */}

          <StarshipView 
            selectedPlanet={selectedPlanet} 
            systems={systems} 
            isPiloting={isPiloting} 
            orbitingSystem={orbitingSystem}
          />
          <PilotedShip active={isPiloting} />
        </Suspense>
      </Canvas>

      {/* Loading Overlay */}
      {loading && planets.length === 0 && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md">
          <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
          <p className="text-indigo-400 font-black text-xl animate-pulse uppercase tracking-[0.5em]">Constructing Galaxy...</p>
        </div>
      )}

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col">
        {/* Top Bar */}
        <div className="p-8 flex justify-between items-start pointer-events-auto">
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-600 rounded-2xl shadow-[0_0_30px_rgba(79,70,229,0.5)]">
                <Rocket className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tighter italic uppercase leading-none">GitGalaxy</h1>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] text-white/50 font-black uppercase tracking-[0.2em]">
                    {systems.length} Solar Systems | {planets.length} Planets
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col items-end gap-4">
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="w-96 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl"
            >
              <form onSubmit={handleSearch} className="relative mb-4">
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Scan for new Solar Systems..."
                  className="w-full bg-black/60 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-white/40"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                <button 
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-500 p-2 rounded-xl transition-all disabled:opacity-50 shadow-lg"
                >
                  <Compass className="w-5 h-5" />
                </button>
              </form>
              <select
                value={selectedLanguage || ''}
                onChange={(e) => setSelectedLanguage(e.target.value || null)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl py-2 px-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              >
                <option value="">All Languages</option>
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="GitHub Token (optional, for higher limits)"
                className="w-full bg-black/60 border border-white/10 rounded-2xl py-2 px-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-white/40 mt-2"
              />
            </motion.div>

            <div className="flex gap-3">
              <button 
                onClick={() => {
                  if (isPiloting && cameraRef.current) {
                    // Exiting pilot mode: check for nearest system to orbit
                    const shipPos = cameraRef.current.position;
                    let nearest = null;
                    let minDist = Infinity;
                    
                    systems.forEach(s => {
                      const dist = shipPos.distanceTo(new THREE.Vector3(...s.position));
                      if (dist < minDist) {
                        minDist = dist;
                        nearest = s;
                      }
                    });

                    if (nearest && minDist < 400) {
                      setOrbitingSystem(nearest.owner);
                    } else {
                      setOrbitingSystem(null);
                    }
                  }
                  setIsPiloting(!isPiloting);
                }}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 shadow-xl ${
                  isPiloting 
                    ? 'bg-red-600 hover:bg-red-500 border border-red-500/50' 
                    : 'bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/50'
                }`}
              >
                {isPiloting ? <MousePointer2 className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
                {isPiloting ? 'Exit Satellite' : 'Launch Satellite'}
              </button>
              <button 
                onClick={handleSeed}
                disabled={loading}
                className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 shadow-xl"
              >
                <StarIcon className="w-4 h-4 text-yellow-500" />
                Expand Universe
              </button>
              <button 
                onClick={teleportToCore}
                className="bg-white/5 hover:bg-white/10 border border-white/10 p-3 rounded-2xl transition-all shadow-xl"
                title="Teleport to Galactic Core"
              >
                <Compass className="w-5 h-5" />
              </button>
              <button 
                onClick={resetCamera}
                className="bg-white/5 hover:bg-white/10 border border-white/10 p-3 rounded-2xl transition-all shadow-xl"
                title="Reset View"
              >
                <Crosshair className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="absolute top-32 left-1/2 -translate-x-1/2 pointer-events-auto">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-red-500/20 border border-red-500/50 backdrop-blur-xl px-6 py-3 rounded-2xl text-xs font-black text-red-200 flex items-center gap-3 uppercase tracking-widest"
            >
              <Info className="w-5 h-5" />
              {error}
            </motion.div>
          </div>
        )}

        {/* Controls Overlay */}
        {isPiloting && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-3xl flex gap-8 items-center pointer-events-none"
          >
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono">W</kbd>
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono">A</kbd>
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono">S</kbd>
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono">D</kbd>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Move</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-3">
              <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono">SPACE</kbd>
              <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono">SHIFT</kbd>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Up/Down</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-3">
              <Move className="w-4 h-4 text-white/40" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Mouse to Look</span>
            </div>
          </motion.div>
        )}

        {/* Controls Overlay */}
        {isPiloting && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-3xl flex gap-8 items-center pointer-events-none z-40"
          >
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono text-white">W</kbd>
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono text-white">A</kbd>
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono text-white">S</kbd>
                <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono text-white">D</kbd>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Move</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-3">
              <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono text-white">SPACE</kbd>
              <kbd className="bg-white/10 px-2 py-1 rounded text-[10px] font-mono text-white">SHIFT</kbd>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Up/Down</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 border border-white/40 rounded-full flex items-center justify-center">
                  <div className="w-1 h-1 bg-white/40 rounded-full" />
                </div>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Steer with Mouse</span>
            </div>
          </motion.div>
        )}

        {/* Hover Info */}
        <AnimatePresence>
          {hoveredPlanet && !selectedPlanet && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -20 }}
              className="absolute bottom-12 left-12 w-96 bg-white/5 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-8 shadow-2xl pointer-events-auto"
            >
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-black text-white truncate pr-4 uppercase italic tracking-tighter leading-none">{hoveredPlanet.name}</h2>
                <span className="text-[10px] px-3 py-1.5 bg-indigo-600 rounded-xl text-white uppercase font-black tracking-widest">
                  {hoveredPlanet.language || 'CORE'}
                </span>
              </div>
              <p className="text-[11px] text-indigo-400 font-black mb-6 uppercase tracking-[0.3em]">System: {hoveredPlanet.owner}</p>
              
              <p className="text-sm text-white/50 line-clamp-3 mb-8 font-bold leading-relaxed italic">
                "{hoveredPlanet.description || "A mysterious celestial body with no recorded history."}"
              </p>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                  <span className="text-[10px] uppercase text-white/30 font-black block mb-2 tracking-widest">Population</span>
                  <span className="text-2xl font-mono font-black text-white">{hoveredPlanet.population.toLocaleString()}</span>
                </div>
                <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                  <span className="text-[10px] uppercase text-white/30 font-black block mb-2 tracking-widest">Energy</span>
                  <span className="text-2xl font-mono font-black text-white">{hoveredPlanet.stars.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected Planet Details */}
        <AnimatePresence>
          {selectedPlanet && (
            <motion.div
              initial={{ x: 500, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 500, opacity: 0 }}
              className="absolute top-0 right-0 h-full w-[450px] bg-black/90 backdrop-blur-3xl border-l border-white/10 p-12 pointer-events-auto flex flex-col shadow-[-30px_0_60px_rgba(0,0,0,0.8)]"
            >
              <button 
                onClick={() => setSelectedPlanet(null)}
                className="absolute top-10 right-10 p-4 hover:bg-white/10 rounded-[1.5rem] transition-all text-white/20 hover:text-white group"
              >
                <X className="w-8 h-8 group-hover:rotate-90 transition-transform" />
              </button>

              <div className="mt-20 overflow-y-auto custom-scrollbar pr-4">
                <div className="w-28 h-28 bg-indigo-600/20 rounded-[2.5rem] flex items-center justify-center mb-10 border border-indigo-500/30 shadow-[0_0_40px_rgba(79,70,229,0.3)]">
                  <Github className="w-14 h-14 text-indigo-400" />
                </div>
                
                <h2 className="text-5xl font-black text-white mb-3 tracking-tighter uppercase italic leading-[0.85]">{selectedPlanet.name}</h2>
                <p className="text-indigo-400 font-black text-xl mb-10 tracking-tight uppercase tracking-[0.1em]">Solar System: {selectedPlanet.owner}</p>

                <div className="space-y-10">
                  <section>
                    <h3 className="text-[11px] uppercase tracking-[0.4em] text-white/20 mb-5 font-black">Atmospheric Data</h3>
                    <p className="text-white/60 leading-relaxed font-bold text-lg italic">
                      {selectedPlanet.description || "This planet's surface is obscured by thick clouds of undocumented code."}
                    </p>
                  </section>

                  <div className="grid grid-cols-2 gap-5">
                    {[
                      { label: 'Population', value: selectedPlanet.population, icon: Users, color: 'text-indigo-400' },
                      { label: 'Stars', value: selectedPlanet.stars, icon: StarIcon, color: 'text-yellow-400' },
                      { label: 'Forks', value: selectedPlanet.forks, icon: GitFork, color: 'text-emerald-400' },
                      { label: 'Language', value: selectedPlanet.language || 'N/A', icon: Info, color: 'text-blue-400' }
                    ].map((stat, i) => (
                      <div key={i} className="bg-white/5 p-6 rounded-[2rem] border border-white/5 hover:border-white/10 transition-all hover:bg-white/[0.07] group">
                        <div className="flex items-center gap-3 mb-3">
                          <stat.icon className={`w-5 h-5 ${stat.color} group-hover:scale-110 transition-transform`} />
                          <span className="text-[10px] uppercase text-white/20 font-black tracking-[0.2em]">{stat.label}</span>
                        </div>
                        <span className="text-3xl font-mono font-black text-white tracking-tighter">
                          {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <a 
                    href={selectedPlanet.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full bg-white text-black py-6 rounded-3xl font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:bg-indigo-600 hover:text-white transition-all shadow-2xl active:scale-95"
                  >
                    <Github className="w-7 h-7" />
                    Initiate Landing
                  </a>
                </div>
              </div>
              
              <div className="mt-auto pt-12 border-t border-white/5">
                <div className="flex items-center justify-center gap-6 opacity-10">
                  <div className="h-px flex-1 bg-white" />
                  <p className="text-[10px] text-white uppercase font-black tracking-[0.8em]">Deep Space Protocol</p>
                  <div className="h-px flex-1 bg-white" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
      `}</style>
    </div>
  );
}
