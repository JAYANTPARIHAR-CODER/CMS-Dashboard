"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function LlmThreeScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId: number;
    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Central Core Sphere
    const coreGeo = new THREE.IcosahedronGeometry(4.2, 2);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x074139,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    mainGroup.add(coreMesh);

    // Core point vertices
    const pointsMat = new THREE.PointsMaterial({
      color: 0x0b7c73,
      size: 0.08,
      transparent: true,
      opacity: 0.7,
    });
    const corePoints = new THREE.Points(coreGeo, pointsMat);
    mainGroup.add(corePoints);

    // 2. Concentric Orbit Rings
    function createOrbitRing(radius: number, tiltX: number, tiltY: number) {
      const ringGeo = new THREE.BufferGeometry();
      const count = 120;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius;
        positions[i * 3 + 2] = 0;
      }
      ringGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const ringMat = new THREE.LineBasicMaterial({
        color: 0x99ded6,
        transparent: true,
        opacity: 0.35,
      });
      const ring = new THREE.LineLoop(ringGeo, ringMat);
      ring.rotation.x = tiltX;
      ring.rotation.y = tiltY;
      return ring;
    }

    const ring1 = createOrbitRing(6.8, Math.PI / 3, Math.PI / 6);
    const ring2 = createOrbitRing(8.5, -Math.PI / 4, Math.PI / 4);
    const ring3 = createOrbitRing(10.2, Math.PI / 6, -Math.PI / 3);
    mainGroup.add(ring1, ring2, ring3);

    // 3. Floating Neural Particle Cloud
    const particleCount = 200;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities: { x: number; y: number; z: number }[] = [];

    for (let i = 0; i < particleCount; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 22;
      const z = (Math.random() - 0.5) * 16;
      particlePositions[i * 3] = x;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = z;

      particleVelocities.push({
        x: (Math.random() - 0.5) * 0.012,
        y: (Math.random() - 0.5) * 0.012,
        z: (Math.random() - 0.5) * 0.012,
      });
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3),
    );

    const particlesMat = new THREE.PointsMaterial({
      color: 0x074139,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
    });
    const particleSystem = new THREE.Points(particlesGeo, particlesMat);
    mainGroup.add(particleSystem);

    mainGroup.position.set(3, -0.5, 0);

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    let scrollProgress = 0;
    const handleScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();

    function animate() {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      mainGroup.rotation.y =
        elapsedTime * 0.12 + targetX * 0.4 + scrollProgress * Math.PI * 2;
      mainGroup.rotation.x = targetY * 0.3 + Math.sin(elapsedTime * 0.2) * 0.08;

      ring1.rotation.z += 0.005;
      ring2.rotation.z -= 0.004;
      ring3.rotation.z -= 0.003;

      const pulse = 1 + Math.sin(elapsedTime * 1.5) * 0.04;
      coreMesh.scale.set(pulse, pulse, pulse);
      corePoints.scale.set(pulse, pulse, pulse);

      const positions = particlesGeo.attributes.position
        .array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += particleVelocities[i].x;
        positions[i * 3 + 1] += particleVelocities[i].y;
        positions[i * 3 + 2] += particleVelocities[i].z;

        if (Math.abs(positions[i * 3]) > 14) particleVelocities[i].x *= -1;
        if (Math.abs(positions[i * 3 + 1]) > 14) particleVelocities[i].y *= -1;
        if (Math.abs(positions[i * 3 + 2]) > 10) particleVelocities[i].z *= -1;
      }
      particlesGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);

      coreGeo.dispose();
      coreMat.dispose();
      pointsMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="webgl-container"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    />
  );
}
