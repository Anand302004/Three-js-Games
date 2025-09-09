import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  AfterViewInit,
  HostListener
} from '@angular/core';
import * as THREE from 'three';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-snack-game',
  imports: [RouterLink],
  templateUrl: './snack-game.component.html',
  styleUrl: './snack-game.component.css'
})
export class SnackGameComponent implements OnInit, AfterViewInit {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;

  private snake: THREE.Mesh[] = [];
  private food!: THREE.Mesh;
  private score = 0;
  private direction: string = 'right';
  private gameOver = false;

  private readonly SNAKE_SIZE = 1;
  private readonly FOOD_SIZE = 1;
  private readonly gameLoopInterval = 100;
  private lastUpdateTime = 0;

  private scoreDisplay!: HTMLElement;
  private gameOverDisplay!: HTMLElement;

  ngOnInit(): void {
    this.initScene();
    this.resetGame();
    this.animate(0);
  }

  ngAfterViewInit(): void {
    this.scoreDisplay = document.getElementById('score-display')!;
    this.gameOverDisplay = document.getElementById('game-over-display')!;
  }

  private initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasRef.nativeElement,
      antialias: true
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);

    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    this.scene.add(directionalLight);

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshLambertMaterial({ color: 0x808080 })
    );
    plane.rotation.x = -Math.PI / 2;
    this.scene.add(plane);

    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xcccccc });
    const wallGeoH = new THREE.BoxGeometry(50, 5, 1);
    const wallGeoV = new THREE.BoxGeometry(1, 5, 50);

    const walls = [
      [0, 2.5, -25, wallGeoH],
      [0, 2.5, 25, wallGeoH],
      [-25, 2.5, 0, wallGeoV],
      [25, 2.5, 0, wallGeoV]
    ];

    for (const [x, y, z, geo] of walls) {
      const wall = new THREE.Mesh(geo as THREE.BufferGeometry, wallMaterial);
      wall.position.set(x as number, y as number, z as number);
      this.scene.add(wall);
    }
  }

  private createSnake() {
    for (let i = 0; i < 5; i++) {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(this.SNAKE_SIZE, this.SNAKE_SIZE, this.SNAKE_SIZE),
        new THREE.MeshLambertMaterial({ color: 0x00ff00 })
      );
      cube.position.set(-i * this.SNAKE_SIZE, this.SNAKE_SIZE / 2, 0);
      this.snake.push(cube);
      this.scene.add(cube);
    }
  }

  private createFood() {
    if (this.food) {
      this.scene.remove(this.food);
    }

    this.food = new THREE.Mesh(
      new THREE.SphereGeometry(this.FOOD_SIZE / 2, 16, 16),
      new THREE.MeshLambertMaterial({ color: 0xff0000 })
    );

    this.food.position.set(
      Math.round((Math.random() - 0.5) * 40),
      this.FOOD_SIZE / 2,
      Math.round((Math.random() - 0.5) * 40)
    );

    this.scene.add(this.food);
  }

  private resetGame() {
    this.snake.forEach(s => this.scene.remove(s));
    this.snake = [];
    this.createSnake();
    this.createFood();
    this.score = 0;
    this.direction = 'right';
    this.gameOver = false;
    if (this.scoreDisplay) this.scoreDisplay.textContent = 'Score: 0';
    if (this.gameOverDisplay) this.gameOverDisplay.style.display = 'none';
  }

  private updateSnakePosition() {
    const head = this.snake[0];
    const newHeadPosition = head.position.clone();

    switch (this.direction) {
      case 'up': newHeadPosition.z -= this.SNAKE_SIZE; break;
      case 'down': newHeadPosition.z += this.SNAKE_SIZE; break;
      case 'left': newHeadPosition.x -= this.SNAKE_SIZE; break;
      case 'right': newHeadPosition.x += this.SNAKE_SIZE; break;
    }

    for (let i = this.snake.length - 1; i > 0; i--) {
      this.snake[i].position.copy(this.snake[i - 1].position);
    }

    head.position.copy(newHeadPosition);
  }

  private checkCollision() {
    const head = this.snake[0];

    if (
      head.position.x > 24 ||
      head.position.x < -24 ||
      head.position.z > 24 ||
      head.position.z < -24
    ) {
      this.gameOver = true;
      this.gameOverDisplay.style.display = 'block';
      return;
    }

    for (let i = 1; i < this.snake.length; i++) {
      if (
        head.position.x === this.snake[i].position.x &&
        head.position.z === this.snake[i].position.z
      ) {
        this.gameOver = true;
        this.gameOverDisplay.style.display = 'block';
        return;
      }
    }

    if (
      Math.abs(head.position.x - this.food.position.x) < 1 &&
      Math.abs(head.position.z - this.food.position.z) < 1
    ) {
      this.score++;
      this.scoreDisplay.textContent = `Score: ${this.score}`;
      this.createFood();

      const tail = this.snake[this.snake.length - 1];
      const newSegment = new THREE.Mesh(
        new THREE.BoxGeometry(this.SNAKE_SIZE, this.SNAKE_SIZE, this.SNAKE_SIZE),
        new THREE.MeshLambertMaterial({ color: 0x00ff00 })
      );
      newSegment.position.copy(tail.position);
      this.snake.push(newSegment);
      this.scene.add(newSegment);
    }
  }

  private animate = (time: number) => {
    requestAnimationFrame(this.animate);

    if (this.gameOver) return;

    if (time - this.lastUpdateTime > this.gameLoopInterval) {
      this.lastUpdateTime = time;
      this.updateSnakePosition();
      this.checkCollision();
    }

    this.camera.position.set(0, 40, 0);
    this.camera.lookAt(0, 0, 0);
    this.renderer.render(this.scene, this.camera);
  };

  @HostListener('window:resize')
  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (this.gameOver) {
      if (event.key === 'r') {
        this.resetGame();
      }
      return;
    }

    switch (event.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        if (this.direction !== 'down') this.direction = 'up';
        break;
      case 's':
      case 'arrowdown':
        if (this.direction !== 'up') this.direction = 'down';
        break;
      case 'a':
      case 'arrowleft':
        if (this.direction !== 'right') this.direction = 'left';
        break;
      case 'd':
      case 'arrowright':
        if (this.direction !== 'left') this.direction = 'right';
        break;
    }
  }
}