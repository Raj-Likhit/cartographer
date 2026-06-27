/**
 * FirstPersonController - third-person movement controller.
 * The name stays stable because the rest of the game already depends on it.
 */
import * as THREE from 'three';
import { InputManager } from '../core/InputManager';
import { GAME } from '../types';

export class FirstPersonController {
  public readonly position = new THREE.Vector3();
  private camera: THREE.PerspectiveCamera;
  private input: InputManager;
  private yaw = 0;
  private pitch = 0.18;
  private facingYaw = 0;
  private lookSensitivityScale = 1;
  private viewMode: 'third' | 'first' = 'third';
  private lookYawVelocity = 0;
  private lookPitchVelocity = 0;

  private readonly moveDir = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly velocity = new THREE.Vector3();
  private readonly cameraTarget = new THREE.Vector3();
  private readonly desiredCameraPos = new THREE.Vector3();
  private readonly lookDirection = new THREE.Vector3();
  private walkTime = 0;
  private airHeight = 0;
  private verticalVelocity = 0;
  private grounded = true;
  private crouchAmount = 0;
  private sprintAmount = 0;
  private sprintEnergy = 1;
  private sprintCooldown = 0;

  private currentFOV: number;
  private targetFOV: number;

  constructor(camera: THREE.PerspectiveCamera, input: InputManager) {
    this.camera = camera;
    this.input = input;
    this.currentFOV = GAME.FOV_DEFAULT;
    this.targetFOV = GAME.FOV_DEFAULT;

    this.position.set(
      GAME.OUTPOST_POSITION[0],
      GAME.PLAYER_HEIGHT,
      GAME.OUTPOST_POSITION[2]
    );
    this.placeCamera(true);
  }

  update(dt: number, canMove: boolean): void {
    if (this.input.isLocked()) {
      this.yaw -= this.input.mouseDelta.x * GAME.MOUSE_SENSITIVITY * this.lookSensitivityScale;
      this.pitch -= this.input.mouseDelta.y * GAME.MOUSE_SENSITIVITY * this.lookSensitivityScale;
    }

    const desiredYawVelocity =
      ((this.input.isDown('lookLeft') ? 1 : 0) - (this.input.isDown('lookRight') ? 1 : 0)) *
      GAME.KEYBOARD_LOOK_SPEED *
      this.lookSensitivityScale;
    const desiredPitchVelocity =
      ((this.input.isDown('lookUp') ? 1 : 0) - (this.input.isDown('lookDown') ? 1 : 0)) *
      GAME.KEYBOARD_LOOK_SPEED *
      0.55 *
      this.lookSensitivityScale;
    const lookSmoothing = Math.min(1, dt * 13);
    this.lookYawVelocity += (desiredYawVelocity - this.lookYawVelocity) * lookSmoothing;
    this.lookPitchVelocity += (desiredPitchVelocity - this.lookPitchVelocity) * lookSmoothing;
    this.yaw += this.lookYawVelocity * dt;
    this.pitch += this.lookPitchVelocity * dt;
    this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
    this.pitch = Math.max(-0.45, Math.min(0.82, this.pitch));

    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.right.set(-this.forward.z, 0, this.forward.x);

    const wantsCrouch = canMove && this.input.isDown('crouch') && this.grounded;
    const wantsSprint = canMove &&
      this.input.isDown('sprint') &&
      !wantsCrouch &&
      this.grounded &&
      this.sprintEnergy > 0 &&
      this.sprintCooldown <= 0;
    this.crouchAmount += ((wantsCrouch ? 1 : 0) - this.crouchAmount) * Math.min(1, dt * 10);
    this.sprintAmount += ((wantsSprint ? 1 : 0) - this.sprintAmount) * Math.min(1, dt * 8);

    if (this.sprintCooldown > 0) {
      this.sprintCooldown = Math.max(0, this.sprintCooldown - dt);
      if (this.sprintCooldown <= 0) this.sprintEnergy = 1;
    }

    if (canMove && this.input.justPressed('jump') && this.grounded && this.crouchAmount < 0.45) {
      this.verticalVelocity = GAME.JUMP_VELOCITY;
      this.grounded = false;
    }

    if (!this.grounded || this.verticalVelocity > 0) {
      this.verticalVelocity -= GAME.GRAVITY * dt;
      this.airHeight += this.verticalVelocity * dt;
      if (this.airHeight <= 0) {
        this.airHeight = 0;
        this.verticalVelocity = 0;
        this.grounded = true;
      }
    }

    if (canMove) {
      this.moveDir.set(0, 0, 0);

      if (this.input.isDown('forward')) this.moveDir.add(this.forward);
      if (this.input.isDown('backward')) this.moveDir.sub(this.forward);
      if (this.input.isDown('left')) this.moveDir.sub(this.right);
      if (this.input.isDown('right')) this.moveDir.add(this.right);

      if (this.moveDir.lengthSq() > 0) {
        this.moveDir.normalize();
        this.facingYaw = Math.atan2(-this.moveDir.x, -this.moveDir.z);

        if (wantsSprint && this.sprintCooldown <= 0) {
          this.sprintEnergy = Math.max(0, this.sprintEnergy - dt / GAME.SPRINT_DURATION);
          if (this.sprintEnergy <= 0) {
            this.sprintCooldown = GAME.SPRINT_COOLDOWN_SECONDS;
            this.sprintAmount = 0;
          }
        } else if (this.sprintCooldown <= 0) {
          this.sprintEnergy = Math.min(1, this.sprintEnergy + dt / GAME.SPRINT_RECOVERY_SECONDS);
        }

        const speed =
          GAME.PLAYER_SPEED *
          (1 + this.sprintAmount * (GAME.SPRINT_MULTIPLIER - 1)) *
          (this.crouchAmount > 0.15 ? GAME.CROUCH_SPEED_MULTIPLIER : 1);
        const desiredVelocity = this.moveDir.multiplyScalar(speed);
        this.velocity.lerp(desiredVelocity, Math.min(1, dt * 8.5));
        this.walkTime += dt * this.velocity.length() * (this.crouchAmount > 0.15 ? 1.05 : 1.45 + this.sprintAmount * 0.55);
      } else {
        this.velocity.multiplyScalar(Math.max(0, 1 - dt * 7.5));
        if (this.sprintCooldown <= 0) {
          this.sprintEnergy = Math.min(1, this.sprintEnergy + dt / GAME.SPRINT_RECOVERY_SECONDS);
        }
      }

      this.targetFOV = this.crouchAmount > 0.12
        ? GAME.FOV_CROUCH
        : this.sprintAmount > 0.12 && this.velocity.lengthSq() > 0.2
          ? GAME.FOV_SPRINT
          : GAME.FOV_DEFAULT;
    } else {
      this.velocity.multiplyScalar(Math.max(0, 1 - dt * 9));
      this.sprintAmount += (0 - this.sprintAmount) * Math.min(1, dt * 8);
      if (this.sprintCooldown <= 0) {
        this.sprintEnergy = Math.min(1, this.sprintEnergy + dt / GAME.SPRINT_RECOVERY_SECONDS);
      }
      this.targetFOV = this.crouchAmount > 0.1 ? GAME.FOV_CROUCH : GAME.FOV_DEFAULT;
    }

    this.position.addScaledVector(this.velocity, dt);

    const half = GAME.WORLD_HALF - 2;
    this.position.x = Math.max(-half, Math.min(half, this.position.x));
    this.position.z = Math.max(-half, Math.min(half, this.position.z));
    const bob = this.grounded
      ? Math.sin(this.walkTime * Math.PI * 2) * Math.min(0.035, this.velocity.length() * 0.008)
      : 0;
    this.position.y = GAME.PLAYER_HEIGHT + this.airHeight + bob - this.crouchAmount * GAME.CROUCH_HEIGHT_OFFSET;

    this.currentFOV += (this.targetFOV - this.currentFOV) * Math.min(1, dt * 6.5);
    this.camera.fov = this.currentFOV;
    this.camera.updateProjectionMatrix();
    this.placeCamera(false, dt);
  }

  private placeCamera(immediate: boolean, dt = 0.05): void {
    this.camera.up.set(0, 1, 0);
    this.camera.rotation.z = 0;
    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));

    if (this.viewMode === 'first') {
      const eyeHeight = 0.18 - this.crouchAmount * 0.12;
      const desiredY = this.position.y + eyeHeight;
      this.desiredCameraPos.set(this.position.x, desiredY, this.position.z);
      if (immediate) {
        this.camera.position.copy(this.desiredCameraPos);
      } else {
        this.camera.position.lerp(this.desiredCameraPos, Math.min(1, dt * 12));
      }

      const pitchCos = Math.cos(this.pitch);
      this.lookDirection.set(
        -Math.sin(this.yaw) * pitchCos,
        Math.sin(this.pitch),
        -Math.cos(this.yaw) * pitchCos
      );
      this.cameraTarget.copy(this.camera.position).addScaledVector(this.lookDirection, 8);
      this.camera.lookAt(this.cameraTarget);
      return;
    }

    const distance = this.currentFOV <= GAME.FOV_SKETCH + 1
      ? GAME.THIRD_PERSON_DISTANCE * 0.76
      : GAME.THIRD_PERSON_DISTANCE;
    const height = GAME.THIRD_PERSON_HEIGHT + this.pitch * 2.0 - this.crouchAmount * 0.32;
    const targetHeight = GAME.THIRD_PERSON_TARGET_HEIGHT + this.pitch * 0.35 - this.crouchAmount * 0.25;

    this.desiredCameraPos.copy(this.position)
      .addScaledVector(this.forward, -distance)
      .setY(this.position.y + height);

    this.cameraTarget.copy(this.position);
    this.cameraTarget.y = this.position.y + targetHeight;

    if (immediate) {
      this.camera.position.copy(this.desiredCameraPos);
    } else {
      this.camera.position.lerp(this.desiredCameraPos, Math.min(1, dt * 7.5));
    }
    this.camera.lookAt(this.cameraTarget);
  }

  setTargetFOV(fov: number): void {
    this.targetFOV = fov;
  }

  setLookSensitivityScale(scale: number): void {
    this.lookSensitivityScale = Math.max(0.4, Math.min(1.8, scale));
  }

  toggleViewMode(): 'third' | 'first' {
    this.viewMode = this.viewMode === 'third' ? 'first' : 'third';
    this.placeCamera(true);
    return this.viewMode;
  }

  getViewMode(): 'third' | 'first' {
    return this.viewMode;
  }

  getYaw(): number {
    return this.yaw;
  }

  getFacingYaw(): number {
    return this.facingYaw;
  }

  getForward(): THREE.Vector3 {
    return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }

  getMoveForward(): THREE.Vector3 {
    return new THREE.Vector3(-Math.sin(this.facingYaw), 0, -Math.cos(this.facingYaw));
  }

  getSpeed(): number {
    return this.velocity.length();
  }

  getWalkPhase(): number {
    return this.walkTime;
  }

  isCrouching(): boolean {
    return this.crouchAmount > 0.2;
  }

  getCrouchAmount(): number {
    return this.crouchAmount;
  }

  getSprintAmount(): number {
    return this.sprintAmount;
  }

  getSprintEnergy(): number {
    return this.sprintEnergy;
  }

  getSprintCooldownPercent(): number {
    if (this.sprintCooldown <= 0) return 0;
    return this.sprintCooldown / GAME.SPRINT_COOLDOWN_SECONDS;
  }

  isSprinting(): boolean {
    return this.sprintAmount > 0.2 && this.velocity.lengthSq() > 0.2;
  }

  isJumping(): boolean {
    return !this.grounded || this.airHeight > 0.04;
  }

  lockPointer(element: HTMLElement): void {
    this.input.requestLock(element);
  }

  resetToOutpost(): void {
    this.position.set(
      GAME.OUTPOST_POSITION[0],
      GAME.PLAYER_HEIGHT,
      GAME.OUTPOST_POSITION[2]
    );
    this.velocity.set(0, 0, 0);
    this.airHeight = 0;
    this.verticalVelocity = 0;
    this.grounded = true;
    this.crouchAmount = 0;
    this.sprintAmount = 0;
    this.sprintEnergy = 1;
    this.sprintCooldown = 0;
    this.lookYawVelocity = 0;
    this.lookPitchVelocity = 0;
    this.walkTime = 0;
    this.yaw = 0;
    this.pitch = 0.18;
    this.facingYaw = 0;
    this.placeCamera(true);
  }
}
