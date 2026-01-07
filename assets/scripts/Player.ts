import { _decorator, Component, Node, Vec3, input, Input, KeyCode, RigidBody2D, Vec2, Collider2D, Contact2DType, IPhysics2DContact, Animation, AudioSource } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Player')
export class Player extends Component {
    @property
    moveSpeed: number = 200;

    @property
    jumpForce: number = 500;

    @property
    maxSpeed: number = 300;

    @property(Node)
    groundCheck: Node = null;

    @property(AudioSource)
    jumpSound: AudioSource = null;

    @property(AudioSource)
    coinSound: AudioSource = null;

    private rigidBody: RigidBody2D = null;
    private isGrounded: boolean = false;
    private moveDirection: number = 0;
    private facingRight: boolean = true;
    private animation: Animation = null;
    private isDead: boolean = false;

    // 输入状态
    private inputLeft: boolean = false;
    private inputRight: boolean = false;
    private inputJump: boolean = false;

    onLoad() {
        this.rigidBody = this.node.getComponent(RigidBody2D);
        this.animation = this.node.getComponent(Animation);
        
        // 注册键盘事件
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);

        // 注册碰撞事件
        const collider = this.node.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
            collider.on(Contact2DType.END_CONTACT, this.onEndContact, this);
        }
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onKeyDown(event: any) {
        if (this.isDead) return;
        
        switch (event.keyCode) {
            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
                this.inputLeft = true;
                break;
            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                this.inputRight = true;
                break;
            case KeyCode.SPACE:
            case KeyCode.KEY_W:
            case KeyCode.ARROW_UP:
                this.inputJump = true;
                break;
        }
    }

    onKeyUp(event: any) {
        switch (event.keyCode) {
            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
                this.inputLeft = false;
                break;
            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                this.inputRight = false;
                break;
            case KeyCode.SPACE:
            case KeyCode.KEY_W:
            case KeyCode.ARROW_UP:
                this.inputJump = false;
                break;
        }
    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        const otherNode = otherCollider.node;
        
        // 检测是否踩在地面上
        if (otherNode.name === 'Ground' || otherNode.name === 'Platform' || otherNode.name === 'Brick') {
            const selfPos = this.node.worldPosition;
            const otherPos = otherNode.worldPosition;
            if (selfPos.y > otherPos.y) {
                this.isGrounded = true;
            }
        }

        // 检测金币
        if (otherNode.name === 'Coin') {
            this.collectCoin(otherNode);
        }

        // 检测敌人
        if (otherNode.name === 'Enemy' || otherNode.name === 'Goomba') {
            this.handleEnemyCollision(otherNode);
        }

        // 检测问号砖块
        if (otherNode.name === 'QuestionBlock') {
            const selfPos = this.node.worldPosition;
            const otherPos = otherNode.worldPosition;
            if (selfPos.y < otherPos.y) {
                this.hitQuestionBlock(otherNode);
            }
        }
    }

    onEndContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        const otherNode = otherCollider.node;
        if (otherNode.name === 'Ground' || otherNode.name === 'Platform' || otherNode.name === 'Brick') {
            this.isGrounded = false;
        }
    }

    collectCoin(coinNode: Node) {
        if (this.coinSound) {
            this.coinSound.play();
        }
        GameManager.instance?.addScore(100);
        GameManager.instance?.addCoin();
        coinNode.destroy();
    }

    handleEnemyCollision(enemyNode: Node) {
        const selfPos = this.node.worldPosition;
        const enemyPos = enemyNode.worldPosition;
        
        // 如果玛丽从上方踩踏敌人
        if (selfPos.y > enemyPos.y + 20) {
            // 踩死敌人
            const enemy = enemyNode.getComponent('Enemy');
            if (enemy) {
                (enemy as any).die();
            }
            // 玛丽弹跳
            this.rigidBody.linearVelocity = new Vec2(this.rigidBody.linearVelocity.x, this.jumpForce * 0.6);
            GameManager.instance?.addScore(200);
        } else {
            // 玛丽受伤
            this.takeDamage();
        }
    }

    hitQuestionBlock(blockNode: Node) {
        const questionBlock = blockNode.getComponent('QuestionBlock');
        if (questionBlock) {
            (questionBlock as any).hit();
        }
    }

    takeDamage() {
        if (this.isDead) return;
        
        const lives = GameManager.instance?.getLives() || 0;
        if (lives > 1) {
            GameManager.instance?.loseLife();
            // 闪烁效果和短暂无敌
            this.scheduleOnce(() => {
                // 无敌时间结束
            }, 2);
        } else {
            this.die();
        }
    }

    die() {
        this.isDead = true;
        GameManager.instance?.loseLife();
        
        // 播放死亡动画
        if (this.animation) {
            this.animation.play('die');
        }
        
        // 向上弹起然后下落
        this.rigidBody.linearVelocity = new Vec2(0, this.jumpForce);
        
        this.scheduleOnce(() => {
            GameManager.instance?.gameOver();
        }, 2);
    }

    update(deltaTime: number) {
        if (this.isDead) return;

        // 处理移动
        this.moveDirection = 0;
        if (this.inputLeft) this.moveDirection -= 1;
        if (this.inputRight) this.moveDirection += 1;

        // 应用水平移动
        const currentVelocity = this.rigidBody.linearVelocity;
        let targetVelocityX = this.moveDirection * this.moveSpeed;
        
        // 限制最大速度
        targetVelocityX = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, targetVelocityX));
        
        this.rigidBody.linearVelocity = new Vec2(targetVelocityX, currentVelocity.y);

        // 翻转角色朝向
        if (this.moveDirection > 0 && !this.facingRight) {
            this.flip();
        } else if (this.moveDirection < 0 && this.facingRight) {
            this.flip();
        }

        // 跳跃
        if (this.inputJump && this.isGrounded) {
            this.jump();
            this.inputJump = false;
        }

        // 更新动画状态
        this.updateAnimation();

        // 检测是否掉落到屏幕外
        if (this.node.worldPosition.y < -500) {
            this.die();
        }
    }

    jump() {
        const currentVelocity = this.rigidBody.linearVelocity;
        this.rigidBody.linearVelocity = new Vec2(currentVelocity.x, this.jumpForce);
        this.isGrounded = false;
        
        if (this.jumpSound) {
            this.jumpSound.play();
        }
    }

    flip() {
        this.facingRight = !this.facingRight;
        const scale = this.node.scale;
        this.node.scale = new Vec3(-scale.x, scale.y, scale.z);
    }

    updateAnimation() {
        if (!this.animation) return;

        if (!this.isGrounded) {
            this.animation.play('jump');
        } else if (Math.abs(this.moveDirection) > 0) {
            this.animation.play('run');
        } else {
            this.animation.play('idle');
        }
    }
}

// 游戏管理器引用
import { GameManager } from './GameManager';
