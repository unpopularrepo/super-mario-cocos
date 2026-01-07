import { _decorator, Component, Node, Vec3, tween, Collider2D, Contact2DType, IPhysics2DContact } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('FlagPole')
export class FlagPole extends Component {
    @property(Node)
    flag: Node = null;

    @property(Node)
    castle: Node = null;

    @property
    flagSlideSpeed: number = 200;

    @property
    baseScore: number = 100;

    @property
    topScore: number = 5000;

    private isTriggered: boolean = false;
    private poleTopY: number = 0;
    private poleBottomY: number = 0;

    onLoad() {
        // 计算旗杆顶部和底部位置
        this.poleTopY = this.node.position.y + 200; // 假设旗杆高度200
        this.poleBottomY = this.node.position.y;

        const collider = this.node.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        if (this.isTriggered) return;

        const otherNode = otherCollider.node;
        if (otherNode.name === 'Player' || otherNode.name === 'Mario') {
            this.triggerFlagPole(otherNode);
        }
    }

    triggerFlagPole(playerNode: Node) {
        this.isTriggered = true;

        // 计算分数基于玩家抓杆位置
        const playerY = playerNode.position.y;
        const heightRatio = (playerY - this.poleBottomY) / (this.poleTopY - this.poleBottomY);
        const score = Math.floor(this.baseScore + (this.topScore - this.baseScore) * Math.max(0, Math.min(1, heightRatio)));

        GameManager.instance?.addScore(score);

        // 玩家滑下旗杆动画
        const slideEndY = this.poleBottomY + 32;
        const slideDuration = (playerY - slideEndY) / this.flagSlideSpeed;

        // 旗帜下降动画
        if (this.flag) {
            const flagEndY = this.poleBottomY + 16;
            tween(this.flag)
                .to(slideDuration, { position: new Vec3(this.flag.position.x, flagEndY, this.flag.position.z) })
                .start();
        }

        // 玩家滑下动画
        tween(playerNode)
            .to(slideDuration, { position: new Vec3(playerNode.position.x, slideEndY, playerNode.position.z) })
            .call(() => {
                // 玩家走向城堡
                this.walkToCastle(playerNode);
            })
            .start();
    }

    walkToCastle(playerNode: Node) {
        if (!this.castle) {
            GameManager.instance?.levelComplete();
            return;
        }

        const castleX = this.castle.position.x;
        const walkDuration = Math.abs(castleX - playerNode.position.x) / 100;

        // 翻转玩家朝向城堡
        const scale = playerNode.scale;
        if (castleX > playerNode.position.x && scale.x < 0) {
            playerNode.scale = new Vec3(-scale.x, scale.y, scale.z);
        } else if (castleX < playerNode.position.x && scale.x > 0) {
            playerNode.scale = new Vec3(-scale.x, scale.y, scale.z);
        }

        tween(playerNode)
            .to(walkDuration, { position: new Vec3(castleX, playerNode.position.y, playerNode.position.z) })
            .call(() => {
                // 玩家进入城堡，隐藏玩家
                playerNode.active = false;
                GameManager.instance?.levelComplete();
            })
            .start();
    }
}

import { GameManager } from './GameManager';
