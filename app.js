(() => {
  if (!window.THREE) {
    console.error("Three.js failed to load.");
    return;
  }

  const THREE = window.THREE;
  const container = document.querySelector(".posters");
  const loadStatus = document.querySelector(".load-status");
  const loadNumber = document.querySelector(".load-status__number");

  const SETTINGS = {
    columns: 5,
    rows: 7,
    cardWidth: 51,
    cardHeight: 69,
    gapX: 4,
    gapY: 4,
    radius: 1.35,
    baseSpeed: 6.2
  };

  const PHOTOS = [
    "./assets/photos/xander-01.jpg",
    "./assets/photos/xander-02.jpg",
    "./assets/photos/xander-03.jpg",
    "./assets/photos/xander-04.jpg",
    "./assets/photos/xander-05.jpg",
    "./assets/photos/xander-06.jpg",
    "./assets/photos/xander-07.jpg",
    "./assets/photos/xander-08.jpg",
    "./assets/photos/xander-09.jpg",
    "./assets/photos/xander-10.jpg",
    "./assets/photos/xander-11.jpg",
    "./assets/photos/xander-12.jpg",
    "./assets/photos/xander-13.jpg",
    "./assets/photos/xander-14.jpg",
    "./assets/photos/xander-15.jpg",
    "./assets/photos/xander-16.jpg",
    "./assets/photos/xander-17.jpg",
    "./assets/photos/xander-18.jpg",
    "./assets/photos/xander-19.jpg",
    "./assets/photos/xander-20.jpg",
    "./assets/photos/xander-21.jpg",
    "./assets/photos/xander-22.jpg",
    "./assets/photos/xander-23.jpg",
    "./assets/photos/xander-24.jpg",
    "./assets/photos/xander-25.jpg",
    "./assets/photos/xander-26.jpg",
    "./assets/photos/xander-27.jpg",
    "./assets/photos/xander-28.jpg",
    "./assets/photos/xander-29.jpg",
    "./assets/photos/xander-30.jpg",
    "./assets/photos/xander-31.jpg",
    "./assets/photos/xander-32.jpg",
    "./assets/photos/xander-33.jpg",
    "./assets/photos/xander-34.jpg",
    "./assets/photos/xander-35.jpg",
    "./assets/photos/xander-36.jpg"
  ];

  const rowStep = SETTINGS.cardHeight + SETTINGS.gapY;
  const colStep = SETTINGS.cardWidth + SETTINGS.gapX;
  const loopHeight = SETTINGS.rows * rowStep;
  const targetAspect = SETTINGS.cardWidth / SETTINGS.cardHeight;

  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 1);
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(71, 1, 0.1, 1000);
  camera.position.set(0, SETTINGS.cardHeight * 0.98, 124);
  camera.rotation.x = 0.59;

  const wall = new THREE.Group();
  const totalWidth =
    (SETTINGS.columns - 1) * colStep + SETTINGS.cardWidth;

  wall.position.x = -totalWidth / 2 + SETTINGS.cardWidth / 2;
  scene.add(wall);

  const geometry = createRoundedGeometry(
    SETTINGS.cardWidth,
    SETTINGS.cardHeight,
    SETTINGS.radius
  );

  const rows = [];
  const allCards = [];
  const textures = [];
  let textureDeck = [];

  buildWall();
  loadPhotos();

  function buildWall() {
    for (let rowIndex = 0; rowIndex < SETTINGS.rows; rowIndex++) {
      const row = new THREE.Group();
      row.position.y = rowIndex * rowStep;
      row.userData.cards = [];
      row.userData.lastIndices = [];
      wall.add(row);
      rows.push(row);

      for (let colIndex = 0; colIndex < SETTINGS.columns; colIndex++) {
        const material = new THREE.MeshBasicMaterial({
          color: 0x131313
        });

        const card = new THREE.Mesh(geometry, material);
        card.position.x = colIndex * colStep;

        const direction = (rowIndex + colIndex) % 2 === 0 ? 1 : -1;
        card.position.z = direction * 0.55;
        card.rotation.z = THREE.MathUtils.degToRad(direction * 0.28);

        row.add(card);
        row.userData.cards.push(card);
        allCards.push(card);
      }
    }
  }

  function loadPhotos() {
    const loader = new THREE.TextureLoader();
    let loaded = 0;

    PHOTOS.forEach((url, index) => {
      loader.load(
        url,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy()
          );

          applyCoverCrop(texture, targetAspect);
          textures[index] = texture;

          loaded += 1;
          if (loadNumber) loadNumber.textContent = String(loaded);

          if (loaded === PHOTOS.length) {
            initializeTextureAssignments();

            if (loadStatus) {
              loadStatus.classList.add("is-complete");
            }
          }
        },
        undefined,
        (error) => {
          console.error(`Could not load ${url}`, error);
        }
      );
    });
  }

  function initializeTextureAssignments() {
    textureDeck = shuffledIndices(textures.length);

    allCards.forEach((card, index) => {
      const texIndex = textureDeck[index % textureDeck.length];
      setCardTexture(card, texIndex);
    });

    rows.forEach((row) => {
      row.userData.lastIndices = row.userData.cards.map((card) => card.userData.textureIndex);
    });
  }

  function setCardTexture(card, textureIndex) {
    const texture = textures[textureIndex];
    if (!texture) return;

    card.material.map = texture;
    card.material.color.setHex(0xffffff);
    card.material.needsUpdate = true;
    card.userData.textureIndex = textureIndex;
  }

  function shuffledIndices(length) {
    const array = Array.from({ length }, (_, i) => i);

    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
  }

  function assignRandomTexturesToRow(row) {
    if (!textures.length) return;

    const previous = new Set(row.userData.lastIndices || []);
    const freshPool = shuffledIndices(textures.length).filter((index) => !previous.has(index));
    const fullPool = freshPool.concat(shuffledIndices(textures.length));

    const chosen = [];

    row.userData.cards.forEach((card, cardIndex) => {
      let textureIndex = fullPool[cardIndex];

      if (chosen.includes(textureIndex)) {
        const fallback = shuffledIndices(textures.length).find((idx) => !chosen.includes(idx));
        if (typeof fallback === "number") textureIndex = fallback;
      }

      chosen.push(textureIndex);
      setCardTexture(card, textureIndex);
    });

    row.userData.lastIndices = chosen;
  }

  function applyCoverCrop(texture, cardAspect) {
    const image = texture.image;
    if (!image || !image.width || !image.height) return;

    const imageAspect = image.width / image.height;

    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1, 1);
    texture.offset.set(0, 0);

    if (imageAspect > cardAspect) {
      const visibleWidth = cardAspect / imageAspect;
      texture.repeat.x = visibleWidth;
      texture.offset.x = (1 - visibleWidth) / 2;
    } else if (imageAspect < cardAspect) {
      const visibleHeight = imageAspect / cardAspect;
      texture.repeat.y = visibleHeight;
      texture.offset.y = (1 - visibleHeight) / 2;
    }

    texture.needsUpdate = true;
  }

  function createRoundedGeometry(width, height, radius) {
    const shape = new THREE.Shape();

    const left = -width / 2;
    const right = width / 2;
    const bottom = -height / 2;
    const top = height / 2;

    shape.moveTo(left + radius, bottom);
    shape.lineTo(right - radius, bottom);
    shape.quadraticCurveTo(right, bottom, right, bottom + radius);
    shape.lineTo(right, top - radius);
    shape.quadraticCurveTo(right, top, right - radius, top);
    shape.lineTo(left + radius, top);
    shape.quadraticCurveTo(left, top, left, top - radius);
    shape.lineTo(left, bottom + radius);
    shape.quadraticCurveTo(left, bottom, left + radius, bottom);

    const geometry = new THREE.ShapeGeometry(shape, 14);
    const positions = geometry.attributes.position;
    const uvs = geometry.attributes.uv;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);

      uvs.setXY(
        i,
        (x + width / 2) / width,
        (y + height / 2) / height
      );
    }

    uvs.needsUpdate = true;
    return geometry;
  }

  let wallY = -rowStep * 1.40;
  let currentSpeed = prefersReducedMotion ? 0 : SETTINGS.baseSpeed;
  let targetSpeed = currentSpeed;

  let dragging = false;
  let previousPointerY = 0;
  let pointerNX = 0;
  let pointerNY = 0;

  const clock = new THREE.Clock();

  function recycleRows() {
    for (const row of rows) {
      const worldY = row.position.y + wallY;

      if (worldY > loopHeight - rowStep * 0.9) {
        row.position.y -= loopHeight;
        assignRandomTexturesToRow(row);
      } else if (worldY < -rowStep * 2.3) {
        row.position.y += loopHeight;
        assignRandomTexturesToRow(row);
      }
    }
  }

  function handleWheel(event) {
    event.preventDefault();

    const impulse = THREE.MathUtils.clamp(
      event.deltaY * 0.055,
      -30,
      30
    );

    targetSpeed += impulse;

    clearTimeout(handleWheel.timer);
    handleWheel.timer = setTimeout(() => {
      targetSpeed = prefersReducedMotion ? 0 : SETTINGS.baseSpeed;
    }, 160);
  }

  function handlePointerDown(event) {
    dragging = true;
    previousPointerY = event.clientY;
    renderer.domElement.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    pointerNX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerNY = (event.clientY / window.innerHeight) * 2 - 1;

    if (!dragging) return;

    const deltaY = event.clientY - previousPointerY;
    wallY -= deltaY * 0.13;

    targetSpeed = THREE.MathUtils.clamp(
      -deltaY * 2.25,
      -38,
      38
    );

    previousPointerY = event.clientY;
  }

  function handlePointerUp() {
    dragging = false;

    setTimeout(() => {
      targetSpeed = prefersReducedMotion ? 0 : SETTINGS.baseSpeed;
    }, 90);
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;

    if (width < 700) {
      camera.position.z = 136;
      camera.position.y = SETTINGS.cardHeight * 0.88;
      camera.fov = 72;
      wall.position.x = -totalWidth / 2 + SETTINGS.cardWidth / 2;
    } else {
      camera.position.z = 124;
      camera.position.y = SETTINGS.cardHeight * 0.98;
      camera.fov = 71;
      wall.position.x = -totalWidth / 2 + SETTINGS.cardWidth / 2;
    }

    camera.updateProjectionMatrix();
  }

  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    currentSpeed = THREE.MathUtils.damp(
      currentSpeed,
      targetSpeed,
      4.6,
      delta
    );

    if (!dragging) {
      wallY += currentSpeed * delta;
    }

    if (wallY > rowStep * 1.6) {
      wallY -= loopHeight;
    } else if (wallY < -loopHeight) {
      wallY += loopHeight;
    }

    wall.position.y = wallY;
    recycleRows();

    const targetCameraX = pointerNX * 2.4;
    const baseCameraY =
      window.innerWidth < 700
        ? SETTINGS.cardHeight * 0.88
        : SETTINGS.cardHeight * 0.98;

    const targetCameraY = baseCameraY - pointerNY * 1.35;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetCameraX,
      2.5,
      delta
    );

    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      targetCameraY,
      2.5,
      delta
    );

    renderer.render(scene, camera);
  }

  renderer.domElement.addEventListener("wheel", handleWheel, {
    passive: false
  });

  renderer.domElement.addEventListener("pointerdown", handlePointerDown);
  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
  window.addEventListener("pointercancel", handlePointerUp);
  window.addEventListener("resize", resize);

  resize();
  wall.position.y = wallY;
  animate();
})();
