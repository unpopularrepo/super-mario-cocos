import { _decorator, Component, Node, Vec3, Collider2D, Contact2DType, IPhysics2DContact, AudioSource, Animation } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Coin')
export class Coin extends Component {
    @property
    rotationSpeed: number = 180;

    @property
    floatAmplitude: number = 5;

    @property
    floatSpeed: number = 2;

    @property(AudioSource)
    collectSound: AudioSource = null;

    private startY: number = 0;
    private time: number = 0;
    private animation: Animation = null;

    onLoad() {
        this.startY = this.node.position.y;
        this.animation = this.node.getComponent(Animation);

        const collider = this.node.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        const otherNode = otherCollider.node;

        if (otherNode.name === 'Player' || otherNode.name === 'Mario') {
            this.collect();
        }
    }

    update(deltaTime: number) {
        this.time += deltaTime;

        // 上下浮动效果
        const floatOffset = Math.sin(this.time * this.floatSpeed) * this.floatAmplitude;
        const currentPos = this.node.position;
        this.node.setPosition(currentPos.x, this.startY + floatOffset, currentPos.z);

        // 旋转动画（如果没有Animation组件的话）
        if (!this.animation) {
            const currentRotation = this.node.eulerAngles;
            this.node.setRotationFromEuler(currentRotation.x, currentRotation.y + this.rotationSpeed * deltaTime, currentRotation.z);
        }
    }

    collect() {
        if (this.collectSound) {
            this.collectSound.play();
        }

        GameManager.instance?.addScore(100);
        GameManager.instance?.addCoin();

        this.node.destroy();
    }
}

import { GameManager } from './GameManager';
