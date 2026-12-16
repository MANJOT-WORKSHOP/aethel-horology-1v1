/**
 * AETHEL HOROLOGY — Master Clock Assembly
 * 7 cleanly grouped, independently addressable layers:
 * 1. Layer 0: Architectural Obsidian/Walnut Plinth & Pedestal
 * 2. Layer 1: Machined Rear Caseback & Exhibition Glass
 * 3. Layer 2: Skeletonized Mainplate & Bridges (with Perlage & Geneva stripes)
 * 4. Layer 3: Intermeshing 6-Gear Power Train & Mainspring Barrel
 * 5. Layer 4: Tourbillon Escapement, Anchor Fork, Balance Wheel & Breathing Hairspring
 * 6. Layer 5: Multi-Layer Chapter Ring, Sub-Dial & Live Real-Time Dauphine Hands
 * 7. Layer 6: Chamfered Bezel, Instanced Hex Screws, Knurled Crown & Domed Sapphire Crystal
 */

import * as THREE from 'three';
import { useMemo, useRef, useEffect } from 'react';
import { Group, Mesh, InstancedMesh, Matrix4, Vector3, Quaternion, Euler } from 'three';
import { 
  createCaseBody, createCaseBack, createCompleteCase 
} from '../geometry/ClockCaseBuilder.js';
import { 
  createSapphireDome, createCompleteSapphire 
} from '../geometry/SapphireDomeBuilder.js';
import { 
  createCompleteEscapement 
} from '../geometry/EscapementBuilder.js';
import { 
  createCompleteHairspring 
} from '../geometry/HairspringBuilder.js';
import { 
  createCompleteHandSet, calculateHandRotations, getCurrentTime 
} from '../geometry/HandsBuilder.js';
import { 
  createGearGeometry, createCompleteGear, calculateGearTrainLayout 
} from '../geometry/InvoluteGearBuilder.js';
import { getEditionMaterials } from '../materials/HorologyMaterials.js';
import { useHorologyStore } from '../../store/useHorologyStore.js';

/**
 * Layer 0: Plinth & Pedestal
 */
export function PlinthLayer({ edition = 0, splitAmount = 0 }) {
  const materials = useMemo(() => getEditionMaterials(edition), [edition]);
  const plinthGeom = useMemo(
    () => createCompleteCase({ diameter: 60, height: 18, plinthHeight: 8, plinthDiameter: 80 }).caseGeometry,
    []
  );
  const plinthRef = useRef(null);

  useEffect(() => {
    if (plinthRef.current) {
      const zOffset = splitAmount * 30; // Move along Z for axial split
      plinthRef.current.position.z = zOffset;
      plinthRef.current.rotation.y = splitAmount * 0.1; // Staggered rotation
    }
  }, [splitAmount]);

  return (
    <group ref={plinthRef} name="plinth-layer">
      <mesh
        name="plinth"
        geometry={plinthGeom}
        material={materials.plinth}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/**
 * Layer 1: Caseback & Exhibition Glass
 */
export function CasebackLayer({ edition = 0, splitAmount = 0 }) {
  const materials = useMemo(() => getEditionMaterials(edition), [edition]);
  const casebackGeom = useMemo(() => createCaseBack({ diameter: 60, height: 3 }), []);
  const glassGeom = useMemo(() => createSapphireDome({ baseRadius: 22, height: 4 }), []);
  const casebackRef = useRef(null);

  useEffect(() => {
    if (casebackRef.current) {
      const zOffset = splitAmount * 25;
      casebackRef.current.position.z = zOffset;
      casebackRef.current.rotation.y = splitAmount * 0.08;
    }
  }, [splitAmount]);

  return (
    <group ref={casebackRef} name="caseback-layer">
      <mesh
        name="caseback"
        geometry={casebackGeom}
        material={materials.case}
        castShadow
        receiveShadow
      />
      <mesh
        name="exhibition-glass"
        geometry={glassGeom}
        material={materials.sapphire}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}

/**
 * Layer 2: Mainplate & Bridges
 */
export function MainplateLayer({ edition = 0, splitAmount = 0 }) {
  const materials = useMemo(() => getEditionMaterials(edition), [edition]);
  const mainplateGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 30, thickness: 2, hubRadius: 25, spokeCount: 0 }), []);
  const barrelBridgeGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 12, thickness: 1.5, hubRadius: 8, spokeCount: 2 }), []);
  const trainBridgeGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 15, thickness: 1.5, hubRadius: 6, spokeCount: 3 }), []);
  const balanceCockGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 10, thickness: 1.5, hubRadius: 5, spokeCount: 2 }), []);
  const mainplateRef = useRef(null);

  useEffect(() => {
    if (mainplateRef.current) {
      const zOffset = splitAmount * 20;
      mainplateRef.current.position.z = zOffset;
      mainplateRef.current.rotation.y = splitAmount * 0.06;
    }
  }, [splitAmount]);

  return (
    <group ref={mainplateRef} name="mainplate-layer">
      {/* Mainplate */}
      <mesh
        name="mainplate"
        geometry={mainplateGeom}
        material={materials.mainplate}
        castShadow
        receiveShadow
      />
      
      {/* Bridges - Geneva stripes */}
      <group name="bridges">
        {/* Barrel bridge */}
        <mesh
          name="barrel-bridge"
          geometry={barrelBridgeGeom}
          material={materials.bridges}
          position={[-18, 0, 0]}
          castShadow
        />
        
        {/* Train bridge */}
        <mesh
          name="train-bridge"
          geometry={trainBridgeGeom}
          material={materials.bridges}
          position={[10, 0, 0]}
          castShadow
        />
        
        {/* Balance cock */}
        <mesh
          name="balance-cock"
          geometry={balanceCockGeom}
          material={materials.bridges}
          position={[25, 0, 0]}
          castShadow
        />
      </group>
    </group>
  );
}

/**
 * Layer 3: Gear Train (6 gears + mainspring barrel)
 */
export function GearTrainLayer({ edition = 0, splitAmount = 0, timeMode = 'live', time = getCurrentTime() }) {
  const materials = useMemo(() => getEditionMaterials(edition), [edition]);
  const gearRefs = useRef({});
  const gearGroupRef = useRef(null);

  // Gear train specifications
  const gearSpecs = useMemo(() => [
    { name: 'mainspring', teeth: 80, module: 0.8, radius: 32 },
    { name: 'second', teeth: 60, module: 0.8, radius: 24 },
    { name: 'third', teeth: 40, module: 0.8, radius: 16 },
    { name: 'fourth', teeth: 30, module: 0.8, radius: 12 },
    { name: 'escape', teeth: 15, module: 0.8, radius: 6 },
    { name: 'center', teeth: 48, module: 0.8, radius: 19.2 }, // Center wheel for minutes
  ], []);

  const layout = useMemo(() => calculateGearTrainLayout(gearSpecs), [gearSpecs]);
  const gearGeometries = useMemo(
    () =>
      layout.map((gear, i) =>
        createGearGeometry({
          teeth: gearSpecs[i].teeth,
          module: gearSpecs[i].module,
          thickness: 2.5,
          hubRadius: gearSpecs[i].radius * 0.3,
          spokeCount: gear.name === 'mainspring' ? 6 : 4,
        })
      ),
    [layout, gearSpecs]
  );
  const barrelGeom = useMemo(
    () => createGearGeometry({ teeth: 1, module: 18, thickness: 4, hubRadius: 10, spokeCount: 0 }),
    []
  );

  // Animate gears based on time
  useEffect(() => {
    if (!gearGroupRef.current) return;

    const animate = () => {
      const rotations = calculateHandRotations(time, timeMode);
      
      // Mainspring barrel - slow rotation (1 rev per 8 hours)
      const barrelSpeed = -0.0000347; // rad/frame at 60fps
      
      layout.forEach((gear, i) => {
        const ref = gearRefs.current[gear.name];
        if (!ref) return;

        let rotation = 0;
        const ratio = Math.abs(gear.ratio);

        switch (gear.name) {
          case 'mainspring':
            rotation = barrelSpeed * (timeMode === 'warp60x' ? 60 : 1);
            break;
          case 'second':
            rotation = rotations.second * ratio * 0.1;
            break;
          case 'third':
            rotation = rotations.second * ratio * 0.05;
            break;
          case 'fourth':
            rotation = rotations.second * ratio;
            break;
          case 'center':
            rotation = rotations.minute;
            break;
          case 'escape':
            // Escape wheel rotates at 4 Hz (for 28,800 vph)
            rotation = time.seconds * Math.PI * 2 * 4 * ratio;
            break;
        }

        ref.rotation.y += rotation * (timeMode === 'warp60x' ? 60 : 1);
        
        // Radial burst
        if (splitAmount > 0) {
          const burstDistance = splitAmount * 15;
          const angle = layout.indexOf(gear) * Math.PI / 3;
          ref.position.x = gear.position.x + Math.cos(angle) * burstDistance;
          ref.position.z = gear.position.z + Math.sin(angle) * burstDistance;
        }
      });
    };

    animate();
  }, [time, timeMode, splitAmount, layout]);

  return (
    <group ref={gearGroupRef} name="gear-train-layer">
      {layout.map((gear, i) => (
        <mesh
          key={gear.name}
          ref={(el) => { gearRefs.current[gear.name] = el; }}
          name={gear.name}
          geometry={gearGeometries[i]}
          material={gear.name === 'escape' ? materials.escapeWheel : materials.gears}
          position={[gear.position.x, 0, gear.position.z]}
          castShadow
          receiveShadow
        />
      ))}
      
      {/* Mainspring barrel */}
      <mesh
        name="barrel"
        geometry={barrelGeom}
        material={materials.barrel}
        position={[layout[0].position.x, 0, 0]}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/**
 * Layer 4: Escapement (Tourbillon, Balance Wheel, Hairspring)
 */
export function EscapementLayer({ edition = 0, splitAmount = 0, timeMode = 'live', time = getCurrentTime() }) {
  const materials = getEditionMaterials(edition);
  const escapementRef = useRef(null);
  const balanceRef = useRef(null);
  const hairspringRef = useRef(null);
  const cageRef = useRef(null);

  const escapement = useMemo(() => createCompleteEscapement({}), []);
  const hairspring = useMemo(() => createCompleteHairspring({ turns: 11, outerRadius: 2.2 }), []);

  // Animate escapement at 4 Hz (28,800 vph)
  useEffect(() => {
    if (!escapementRef.current) return;

    const animate = () => {
      // Balance wheel oscillation: 4 Hz = 8 semi-oscillations per second
      const frequency = 4;
      const amplitude = Math.PI / 2; // 90 degrees amplitude
      const angularFreq = frequency * Math.PI * 2;
      
      const t = timeMode === 'warp60x' ? time.seconds * 60 : performance.now() / 1000;
      const oscillation = amplitude * Math.sin(angularFreq * t);
      
      // Balance wheel
      if (balanceRef.current) {
        balanceRef.current.rotation.z = oscillation;
        
        // Radial burst for balance wheel
        if (splitAmount > 0) {
          balanceRef.current.position.x = splitAmount * 8;
        }
      }
      
      // Hairspring breathing
      if (hairspringRef.current) {
        const expansion = Math.sin(angularFreq * t * 2) * 0.1; // Breathes at 2x frequency
        hairspringRef.current.scale.setScalar(1 + expansion);
      }
      
      // Tourbillon cage rotation (1 rev per minute)
      if (cageRef.current) {
        cageRef.current.rotation.y = t * Math.PI / 30;
      }
      
      // Escape wheel indexing (advances one tooth per half-oscillation)
      // This is handled in GearTrainLayer
    };

    animate();
  }, [time, timeMode, splitAmount]);

  return (
    <group ref={escapementRef} name="escapement-layer" position={[28, 0, 0]}>
      {/* Tourbillon Cage */}
      <group ref={cageRef} name="tourbillon-cage">
        <mesh
          name="cage"
          geometry={escapement.tourbillonCage}
          material={materials.tourbillonCage}
          castShadow
        />
        
        {/* Escape Wheel inside cage */}
        <mesh
          name="escape-wheel"
          geometry={escapement.escapeWheel}
          material={materials.escapeWheel}
          position={[0, 3, 0]}
          castShadow
        />
        
        {/* Pallet Fork */}
        <mesh
          name="pallet-fork"
          geometry={escapement.palletFork}
          material={materials.palletFork}
          position={[0, -2, 0]}
          castShadow
        />
        
        {/* Pallet Jewels */}
        <mesh
          name="pallet-jewels"
          geometry={escapement.palletFork} // Simplified - same geometry
          material={materials.palletJewels}
          position={[0, -2, 0]}
        />
      </group>

      {/* Balance Wheel with Hairspring */}
      <group name="balance-assembly">
        <mesh
          ref={balanceRef}
          name="balance-wheel"
          geometry={escapement.balanceWheel}
          material={materials.balanceWheel}
          castShadow
        />
        
        <mesh
          name="balance-screws"
          geometry={escapement.balanceWheel}
          material={materials.balanceScrews}
        />
        
        {/* Hairspring */}
        <mesh
          ref={hairspringRef}
          name="hairspring"
          geometry={hairspring.springGeometry}
          material={materials.hairspring}
        />
        
        {/* Collet */}
        <mesh
          name="collet"
          geometry={hairspring.colletGeometry}
          material={materials.hairspring}
        />
        
        {/* Stud */}
        <mesh
          name="stud"
          geometry={hairspring.studGeometry}
          material={materials.hairspring}
          position={[hairspring.dimensions.outerRadius + 0.5, 0, 0]}
        />
      </group>
    </group>
  );
}

/**
 * Layer 5: Dial, Chapter Ring, Sub-Dial & Hands
 */
export function DialLayer({ edition = 0, splitAmount = 0, timeMode = 'live', time = getCurrentTime() }) {
  const materials = useMemo(() => getEditionMaterials(edition), [edition]);
  const dialGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 26, thickness: 0.8, hubRadius: 8, spokeCount: 0 }), []);
  const chapterRingGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 28, thickness: 1.2, hubRadius: 24, spokeCount: 0 }), []);
  const subDialGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 8, thickness: 0.6, hubRadius: 2, spokeCount: 0 }), []);
  const subChapterGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 9, thickness: 0.8, hubRadius: 7, spokeCount: 0 }), []);
  const jewelGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 0.8, thickness: 1, hubRadius: 0.6, spokeCount: 0 }), []);
  const dialRef = useRef(null);
  const handsRef = useRef({});

  const hands = useMemo(() => createCompleteHandSet({
    hour: { length: 14 },
    minute: { length: 22 },
    seconds: { length: 24 },
    subDial: { length: 8 },
  }), []);

  // Update hands based on time
  useEffect(() => {
    const rotations = calculateHandRotations(time, timeMode);
    
    if (handsRef.current.hour) {
      handsRef.current.hour.rotation.z = rotations.hour;
    }
    if (handsRef.current.minute) {
      handsRef.current.minute.rotation.z = rotations.minute;
    }
    if (handsRef.current.seconds) {
      handsRef.current.seconds.rotation.z = rotations.second;
    }
  }, [time, timeMode]);

  useEffect(() => {
    if (dialRef.current) {
      dialRef.current.position.z = splitAmount * 10;
    }
  }, [splitAmount]);

  return (
    <group ref={dialRef} name="dial-layer">
      {/* Main Dial */}
      <mesh
        name="dial"
        geometry={dialGeom}
        material={materials.dial}
        position={[0, 0, 4.5]}
      />
      
      {/* Chapter Ring */}
      <mesh
        name="chapter-ring"
        geometry={chapterRingGeom}
        material={materials.chapterRing}
        position={[0, 0, 4.2]}
      />
      
      {/* Sub-dial at 6 o'clock */}
      <mesh
        name="sub-dial"
        geometry={subDialGeom}
        material={materials.dial}
        position={[0, -16, 4.3]}
      />
      
      {/* Sub-dial chapter ring */}
      <mesh
        name="sub-chapter-ring"
        geometry={subChapterGeom}
        material={materials.chapterRing}
        position={[0, -16, 4.1]}
      />
      
      {/* Hands */}
      <group name="hands" position={[0, 0, 5.5]}>
        <mesh
          ref={(el) => { handsRef.current.hour = el; }}
          name="hour-hand"
          geometry={hands.hourHand}
          material={materials.hands}
        />
        <mesh
          ref={(el) => { handsRef.current.minute = el; }}
          name="minute-hand"
          geometry={hands.minuteHand}
          material={materials.hands}
        />
        <mesh
          ref={(el) => { handsRef.current.seconds = el; }}
          name="seconds-hand"
          geometry={hands.secondsHand}
          material={materials.secondsHand}
        />
        
        {/* Sub-dial hand */}
        <mesh
          name="sub-dial-hand"
          geometry={hands.subDialHand}
          material={materials.hands}
          position={[0, -16, 0]}
        />
        
        {/* Center pivot */}
        <mesh
          name="center-pivot"
          geometry={hands.pivot}
          material={materials.jewels}
        />
      </group>
      
      {/* Jewels on dial */}
      <group name="dial-jewels">
        {[0, 90, 180, 270].map((angle, i) => (
          <mesh
            key={`jewel-${i}`}
            geometry={jewelGeom}
            material={materials.jewels}
            position={[
              24 * Math.cos(angle * Math.PI / 180),
              24 * Math.sin(angle * Math.PI / 180),
              4.5
            ]}
          />
        ))}
      </group>
    </group>
  );
}

/**
 * Layer 6: Bezel, Screws, Crown & Sapphire Crystal
 */
export function BezelLayer({ edition = 0, splitAmount = 0, hoverSplit = false }) {
  const materials = useMemo(() => getEditionMaterials(edition), [edition]);
  const bezelGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 30, thickness: 3, hubRadius: 26, spokeCount: 0 }), []);
  const sapphireGeom = useMemo(() => createSapphireDome({ baseRadius: 29, height: 9 }), []);
  const crownBodyGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 2.5, thickness: 5, hubRadius: 1.2, spokeCount: 0 }), []);
  const crownGripGeom = useMemo(() => createGearGeometry({ teeth: 1, module: 2.8, thickness: 5.5, hubRadius: 1.4, spokeCount: 0 }), []);
  const screwGeom = useMemo(() => createGearGeometry({ teeth: 6, module: 0.8, thickness: 2, hubRadius: 0.8, spokeCount: 0 }), []);
  const bezelRef = useRef(null);
  const crownRef = useRef(null);
  const sapphireRef = useRef(null);
  const screwsRef = useRef(null);

  useEffect(() => {
    if (bezelRef.current) {
      const zOffset = splitAmount * 5;
      const hoverLift = hoverSplit ? 0.08 : 0;
      bezelRef.current.position.z = zOffset + hoverLift;
      sapphireRef.current?.position.setZ(zOffset + hoverLift);
      crownRef.current?.position.setZ(zOffset);
    }
  }, [splitAmount, hoverSplit]);

  return (
    <group ref={bezelRef} name="bezel-layer">
      {/* Bezel Ring */}
      <mesh
        name="bezel"
        geometry={bezelGeom}
        material={materials.bezel}
        castShadow
        receiveShadow
      />
      
      {/* Sapphire Crystal */}
      <mesh
        ref={sapphireRef}
        name="sapphire"
        geometry={sapphireGeom}
        material={materials.sapphire}
        position={[0, 0, 6.5]}
      />
      
      {/* Crown at 3 o'clock */}
      <group ref={crownRef} name="crown" position={[32, 0, 6]}>
        <mesh
          name="crown-body"
          geometry={crownBodyGeom}
          material={materials.crown}
        />
        <mesh
          name="crown-grip"
          geometry={crownGripGeom}
          material={materials.crown}
        />
      </group>
      
      {/* Hex Screws - Instanced */}
      <instancedMesh
        ref={screwsRef}
        name="bezel-screws"
        geometry={screwGeom}
        material={materials.screws}
        count={6}
        castShadow
      />
    </group>
  );
}

/**
 * Master Clock Assembly - Combines all 7 layers
 */
export function MasterClockAssembly({ 
  edition = 0, 
  splitMode = 'assembled',
  explodeAmount = 0,
  radialBurstAmount = 0,
  cutawayAmount = 0,
  timeMode = 'live',
  time = getCurrentTime(),
  hoverSplit = false,
}) {
  const { clockEdition } = useHorologyStore();
  const activeEdition = edition ?? clockEdition;

  // Determine split amount per layer based on mode
  const getLayerSplit = (layerIndex) => {
    if (splitMode === 'assembled') return 0;
    if (splitMode === 'axial') return explodeAmount;
    if (splitMode === 'radial') return radialBurstAmount;
    if (splitMode === 'cutaway') return layerIndex >= 4 ? cutawayAmount : 0; // Only top layers peel
    return 0;
  };

  return (
    <group name="master-clock-assembly" scale={0.14} position={[0, 1.5, 0]}>
      {/* Layer 0: Plinth */}
      <PlinthLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(0)} 
      />
      
      {/* Layer 1: Caseback */}
      <CasebackLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(1)} 
      />
      
      {/* Layer 2: Mainplate & Bridges */}
      <MainplateLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(2)} 
      />
      
      {/* Layer 3: Gear Train */}
      <GearTrainLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(3)} 
        timeMode={timeMode}
        time={time}
      />
      
      {/* Layer 4: Escapement */}
      <EscapementLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(4)} 
        timeMode={timeMode}
        time={time}
      />
      
      {/* Layer 5: Dial & Hands */}
      <DialLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(5)} 
        timeMode={timeMode}
        time={time}
      />
      
      {/* Layer 6: Bezel, Crown, Sapphire */}
      <BezelLayer 
        edition={activeEdition} 
        splitAmount={getLayerSplit(6)} 
        hoverSplit={hoverSplit}
      />
    </group>
  );
}

export default MasterClockAssembly;