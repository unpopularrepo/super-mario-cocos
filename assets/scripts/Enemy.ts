import { _decorator, Component, Node, Vec3, RigidBody2D, Vec2, Collider2D, Contact2DType, IPhysics2DContact, Animation } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Enemy')
export class Enemy extends Component {
    @property
    moveSpeed: number = 50;

    @property
    moveRange: number = 200;

    @property
    canFall: boolean = false;

    private rigidBody: RigidBody2D = null;
    private animation: Animation = null;
    private startPosition: Vec3 = new Vec3();
    private moveDirection: number = -1;
    private isDead: boolean = false;

    onLoad() {
        this.rigidBody = this.node.getComponent(RigidBody2D);
        this.animation = this.node.getComponent(Animation);
        this.startPosition = this.node.position.clone();

        // 注册碰撞事件
        const collider = this.node.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        if (this.isDead) return;

        const otherNode = otherCollider.node;

        // 碰到墙壁或其他敌人时转向
        if (otherNode.name === 'Wall' || otherNode.name === 'Enemy' || otherNode.name === 'Brick') {
            this.turnAround();
        }

        // 碰到悬崖检测器时转向
        if (otherNode.name === 'CliffDetector' && !this.canFall) {
            this.turnAround();
        }
    }

    update(deltaTime: number) {
        if (this.isDead) return;

        // 移动
        const currentVelocity = this.rigidBody.linearVelocity;
        this.rigidBody.linearVelocity = new Vec2(this.moveDirection * this.moveSpeed, currentVelocity.y);

        // 检查是否超出移动范围
        const currentPos = this.node.position;
        if (Math.abs(currentPos.x - this.startPosition.x) > this.moveRange) {
            this.turnAround();
        }

        // 更新朝向
        const scale = this.node.scale;
        if (this.moveDirection > 0 && scale.x > 0) {
            this.node.scale = new Vec3(-scale.x, scale.y, scale.z);
        } else if (this.moveDirection < 0 && scale.x < 0) {
            this.node.scale = new Vec3(-scale.x, scale.y, scale.z);
        }

        // 检测是否掉落到屏幕外
        if (this.node.worldPosition.y < -500) {
            this.node.destroy();
        }
    }

    turnAround() {
        this.moveDirection *= -1;
    }

    die() {
        if (this.isDead) return;

        this.isDead = true;

        // 停止移动
        this.rigidBody.linearVelocity = Vec2.ZERO;

        // 播放死亡动画
        if (this.animation) {
            this.animation.play('squash');
        }

        // 压扁效果
        const scale = this.node.scale;
        this.node.scale = new Vec3(scale.x, scale.y * 0.3, scale.z);

        // 延迟销毁
        this.scheduleOnce(() => {
            this.node.destroy();
        }, 0.5);
    }
}
