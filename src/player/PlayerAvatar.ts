/**
 * PlayerAvatar - hand-painted anime-inspired third-person character renderer.
 */
import * as THREE from 'three';

type AvatarPose = 'idle' | 'walk' | 'crouch' | 'jump' | 'sketch';
type AvatarTextures = Record<AvatarPose, THREE.CanvasTexture[]>;

function textureFromCanvas(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 80;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(80, 40, 6, 80, 40, 72);
  gradient.addColorStop(0, 'rgba(4, 6, 10, 0.44)');
  gradient.addColorStop(0.45, 'rgba(4, 6, 10, 0.24)');
  gradient.addColorStop(1, 'rgba(4, 6, 10, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 160, 80);
  return textureFromCanvas(canvas);
}

function filledPath(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  fill: CanvasGradient | string,
  stroke = '#101820',
  width = 5
): void {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawFilledLimb(
  ctx: CanvasRenderingContext2D,
  a: [number, number],
  b: [number, number],
  c: [number, number],
  d: [number, number],
  fill: string
): void {
  filledPath(ctx, [a, b, c, d], fill, '#101820', 4.5);
}

function createAvatarFrame(frame: number, pose: AvatarPose): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const step = Math.sin(frame * Math.PI * 2);
  const counter = Math.cos(frame * Math.PI * 2);
  const walking = pose === 'walk';
  const crouching = pose === 'crouch';
  const jumping = pose === 'jump';
  const sketching = pose === 'sketch';
  const bob = walking ? Math.abs(step) * -6 : jumping ? -18 : sketching ? 1.5 : Math.sin(frame * Math.PI * 2) * 1.2;
  const crouch = crouching ? 1 : 0;
  const lean = jumping ? 7 : crouching ? -7 : walking ? step * 2.4 : 0;
  const stride = walking ? step : jumping ? 0.4 : crouching ? 0.22 : 0;

  const ink = '#0d141c';
  const skin = '#e8c486';
  const blush = '#9f565b';
  const hair = '#101722';
  const coatDeep = '#143645';
  const coatMid = '#327070';
  const coatLight = '#78a79a';
  const haori = '#edf0df';
  const red = '#d4433b';
  const gold = '#e7a83b';

  const headY = 72 + bob + crouch * 36;
  const shoulderY = 132 + bob + crouch * 34;
  const waistY = 196 + bob + crouch * 42;
  const hipY = 228 + bob + crouch * 45;
  const ankleY = 325 + bob + crouch * 12 - (jumping ? 20 : 0);

  // Back scarf and coat tails, painted before the body for depth.
  ctx.strokeStyle = ink;
  ctx.lineWidth = 19;
  ctx.beginPath();
  ctx.moveTo(91 + lean, shoulderY - 8);
  ctx.bezierCurveTo(61 - stride * 22, shoulderY + 16, 44 - stride * 38, waistY + 15, 28 - stride * 48, hipY + 40);
  ctx.stroke();

  ctx.strokeStyle = red;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(91 + lean, shoulderY - 8);
  ctx.bezierCurveTo(61 - stride * 22, shoulderY + 16, 44 - stride * 38, waistY + 15, 28 - stride * 48, hipY + 40);
  ctx.stroke();

  const coatGradient = ctx.createLinearGradient(64, 112, 182, 318);
  coatGradient.addColorStop(0, coatLight);
  coatGradient.addColorStop(0.42, coatMid);
  coatGradient.addColorStop(1, coatDeep);

  filledPath(ctx, [
    [68 + lean, shoulderY + 6],
    [104 + lean, shoulderY - 14],
    [129 + lean, waistY - 4],
    [96 + lean - stride * 20, ankleY - 12],
    [61 + lean - stride * 11, ankleY - 30],
  ], coatGradient, ink, 5.5);

  filledPath(ctx, [
    [188 + lean, shoulderY + 8],
    [151 + lean, shoulderY - 14],
    [126 + lean, waistY - 3],
    [160 + lean + stride * 18, ankleY - 10],
    [197 + lean + stride * 9, ankleY - 34],
  ], coatGradient, ink, 5.5);

  // Legs are broad cloth shapes instead of stick strokes.
  const legLift = jumping ? 18 : 0;
  drawFilledLimb(
    ctx,
    [93 + lean, hipY - 4],
    [119 + lean, hipY + 2],
    [107 + lean - stride * 16, ankleY - legLift],
    [80 + lean - stride * 22, ankleY - 8 - legLift],
    '#202b37'
  );
  drawFilledLimb(
    ctx,
    [134 + lean, hipY + 2],
    [161 + lean, hipY - 5],
    [178 + lean + stride * 20, ankleY - 10 + legLift * 0.25],
    [150 + lean + stride * 16, ankleY + legLift * 0.25],
    '#263242'
  );

  filledPath(ctx, [
    [77 + lean - stride * 22, ankleY - 9 - legLift],
    [109 + lean - stride * 16, ankleY - legLift],
    [101 + lean - stride * 21, ankleY + 12 - legLift],
    [68 + lean - stride * 30, ankleY + 8 - legLift],
  ], '#111821', ink, 4);
  filledPath(ctx, [
    [149 + lean + stride * 16, ankleY + legLift * 0.25],
    [182 + lean + stride * 20, ankleY - 10 + legLift * 0.25],
    [191 + lean + stride * 28, ankleY + 2 + legLift * 0.25],
    [158 + lean + stride * 21, ankleY + 12 + legLift * 0.25],
  ], '#111821', ink, 4);

  // Wide sleeves and wrapped arms.
  const armSwing = walking ? counter * 14 : jumping ? -10 : sketching ? 0 : 2;
  filledPath(ctx, [
    [71 + lean, shoulderY + 18],
    [98 + lean, shoulderY + 6],
    [88 + lean - armSwing, waistY + 20],
    [57 + lean - armSwing * 1.1, waistY + 30],
  ], haori, ink, 5);
  filledPath(ctx, [
    [157 + lean, shoulderY + 5],
    [187 + lean, shoulderY + 22],
    [201 + lean + armSwing, waistY + 31],
    [168 + lean + armSwing * 0.7, waistY + 22],
  ], haori, ink, 5);

  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(61 + lean - armSwing * 1.1, waistY + 35, 8, 10, -0.25, 0, Math.PI * 2);
  ctx.ellipse(202 + lean + armSwing, waistY + 35, 8, 10, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Main tunic, belt, and haori pattern.
  const tunic = ctx.createLinearGradient(98, shoulderY, 154, hipY);
  tunic.addColorStop(0, '#223746');
  tunic.addColorStop(0.55, '#172835');
  tunic.addColorStop(1, '#111c27');
  filledPath(ctx, [
    [88 + lean, shoulderY - 4],
    [166 + lean, shoulderY - 3],
    [158 + lean, hipY + 12],
    [128 + lean, hipY + 33],
    [96 + lean, hipY + 12],
  ], tunic, ink, 5.5);

  ctx.strokeStyle = 'rgba(237, 240, 223, 0.62)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(102 + lean, shoulderY + 8);
  ctx.lineTo(128 + lean, shoulderY + 48);
  ctx.lineTo(112 + lean, hipY + 22);
  ctx.moveTo(154 + lean, shoulderY + 9);
  ctx.lineTo(129 + lean, shoulderY + 48);
  ctx.lineTo(145 + lean, hipY + 20);
  ctx.stroke();

  ctx.fillStyle = '#111821';
  ctx.fillRect(88 + lean, waistY + 2, 81, 13);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(88 + lean, waistY + 2, 81, 13);
  ctx.fillStyle = gold;
  ctx.fillRect(121 + lean, waistY - 1, 15, 19);
  ctx.strokeRect(121 + lean, waistY - 1, 15, 19);

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(240, 201, 79, 0.42)' : 'rgba(201, 73, 61, 0.34)';
    ctx.beginPath();
    ctx.arc(82 + lean + i * 9, shoulderY + 38 + i * 18, 2.7, 0, Math.PI * 2);
    ctx.arc(173 + lean - i * 7, shoulderY + 41 + i * 19, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Neck and angular face.
  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(115 + lean, 97 + bob + crouch * 35, 25, 31, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(95 + lean, headY + 1);
  ctx.bezierCurveTo(95 + lean, headY - 31, 119 + lean, headY - 48, 145 + lean, headY - 37);
  ctx.bezierCurveTo(168 + lean, headY - 25, 171 + lean, headY + 10, 156 + lean, headY + 39);
  ctx.lineTo(130 + lean, headY + 58);
  ctx.lineTo(106 + lean, headY + 43);
  ctx.bezierCurveTo(98 + lean, headY + 31, 94 + lean, headY + 15, 95 + lean, headY + 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered hair and color glints.
  ctx.fillStyle = hair;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(83 + lean, headY - 8);
  ctx.lineTo(96 + lean, headY - 46);
  ctx.lineTo(111 + lean, headY - 35);
  ctx.lineTo(123 + lean, headY - 63);
  ctx.lineTo(136 + lean, headY - 37);
  ctx.lineTo(160 + lean, headY - 55);
  ctx.lineTo(156 + lean, headY - 23);
  ctx.lineTo(178 + lean, headY - 9);
  ctx.lineTo(156 + lean, headY - 3);
  ctx.bezierCurveTo(145 + lean, headY - 25, 116 + lean, headY - 27, 99 + lean, headY - 2);
  ctx.lineTo(87 + lean, headY + 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#29405f';
  ctx.beginPath();
  ctx.moveTo(117 + lean, headY - 47);
  ctx.lineTo(126 + lean, headY - 62);
  ctx.lineTo(134 + lean, headY - 34);
  ctx.lineTo(121 + lean, headY - 22);
  ctx.closePath();
  ctx.fill();

  // Eyes: sharper and less cartoon-round.
  ctx.fillStyle = '#fff1d5';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(115 + lean, headY + 8, 11, 6.4, -0.08, 0, Math.PI * 2);
  ctx.ellipse(145 + lean, headY + 8, 11, 6.4, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const iris = ctx.createLinearGradient(110, headY + 3, 150, headY + 14);
  iris.addColorStop(0, '#25616d');
  iris.addColorStop(1, '#9abf80');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.ellipse(116 + lean, headY + 9, 4.4, 5.4, 0, 0, Math.PI * 2);
  ctx.ellipse(144 + lean, headY + 9, 4.4, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(117 + lean, headY + 10, 2.1, 3.7, 0, 0, Math.PI * 2);
  ctx.ellipse(143 + lean, headY + 10, 2.1, 3.7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(113 + lean, headY + 5, 2, 0, Math.PI * 2);
  ctx.arc(140 + lean, headY + 5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(104 + lean, headY - 1);
  ctx.quadraticCurveTo(115 + lean, headY - 8, 128 + lean, headY - 2);
  ctx.moveTo(134 + lean, headY - 2);
  ctx.quadraticCurveTo(146 + lean, headY - 8, 158 + lean, headY - 1);
  ctx.stroke();

  ctx.strokeStyle = blush;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(130 + lean, headY + 16);
  ctx.lineTo(126 + lean, headY + 25);
  ctx.moveTo(121 + lean, headY + 38);
  ctx.quadraticCurveTo(131 + lean, headY + 42, 141 + lean, headY + 38);
  ctx.stroke();

  // Sketch case and painterly rim lights.
  ctx.fillStyle = gold;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(165 + lean, waistY + 18, 28, 41, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 244, 205, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(171 + lean, waistY + 28);
  ctx.lineTo(187 + lean, waistY + 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 244, 205, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80 + lean, shoulderY + 5);
  ctx.bezierCurveTo(91 + lean, shoulderY - 1, 103 + lean, shoulderY - 7, 116 + lean, shoulderY - 10);
  ctx.moveTo(154 + lean, shoulderY - 7);
  ctx.bezierCurveTo(172 + lean, shoulderY + 8, 184 + lean, shoulderY + 42, 190 + lean, waistY + 38);
  ctx.stroke();

  return textureFromCanvas(canvas);
}

function createTextures(): AvatarTextures {
  return {
    idle: [0, 0.5].map((f) => createAvatarFrame(f, 'idle')),
    walk: [0, 0.16, 0.33, 0.5, 0.66, 0.83].map((f) => createAvatarFrame(f, 'walk')),
    crouch: [0, 0.5].map((f) => createAvatarFrame(f, 'crouch')),
    jump: [0, 0.5].map((f) => createAvatarFrame(f, 'jump')),
    sketch: [0, 0.5].map((f) => createAvatarFrame(f, 'sketch')),
  };
}

export class PlayerAvatar {
  private readonly sprite: THREE.Sprite;
  private readonly shadow: THREE.Sprite;
  private readonly textures = createTextures();
  private lastFlip = 1;

  constructor(scene: THREE.Scene) {
    this.shadow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createShadowTexture(),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }));
    this.shadow.scale.set(1.2, 0.42, 1);
    scene.add(this.shadow);

    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.textures.idle[0],
      transparent: true,
      alphaTest: 0.025,
      depthWrite: false,
    }));
    this.sprite.scale.set(1.34, 2.62, 1);
    scene.add(this.sprite);
  }

  update(
    playerPos: THREE.Vector3,
    cameraYaw: number,
    facingYaw: number,
    speed: number,
    walkPhase: number,
    viewMode: 'third' | 'first',
    crouchAmount: number,
    sprintAmount: number,
    jumping: boolean,
    sketching: boolean
  ): void {
    const hiddenForFirstPerson = viewMode === 'first';
    const moving = speed > 0.12 && !sketching && !jumping;
    const pose: AvatarPose = sketching
      ? 'sketch'
      : jumping
        ? 'jump'
        : crouchAmount > 0.22
          ? 'crouch'
          : moving
            ? 'walk'
            : 'idle';

    const bank = this.textures[pose];
    const frameRate = pose === 'walk' ? 7 + sprintAmount * 3.5 : pose === 'crouch' ? 2.2 : 1.6;
    const frameIndex = Math.floor(walkPhase * frameRate) % bank.length;
    const mat = this.sprite.material as THREE.SpriteMaterial;
    mat.map = bank[frameIndex];
    mat.opacity = hiddenForFirstPerson ? 0 : sketching ? 0.74 : 1;
    mat.needsUpdate = true;

    const shadowMat = this.shadow.material as THREE.SpriteMaterial;
    shadowMat.opacity = hiddenForFirstPerson ? 0 : sketching ? 0.24 : jumping ? 0.2 : 0.42;

    const cameraRight = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    const facing = new THREE.Vector3(-Math.sin(facingYaw), 0, -Math.cos(facingYaw));
    const side = facing.dot(cameraRight);
    if (Math.abs(side) > 0.18 && moving) this.lastFlip = side < 0 ? -1 : 1;

    const strideBob = moving
      ? Math.abs(Math.sin(walkPhase * Math.PI * 2)) * 0.055
      : Math.sin(walkPhase * Math.PI * 2) * 0.012;
    const scaleY = jumping ? 2.66 : 2.62 - crouchAmount * 0.42 + sprintAmount * 0.08;
    const scaleX = 1.34 + (jumping ? 0.04 : 0) - crouchAmount * 0.12 + sprintAmount * 0.05;

    this.sprite.position.set(playerPos.x, playerPos.y - 0.38 + strideBob - crouchAmount * 0.08, playerPos.z);
    this.sprite.scale.set(this.lastFlip * scaleX, scaleY, 1);

    const shadowScale = jumping ? 0.76 : 1.18 + speed * 0.025 - crouchAmount * 0.14;
    this.shadow.position.set(playerPos.x, 0.06, playerPos.z);
    this.shadow.scale.set(shadowScale, 0.42 + speed * 0.008, 1);
  }
}
