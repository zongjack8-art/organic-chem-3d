import React, { useMemo } from 'react';
import * as THREE from 'three';
import { InterpolatedBond } from '../../utils/interpolation';

interface BondMeshProps {
  bond: InterpolatedBond;
  fromPos: [number, number, number];
  toPos: [number, number, number];
}

const UP = new THREE.Vector3(0, 1, 0);
const COLOR_PI_FULL = new THREE.Color('#cbd5e1');
const COLOR_PI_PARTIAL = new THREE.Color('#7dd3fc');

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smooth01(v: number): number {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
}

/**
 * 3D 动态化学键渲染组件
 * - 支持实心 σ 键与成/断键虚线之间的平滑透明度交叉渐变（Cross-Fade），彻底消除阈值硬跳变
 * - 支持重键（双键/三键/1.5 级共振或周环过渡态键）在保持底层 σ 实线不断裂的前提下，副 π 键缓慢渐显/渐隐
 */
export const BondMesh: React.FC<BondMeshProps> = ({ bond, fromPos, toPos }) => {
  const { midpoint, quaternion, length, perpOffset } = useMemo(() => {
    const start = new THREE.Vector3(...fromPos);
    const end = new THREE.Vector3(...toPos);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

    const quat = new THREE.Quaternion();
    if (len > 1e-5) {
      quat.setFromUnitVectors(UP, dir.clone().normalize());
    }

    // 计算用于双键/三键平行偏移的连续无奇点跳变正交向量
    const normDir = len > 1e-5 ? dir.clone().normalize() : new THREE.Vector3(1, 0, 0);
    const zAbs = Math.abs(normDir.z);
    const blendY = smooth01((zAbs - 0.72) / 0.22);
    const ref = new THREE.Vector3(0, blendY, 1 - blendY).normalize();
    const perp = new THREE.Vector3().crossVectors(normDir, ref);
    if (perp.lengthSq() < 1e-6) {
      perp.set(0, 1, 0).cross(normDir);
    }
    perp.normalize().multiplyScalar(0.11);

    return {
      midpoint: mid,
      quaternion: quat,
      length: Math.max(0.01, len),
      perpOffset: perp,
    };
  }, [fromPos, toPos]);

  if (bond.opacity <= 0.015 || length < 0.05) return null;

  const { solidOpacity, dashedOpacity, secondaryOpacity, tertiaryOpacity } = bond;

  // 预计算 7 段等距虚线局部 Y 坐标（当存在成/断键虚线分量时叠加渲染）
  const segments = 7;
  const step = length / segments;
  const segLen = step * 0.54;
  const dashOffsets =
    dashedOpacity > 0.015
      ? Array.from({ length: segments }, (_, i) => -length / 2 + step * (i + 0.5))
      : null;

  // 副 π 键颜色：在过渡态半键阶段带有柔和青蓝离域光泽，接近完整双键时平滑过渡为标准银白
  const piBlend = smooth01((secondaryOpacity - 0.25) / 0.65);
  const piColor = COLOR_PI_PARTIAL.clone().lerp(COLOR_PI_FULL, piBlend);
  const piEmissiveIntensity = (1 - piBlend) * 0.28;

  // 情形 A：双键 ↔ 三键区间 (tertiaryOpacity > 0.015)
  if (tertiaryOpacity > 0.015) {
    const primaryShiftScale = -0.86 * (1 - tertiaryOpacity);
    const secShiftScale = 0.86 + 0.14 * tertiaryOpacity;
    return (
      <group>
        {/* 第 1 根键：底层主 σ 键 */}
        <group
          position={[
            midpoint.x + perpOffset.x * primaryShiftScale,
            midpoint.y + perpOffset.y * primaryShiftScale,
            midpoint.z + perpOffset.z * primaryShiftScale,
          ]}
          quaternion={quaternion}
        >
          <mesh>
            <cylinderGeometry args={[0.058, 0.058, length, 16]} />
            <meshStandardMaterial
              color="#94a3b8"
              roughness={0.35}
              metalness={0.25}
              transparent={solidOpacity < 0.99}
              opacity={solidOpacity}
              depthWrite={solidOpacity > 0.85}
            />
          </mesh>
        </group>

        {/* 第 2 根键：第一副 π 键 */}
        <group
          position={[
            midpoint.x + perpOffset.x * secShiftScale,
            midpoint.y + perpOffset.y * secShiftScale,
            midpoint.z + perpOffset.z * secShiftScale,
          ]}
          quaternion={quaternion}
        >
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, length, 16]} />
            <meshStandardMaterial
              color="#cbd5e1"
              roughness={0.35}
              metalness={0.25}
              transparent={secondaryOpacity < 0.99}
              opacity={secondaryOpacity}
              depthWrite={secondaryOpacity > 0.85}
            />
          </mesh>
        </group>

        {/* 第 3 根键：第二副 π 键（平滑渐隐/渐显） */}
        <group
          position={[
            midpoint.x - perpOffset.x,
            midpoint.y - perpOffset.y,
            midpoint.z - perpOffset.z,
          ]}
          quaternion={quaternion}
        >
          <mesh>
            <cylinderGeometry args={[0.048, 0.048, length, 16]} />
            <meshStandardMaterial
              color={piColor}
              emissive="#0284c7"
              emissiveIntensity={(1 - smooth01(tertiaryOpacity)) * 0.25}
              roughness={0.35}
              metalness={0.25}
              transparent
              opacity={tertiaryOpacity}
              depthWrite={tertiaryOpacity > 0.85}
            />
          </mesh>
        </group>
      </group>
    );
  }

  // 情形 B：单键 ↔ 双键区间（包含 order = 1.5 协同过渡态/共振半双键，底层 σ 实线全程不断裂）
  if (secondaryOpacity > 0.015) {
    const spread = smooth01(secondaryOpacity / 0.85);
    const primaryShift = -0.86 * spread;
    // 副 π 键保持最小侧向分离度，避免初生半透明 π 键被包裹在主 σ 圆柱内部不可见
    const secondaryShift = 0.64 + 0.22 * spread;
    const primaryRadius = 0.072 - 0.01 * spread;

    return (
      <group>
        {/* 底层主 σ 键：全程稳固实线 */}
        {solidOpacity > 0.015 && (
          <group
            position={[
              midpoint.x + perpOffset.x * primaryShift,
              midpoint.y + perpOffset.y * primaryShift,
              midpoint.z + perpOffset.z * primaryShift,
            ]}
            quaternion={quaternion}
          >
            <mesh>
              <cylinderGeometry args={[primaryRadius, primaryRadius, length, 16]} />
              <meshStandardMaterial
                color="#94a3b8"
                roughness={0.35}
                metalness={0.25}
                transparent={solidOpacity < 0.99}
                opacity={solidOpacity}
                depthWrite={solidOpacity > 0.85}
              />
            </mesh>
          </group>
        )}

        {/* 第二根副 π 键：缓慢渐显或渐隐 */}
        <group
          position={[
            midpoint.x + perpOffset.x * secondaryShift,
            midpoint.y + perpOffset.y * secondaryShift,
            midpoint.z + perpOffset.z * secondaryShift,
          ]}
          quaternion={quaternion}
        >
          <mesh>
            <cylinderGeometry args={[0.052, 0.052, length, 16]} />
            <meshStandardMaterial
              color={piColor}
              emissive="#0284c7"
              emissiveIntensity={piEmissiveIntensity}
              roughness={0.35}
              metalness={0.25}
              transparent={secondaryOpacity < 0.99}
              opacity={secondaryOpacity}
              depthWrite={secondaryOpacity > 0.85}
            />
          </mesh>
        </group>

        {/* 若存在虚线交叉分量，平滑叠加 */}
        {dashOffsets && (
          <group position={midpoint} quaternion={quaternion}>
            {dashOffsets.map((y, idx) => (
              <mesh key={idx} position={[0, y, 0]}>
                <cylinderGeometry args={[0.056, 0.056, segLen, 14]} />
                <meshPhysicalMaterial
                  color="#38bdf8"
                  emissive="#0284c7"
                  emissiveIntensity={0.45}
                  transparent
                  opacity={dashedOpacity * 0.92}
                  roughness={0.3}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  }

  // 情形 C：单键 / 成断键平滑交叉溶解区间 (solid ↔ dashed ↔ none)
  // 当实线与虚线同时存在（Cross-Fade 过渡中），实线核半径随 solidOpacity 从 0.046 平滑生长至 0.072，彻底避免同半径 Z-fighting
  const singleSolidRadius =
    dashedOpacity > 0.015 ? 0.046 + 0.026 * smooth01(solidOpacity) : 0.072;

  return (
    <group position={midpoint} quaternion={quaternion}>
      {solidOpacity > 0.015 && (
        <mesh>
          <cylinderGeometry args={[singleSolidRadius, singleSolidRadius, length, 16]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.35}
            metalness={0.25}
            transparent={solidOpacity < 0.99}
            opacity={solidOpacity}
            depthWrite={solidOpacity > 0.85}
          />
        </mesh>
      )}
      {dashOffsets &&
        dashOffsets.map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]}>
            <cylinderGeometry args={[0.056, 0.056, segLen, 14]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.45}
              transparent
              opacity={dashedOpacity * 0.92}
              roughness={0.3}
              depthWrite={false}
            />
          </mesh>
        ))}
    </group>
  );
};
