import { _decorator, Component, Node, Vec3, RigidBody2D, Vec2, Collider2D, Contact2DType, IPhysics2DContact } from 'cc';
const { ccclass, property } = _decorator;

export enum PowerUpType {
    MUSHROOM,
    FIRE_FLOWER,
    STAR,
    ONE_UP
}

@ccclass('PowerUp')
export class PowerUp extends Component {
    @property({ type: PowerUpType })
    type: PowerUpType = PowerUpType.MUSHROOM;

    @property
    moveSpeed: number = 60;

    @property
    bounceForce: number = 300;

    private rigidBody: RigidBody2D = null;
    private moveDirection: number = 1;
    private isActive: boolean = false;

    onLoad() {
        this.rigidBody = this.node.getComponent(RigidBody2D);

        // 注册碰撞事件
        const collider = this.node.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }

        // 延迟激活移动
        this.scheduleOnce(() => {
            this.isActive = true;
        }, 0.5);
    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        const otherNode = otherCollider.node;

        // 碰到玩家
        if (otherNode.name === 'Player' || otherNode.name === 'Mario') {
            this.collectPowerUp(otherNode);
            return;
        }

        // 碰到墙壁转向
        if (otherNode.name === 'Wall' || otherNode.name === 'Brick') {
            this.moveDirection *= -1;
        }

        // 星星碰到地面弹跳
        if (this.type === PowerUpType.STAR && 
            (otherNode.name === 'Ground' || otherNode.name === 'Platform')) {
            const currentVelocity = this.rigidBody.linearVelocity;
            this.rigidBody.linearVelocity = new Vec2(currentVelocity.x, this.bounceForce);
        }
    }

    update(deltaTime: number) {
        if (!this.isActive) return;

        // 蘑菇和星星会移动
        if (this.type === PowerUpType.MUSHROOM || 
            this.type === PowerUpType.STAR || 
            this.type === PowerUpType.ONE_UP) {
            const currentVelocity = this.rigidBody.linearVelocity;
            this.rigidBody.linearVelocity = new Vec2(this.moveDirection * this.moveSpeed, currentVelocity.y);
        }

        // 检测是否掉落到屏幕外
        if (this.node.worldPosition.y < -500) {
            this.node.destroy();
        }
    }

    collectPowerUp(playerNode: Node) {
        const player = playerNode.getComponent('Player');
        
        switch (this.type) {
            case PowerUpType.MUSHROOM:
                // 变大蘑菇 - 增加分数和能力
                GameManager.instance?.addScore(1000);
                // 可以添加玩家变大的逻辑
                break;
            case PowerUpType.FIRE_FLOWER:
                // 火焰花 - 获得发射火球能力
                GameManager.instance?.addScore(1000);
                // 可以添加火球能力的逻辑
                break;
            case PowerUpType.STAR:
                // 无敌星 - 短暂无敌
                GameManager.instance?.addScore(1000);
                // 可以添加无敌效果的逻辑
                break;
            case PowerUpType.ONE_UP:
                // 1UP蘑菇 - 增加一条命
                GameManager.instance?.addLife();
                break;
        }

        this.node.destroy();
    }
}

import { GameManager } from './GameManager';
