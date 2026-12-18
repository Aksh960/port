import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function SmokeBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // --- Setup Scene ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.00025); // Deep space fade

    // --- Setup Camera ---
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 20000);
    camera.position.set(0, 1000, 1000);

    // --- Setup Renderer ---
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // --- Setup Lights ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffaa00, 2);
    keyLight.position.set(1, 1, 1);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x0088ff, 1.5);
    fillLight.position.set(-1, -0.5, -1);
    scene.add(fillLight);

    // --- Cinematic Dust Motes ---
    const dustGeo = new THREE.BufferGeometry();
    const dustCount = 8000;
    const dustPos = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i+=3) {
      dustPos[i] = (Math.random() - 0.5) * 10000;
      dustPos[i+1] = (Math.random() - 0.5) * 15000;
      dustPos[i+2] = (Math.random() - 0.5) * 8000;
      
      dustColors[i] = 1.0;
      dustColors[i+1] = 0.8 + Math.random() * 0.2;
      dustColors[i+2] = 0.5 + Math.random() * 0.3;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    
    const dustCanvas = document.createElement("canvas");
    dustCanvas.width = 32; dustCanvas.height = 32;
    const dustCtx = dustCanvas.getContext("2d");
    if (dustCtx) {
      const grad = dustCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      dustCtx.fillStyle = grad;
      dustCtx.fillRect(0, 0, 32, 32);
    }
    const dustTex = new THREE.CanvasTexture(dustCanvas);
    const dustMat = new THREE.PointsMaterial({ 
      size: 15, map: dustTex, transparent: true, opacity: 0.6, 
      vertexColors: true, depthWrite: false, blending: THREE.AdditiveBlending 
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // --- Light Leaks ---
    const leakCanvas = document.createElement("canvas");
    leakCanvas.width = 256; leakCanvas.height = 256;
    const leakCtx = leakCanvas.getContext("2d");
    if (leakCtx) {
      const grad = leakCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, "rgba(255, 150, 50, 0.3)");
      grad.addColorStop(1, "rgba(0, 100, 255, 0)");
      leakCtx.fillStyle = grad; leakCtx.fillRect(0, 0, 256, 256);
    }
    const leakTex = new THREE.CanvasTexture(leakCanvas);
    const leakMat = new THREE.MeshBasicMaterial({
      map: leakTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending
    });
    
    const leakGeo = new THREE.PlaneGeometry(3000, 1000);
    const leaks: THREE.Mesh[] = [];
    for (let p = 0; p < 15; p++) {
      const leak = new THREE.Mesh(leakGeo, leakMat);
      leak.position.set((Math.random()-0.5)*5000, (Math.random()-0.5)*12000, (Math.random()-0.5)*3000 - 1000);
      leak.rotation.z = Math.random() * Math.PI;
      if (Math.random() > 0.5) {
         (leak.material as THREE.MeshBasicMaterial).color.setHex(0x00ffff);
      }
      scene.add(leak);
      leaks.push(leak);
    }

    // --- CUSTOM PROCEDURAL FILM REEL ---
    const images = [
      '/ASSETS/Graphics/POSTERS/1.jpg',
      '/ASSETS/Graphics/COZY/1.jpg',
      '/ASSETS/Graphics/Jwelary Brand/1.jpg',
      '/ASSETS/Graphics/MR. Properties/1.jpg',
      '/ASSETS/Graphics/Trade tales/1.jpg',
      '/ASSETS/Graphics/POSTERS/Circadian triumph.jpg'
    ];

    const canvasWidth = 600;
    const frameHeight = 400;
    const canvasHeight = images.length * frameHeight;
    const filmCanvas = document.createElement('canvas');
    filmCanvas.width = canvasWidth;
    filmCanvas.height = canvasHeight;
    const fCtx = filmCanvas.getContext('2d');
    
    const filmTexture = new THREE.CanvasTexture(filmCanvas);
    filmTexture.wrapS = THREE.RepeatWrapping;
    filmTexture.wrapT = THREE.RepeatWrapping;
    filmTexture.repeat.set(1, 15); // Tile vertically across the massive 3D plane

    if (fCtx) {
      // Draw base black film strip
      fCtx.fillStyle = '#0a0a0a';
      fCtx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Draw sprocket holes
      fCtx.fillStyle = '#ffffff';
      const holeWidth = 25;
      const holeHeight = 35;
      for (let y = 0; y < canvasHeight; y += 60) {
         // left holes
         fCtx.fillRect(25, y + 15, holeWidth, holeHeight);
         // right holes
         fCtx.fillRect(canvasWidth - 50, y + 15, holeWidth, holeHeight);
      }

      // Load and draw user images
      images.forEach((src, idx) => {
         const img = new Image();
         img.src = src;
         img.onload = () => {
            const margin = 80;
            const yPos = idx * frameHeight;
            
            // Draw a slightly lighter gray box as a border for the frame
            fCtx.fillStyle = '#222';
            fCtx.fillRect(margin - 5, yPos + 15, canvasWidth - (margin * 2) + 10, frameHeight - 30);
            
            // Draw image cropped to fit
            fCtx.drawImage(img, margin, yPos + 20, canvasWidth - (margin * 2), frameHeight - 40);
            
            // Push texture update to GPU
            filmTexture.needsUpdate = true;
         }
      });
    }

    // Create a massive, heavily subdivided plane (flat sheet)
    // width: 1000, height: 25000 (huge long strip)
    // widthSegments: 1, heightSegments: 300
    const planeGeo = new THREE.PlaneGeometry(1000, 25000, 1, 300);
    
    // Apply permanent sine wave (snake) curve to vertices
    const pos = planeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
       const y = pos.getY(i);
       // Massive sine wave to the X axis based on the Y position
       const snakeX = Math.sin(y * 0.001) * 2000;
       // Subtle wave to Z axis to push it slightly back and forth
       const snakeZ = Math.cos(y * 0.002) * 500 - 1000;
       pos.setX(i, pos.getX(i) + snakeX);
       pos.setZ(i, pos.getZ(i) + snakeZ);
    }
    planeGeo.computeVertexNormals();

    const filmMat = new THREE.MeshLambertMaterial({ 
      map: filmTexture, 
      side: THREE.DoubleSide, 
      transparent: true, 
      opacity: 0.95 
    });
    const filmRibbon = new THREE.Mesh(planeGeo, filmMat);
    
    // Position it so the top is near the camera
    filmRibbon.position.set(0, -5000, 0); 
    scene.add(filmRibbon);

    // --- Interaction State ---
    let targetX = 0;
    let targetY = 0;
    let scrollProgress = 0;
    
    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("scroll", onScroll);
    onScroll();

    // --- Animation Loop ---
    let frameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // --- Custom Snaking Film Animation ---
      // Flow the texture downwards continuously (slowed down)
      filmTexture.offset.y -= delta * 0.04;
      
      // Gently sway the entire massive ribbon left and right
      filmRibbon.position.x = Math.sin(time * 0.3) * 100;

      // Slow pulsing of light leaks
      leaks.forEach((leak, i) => { 
        leak.scale.y = 1 + Math.sin(time * 0.5 + i) * 0.3;
        leak.rotation.z += delta * 0.05;
      });
      
      // Slowly drift dust
      dust.position.y += delta * 20;
      if (dust.position.y > 5000) dust.position.y = 0; // Loop dust
      dust.rotation.y += delta * 0.02;

      // --- Camera Flight Path ---
      const totalDistance = 12000; // dive deep down the ribbon
      const targetCameraY = 1000 - (scrollProgress * totalDistance);
      
      camera.position.y += (targetCameraY - camera.position.y) * 0.05;
      camera.position.x += (targetX * 300 - camera.position.x) * 0.05;
      camera.lookAt(camera.position.x, camera.position.y - 1000, -500);

      renderer.render(scene, camera);
    };
    
    animate();

    // --- Resize Handler ---
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      scene.traverse((object) => {
        if ((object as THREE.Mesh).isMesh || (object as THREE.Points).isPoints) {
            const mesh = object as any;
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
              if (Array.isArray(mesh.material)) {
                  mesh.material.forEach((m: any) => m.dispose());
              } else {
                  mesh.material.dispose();
              }
            }
        }
      });
      filmTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={mountRef} 
      className="fixed inset-0 z-[-1] pointer-events-none bg-black"
    />
  );
}

