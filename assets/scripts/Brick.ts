import { _decorator, Component, Node, Prefab, instantiate, Vec3, tween, Collider2D, Contact2DType, IPhysics2DContact, AudioSource } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Brick')
export class Brick extends Component {
    @property
    canBreak: boolean = true;

    @property
    hasCoin: boolean = false;

    @property
    coinCount: number = 1;

    @property(Prefab)
    coinPrefab: Prefab = null;

    @property(Prefab)
    debrisPrefab: Prefab = null;

    @property(AudioSource)
    breakSound: AudioSource = null;

    @property(AudioSource)
    bumpSound: AudioSource = null;

    @property(AudioSource)
    coinSound: AudioSource = null;

    private remainingCoins: number = 0;
    private isAnimating: boolean = false;

    onLoad() {
        this.remainingCoins = this.coinCount;

        const collider = this.node.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        const otherNode = otherCollider.node;

        // 只有玩家从下方撞击时才触发
        if (otherNode.name === 'Player' || otherNode.name === 'Mario') {
            const playerPos = otherNode.worldPosition;
            const brickPos = this.node.worldPosition;

            if (playerPos.y < brickPos.y - 20) {
                this.onHit();
            }
        }
    }

    onHit() {
        if (this.isAnimating) return;

        // 如果有金币
        if (this.hasCoin && this.remainingCoins > 0) {
            this.spawnCoin();
            this.remainingCoins--;

            if (this.remainingCoins <= 0) {
                this.hasCoin = false;
            }

            this.bumpAnimation();
            return;
        }

        // 检查玩家是否是大玛丽（可以打破砖块）
        const isBigMario = true; // 这里应该从玩家状态获取

        if (this.canBreak && isBigMario) {
            this.breakBrick();
        } else {
            this.bumpAnimation();
        }
    }

    bumpAnimation() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        if (this.bumpSound) {
            this.bumpSound.play();
        }

        const startPos = this.node.position.clone();
        tween(this.node)
            .to(0.08, { position: new Vec3(startPos.x, startPos.y + 16, startPos.z) })
            .to(0.08, { position: startPos })
            .call(() => {
                this.isAnimating = false;
            })
            .start();
    }

    spawnCoin() {
        if (this.coinSound) {
            this.coinSound.play();
        }

        if (this.coinPrefab) {
            const coin = instantiate(this.coinPrefab);
            const spawnPos = new Vec3(
                this.node.position.x,
                this.node.position.y + 40,
                this.node.position.z
            );
            coin.setPosition(spawnPos);
            this.node.parent?.addChild(coin);

            // 金币弹出动画
            tween(coin)
                .to(0.2, { position: new Vec3(spawnPos.x, spawnPos.y + 80, spawnPos.z) })
                .to(0.15, { position: new Vec3(spawnPos.x, spawnPos.y + 40, spawnPos.z) })
                .call(() => {
                    coin.destroy();
                })
                .start();
        }

        GameManager.instance?.addScore(200);
        GameManager.instance?.addCoin();
    }

    breakBrick() {
        if (this.breakSound) {
            this.breakSound.play();
        }

        // 生成碎片
        if (this.debrisPrefab) {
            const debris = [
                { x: -1, y: 1 },
                { x: 1, y: 1 },
                { x: -1, y: 0.5 },
                { x: 1, y: 0.5 }
            ];

            debris.forEach(dir => {
                const piece = instantiate(this.debrisPrefab);
                piece.setPosition(this.node.position);
                this.node.parent?.addChild(piece);

                // 碎片飞散动画
                const endPos = new Vec3(
                    this.node.position.x + dir.x * 50,
                    this.node.position.y + dir.y * 100,
                    this.node.position.z
                );

                tween(piece)
                    .to(0.5, { position: endPos })
                    .call(() => {
                        piece.destroy();
                    })
                    .start();
            });
        }

        GameManager.instance?.addScore(50);
        this.node.destroy();
    }
}

import { GameManager } from './GameManager';
