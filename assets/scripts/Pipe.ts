import { _decorator, Component, Node, Vec3, director, tween, input, Input, KeyCode } from 'cc';
const { ccclass, property } = _decorator;

export enum PipeDirection {
    DOWN,
    UP,
    LEFT,
    RIGHT
}

@ccclass('Pipe')
export class Pipe extends Component {
    @property({ type: PipeDirection })
    enterDirection: PipeDirection = PipeDirection.DOWN;

    @property
    canEnter: boolean = true;

    @property
    destinationScene: string = '';

    @property(Node)
    destinationPipe: Node = null;

    @property(Node)
    exitPosition: Node = null;

    @property
    hasEnemy: boolean = false;

    @property
    enemySpawnInterval: number = 5;

    private playerInRange: boolean = false;
    private playerNode: Node = null;
    private isTransitioning: boolean = false;

    onLoad() {
        if (this.canEnter) {
            input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        }
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    }

    onKeyDown(event: any) {
        if (!this.playerInRange || !this.canEnter || this.isTransitioning) return;

        let shouldEnter = false;

        switch (this.enterDirection) {
            case PipeDirection.DOWN:
                if (event.keyCode === KeyCode.KEY_S || event.keyCode === KeyCode.ARROW_DOWN) {
                    shouldEnter = true;
                }
                break;
            case PipeDirection.UP:
                if (event.keyCode === KeyCode.KEY_W || event.keyCode === KeyCode.ARROW_UP) {
                    shouldEnter = true;
                }
                break;
            case PipeDirection.LEFT:
                if (event.keyCode === KeyCode.KEY_A || event.keyCode === KeyCode.ARROW_LEFT) {
                    shouldEnter = true;
                }
                break;
            case PipeDirection.RIGHT:
                if (event.keyCode === KeyCode.KEY_D || event.keyCode === KeyCode.ARROW_RIGHT) {
                    shouldEnter = true;
                }
                break;
        }

        if (shouldEnter) {
            this.enterPipe();
        }
    }

    onTriggerEnter(other: any) {
        if (other.node.name === 'Player' || other.node.name === 'Mario') {
            this.playerInRange = true;
            this.playerNode = other.node;
        }
    }

    onTriggerExit(other: any) {
        if (other.node.name === 'Player' || other.node.name === 'Mario') {
            this.playerInRange = false;
            this.playerNode = null;
        }
    }

    enterPipe() {
        if (!this.playerNode || this.isTransitioning) return;

        this.isTransitioning = true;

        // 播放进入管道音效
        // 播放进入动画
        const playerPos = this.playerNode.position.clone();
        let targetPos = playerPos.clone();

        switch (this.enterDirection) {
            case PipeDirection.DOWN:
                targetPos.y -= 64;
                break;
            case PipeDirection.UP:
                targetPos.y += 64;
                break;
            case PipeDirection.LEFT:
                targetPos.x -= 64;
                break;
            case PipeDirection.RIGHT:
                targetPos.x += 64;
                break;
        }

        tween(this.playerNode)
            .to(0.5, { position: targetPos })
            .call(() => {
                if (this.destinationScene) {
                    director.loadScene(this.destinationScene);
                } else if (this.exitPosition) {
                    this.exitPipe();
                }
            })
            .start();
    }

    exitPipe() {
        if (!this.playerNode || !this.exitPosition) return;

        // 将玩家移动到出口位置
        this.playerNode.setPosition(this.exitPosition.position);

        // 播放退出动画
        const exitPos = this.exitPosition.position.clone();
        let startPos = exitPos.clone();

        // 从管道内部开始
        switch (this.enterDirection) {
            case PipeDirection.DOWN:
                startPos.y += 64;
                break;
            case PipeDirection.UP:
                startPos.y -= 64;
                break;
            case PipeDirection.LEFT:
                startPos.x += 64;
                break;
            case PipeDirection.RIGHT:
                startPos.x -= 64;
                break;
        }

        this.playerNode.setPosition(startPos);

        tween(this.playerNode)
            .to(0.5, { position: exitPos })
            .call(() => {
                this.isTransitioning = false;
            })
            .start();
    }
}
