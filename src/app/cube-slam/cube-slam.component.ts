import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';
import * as THREE from 'three';


@Component({
  selector: 'app-cube-slam',
  imports: [],
  templateUrl: './cube-slam.component.html',
  styleUrl: './cube-slam.component.css'
})
export class CubeSlamComponent implements OnInit, OnDestroy {
    @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef;

    private scene!: THREE.Scene;
    private camera!: THREE.PerspectiveCamera;
    private renderer!: THREE.WebGLRenderer;
    private clock = new THREE.Clock();
    private animationFrameId!: number;

    // Game Objects
    private ball!: THREE.Mesh;
    private playerPaddle!: THREE.Mesh;
    private aiPaddle!: THREE.Mesh;

    // Game State
    public playerScore = 0;
    public aiScore = 0;
    private ballVelocity = new THREE.Vector3();
    private paddleSpeed = 10;
    private ballSpeed = 15;
    private restitution = 1.05;
    private isBallInPlay = false;
    public isGameOver = false;
    private winningScore = 5;

    // UI State
    public gameResult = '';

    // Input
    private keyboard: { [key: string]: boolean } = {};

    constructor() {}

    ngOnInit(): void {
        this.init();
    }

    ngOnDestroy(): void {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }

    private init(): void {
        this.setupScene();
        this.setupLights();
        this.createArena();
        this.createPaddles();
        this.createBall();
        this.resetGame();
        this.animate();
    }

    private setupScene(): void {
        const canvas = this.canvasRef.nativeElement;
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.scene = new THREE.Scene();
        
        // Change the background color to black
        this.scene.background = new THREE.Color(0x000000); 

        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.set(0, 5, 20);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        this.renderer.setSize(width, height);
    }

    private setupLights(): void {
        const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
        this.scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7.5);
        this.scene.add(directionalLight);
    }

    private createArena(): void {
        const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.9, roughness: 0.1 });
        const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x000000, side: THREE.DoubleSide });

        // Floor
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 40), floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        this.scene.add(floor);
        
        // Add a glowing center line
        const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 1.5 }));
        centerLine.position.y = 0.05;
        this.scene.add(centerLine);

        // Walls (left, right, back)
        const wallHeight = 5;
        const wallDepth = 0.5;

        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallDepth, wallHeight, 40), wallMaterial);
        leftWall.position.set(-10, wallHeight / 2, 0);
        this.scene.add(leftWall);

        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallDepth, wallHeight, 40), wallMaterial);
        rightWall.position.set(10, wallHeight / 2, 0);
        this.scene.add(rightWall);

        const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, wallHeight, wallDepth), wallMaterial);
        backWall.position.set(0, wallHeight / 2, -20);
        this.scene.add(backWall);
    }

    private createPaddles(): void {
        const paddleGeometry = new THREE.BoxGeometry(4, 0.5, 1);
        const playerMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 1 });
        const aiMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 1 });

        this.playerPaddle = new THREE.Mesh(paddleGeometry, playerMaterial);
        this.playerPaddle.position.set(0, 0.25, 15);
        this.scene.add(this.playerPaddle);

        this.aiPaddle = new THREE.Mesh(paddleGeometry, aiMaterial);
        this.aiPaddle.position.set(0, 0.25, -15);
        this.scene.add(this.aiPaddle);
    }

    private createBall(): void {
        const ballGeometry = new THREE.SphereGeometry(0.5, 32, 32);
        const ballMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 1.5 });
        this.ball = new THREE.Mesh(ballGeometry, ballMaterial);
        this.resetBall();
        this.scene.add(this.ball);
    }

    private resetBall(direction = 1): void {
        this.ball.position.set(0, 0.5, 0);
        this.ballVelocity.set(
            (Math.random() - 0.5) * this.ballSpeed,
            0,
            direction * this.ballSpeed
        );
        this.isBallInPlay = true;
    }
    
    private checkCollisions(): void {
        const ballPos = this.ball.position;
        const paddleWidth = 2; // Half paddle width

        if (ballPos.z > 14.5 && ballPos.z < 15.5 && ballPos.x > this.playerPaddle.position.x - paddleWidth && ballPos.x < this.playerPaddle.position.x + paddleWidth) {
            this.ballVelocity.z *= -this.restitution;
            this.ballVelocity.x = (ballPos.x - this.playerPaddle.position.x) * 2;
        }

        if (ballPos.z < -14.5 && ballPos.z > -15.5 && ballPos.x > this.aiPaddle.position.x - paddleWidth && ballPos.x < this.aiPaddle.position.x + paddleWidth) {
            this.ballVelocity.z *= -this.restitution;
            this.ballVelocity.x = (ballPos.x - this.aiPaddle.position.x) * 2;
        }

        if (ballPos.x < -9.5 || ballPos.x > 9.5) {
            this.ballVelocity.x *= -1;
        }

        if (ballPos.z > 20) {
            this.aiScore++;
            this.isBallInPlay = false;
            this.checkWinCondition();
            if (!this.isGameOver) {
                setTimeout(() => this.resetBall(-1), 1000);
            }
        }
        if (ballPos.z < -20) {
            this.playerScore++;
            this.isBallInPlay = false;
            this.checkWinCondition();
            if (!this.isGameOver) {
                setTimeout(() => this.resetBall(1), 1000);
            }
        }
    }

    private checkWinCondition(): void {
        if (this.playerScore >= this.winningScore || this.aiScore >= this.winningScore) {
            this.isGameOver = true;
            this.isBallInPlay = false;
            
            if (this.playerScore >= this.winningScore) {
                this.gameResult = 'You Win!';
            } else {
                this.gameResult = 'You Lose!';
            }
        }
    }

    private handleInput(deltaTime: number): void {
        if (this.isGameOver) return;

        const moveAmount = this.paddleSpeed * deltaTime;
        if (this.keyboard['arrowleft']) {
            this.playerPaddle.position.x -= moveAmount;
        }
        if (this.keyboard['arrowright']) {
            this.playerPaddle.position.x += moveAmount;
        }
        
        this.playerPaddle.position.x = Math.max(-8, Math.min(8, this.playerPaddle.position.x));
    }

    private updateAI(deltaTime: number): void {
        if (this.isGameOver) return;

        const aiTargetX = this.ball.position.x;
        const currentX = this.aiPaddle.position.x;

        if (this.ball.position.z < -5) {
            if (currentX < aiTargetX) {
                this.aiPaddle.position.x += Math.min(this.paddleSpeed * 0.8 * deltaTime, aiTargetX - currentX);
            } else if (currentX > aiTargetX) {
                this.aiPaddle.position.x -= Math.min(this.paddleSpeed * 0.8 * deltaTime, currentX - aiTargetX);
            }
        }
        
        this.aiPaddle.position.x = Math.max(-8, Math.min(8, this.aiPaddle.position.x));
    }

    private animate = () => {
        const deltaTime = this.clock.getDelta();
        if (!this.isGameOver) {
            this.handleInput(deltaTime);
            this.updateAI(deltaTime);
            
            if (this.isBallInPlay) {
                this.ball.position.add(this.ballVelocity.clone().multiplyScalar(deltaTime));
                this.checkCollisions();
            }
        }
        this.renderer.render(this.scene, this.camera);
        this.animationFrameId = requestAnimationFrame(this.animate);
    }
    
    @HostListener('window:keydown', ['$event'])
    onKeyDown(event: KeyboardEvent): void {
        this.keyboard[event.key.toLowerCase()] = true;
        if (this.isGameOver && event.key.toLowerCase() === 'r') {
            this.resetGame();
        }
    }

    @HostListener('window:keyup', ['$event'])
    onKeyUp(event: KeyboardEvent): void {
        this.keyboard[event.key.toLowerCase()] = false;
    }

    @HostListener('window:resize', ['$event'])
    onWindowResize(): void {
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    private resetGame(): void {
        this.playerScore = 0;
        this.aiScore = 0;
        this.isGameOver = false;
        this.gameResult = '';
        this.isBallInPlay = false;
        this.resetBall();
    }
}