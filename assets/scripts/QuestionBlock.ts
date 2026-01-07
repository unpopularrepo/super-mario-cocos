import { _decorator, Component, Node, Prefab, instantiate, Vec3, tween, Sprite, SpriteFrame, AudioSource } from 'cc';
const { ccclass, property } = _decorator;

export enum BlockContent {
    COIN,
    MUSHROOM,
    FIRE_FLOWER,
    STAR,
    ONE_UP
}

@ccclass('QuestionBlock')
export class QuestionBlock extends Component {
    @property({ type: BlockContent })
    content: BlockContent = BlockContent.COIN;

    @property(Prefab)
    coinPrefab: Prefab = null;

    @property(Prefab)
    mushroomPrefab: Prefab = null;

    @property(Prefab)
    fireFlowerPrefab: Prefab = null;

    @property(Prefab)
    starPrefab: Prefab = null;

    @property(Prefab)
    oneUpPrefab: Prefab = null;

    @property(SpriteFrame)
    emptyBlockSprite: SpriteFrame = null;

    @property(AudioSource)
    hitSound: AudioSource = null;

    @property(AudioSource)
    coinSound: AudioSource = null;

    @property(AudioSource)
    powerUpSound: AudioSource = null;

    private isHit: boolean = false;
    private originalY: number = 0;

    onLoad() {
        this.originalY = this.node.position.y;
    }

    hit() {
        if (this.isHit) return;

        this.isHit = true;

        // 播放撞击音效
        if (this.hitSound) {
            this.hitSound.play();
        }

        // 砖块弹跳动画
        const startPos = this.node.position.clone();
        tween(this.node)
            .to(0.1, { position: new Vec3(startPos.x, startPos.y + 20, startPos.z) })
            .to(0.1, { position: startPos })
            .call(() => {
                this.spawnContent();
                this.changeToEmptyBlock();
            })
            .start();
    }

    spawnContent() {
        let prefab: Prefab | null = null;
        let isCoin = false;

        switch (this.content) {
            case BlockContent.COIN:
                prefab = this.coinPrefab;
                isCoin = true;
                break;
            case BlockContent.MUSHROOM:
                prefab = this.mushroomPrefab;
                break;
            case BlockContent.FIRE_FLOWER:
                prefab = this.fireFlowerPrefab;
                break;
            case BlockContent.STAR:
                prefab = this.starPrefab;
                break;
            case BlockContent.ONE_UP:
                prefab = this.oneUpPrefab;
                break;
        }

        if (prefab) {
            const item = instantiate(prefab);
            const spawnPos = new Vec3(
                this.node.position.x,
                this.node.position.y + 40,
                this.node.position.z
            );
            item.setPosition(spawnPos);
            this.node.parent?.addChild(item);

            if (isCoin) {
                // 金币动画
                if (this.coinSound) {
                    this.coinSound.play();
                }
                tween(item)
                    .to(0.3, { position: new Vec3(spawnPos.x, spawnPos.y + 100, spawnPos.z) })
                    .to(0.2, { position: new Vec3(spawnPos.x, spawnPos.y + 50, spawnPos.z) })
                    .call(() => {
                        item.destroy();
                        GameManager.instance?.addScore(200);
                        GameManager.instance?.addCoin();
                    })
                    .start();
            } else {
                // 道具从砖块中升起
                if (this.powerUpSound) {
                    this.powerUpSound.play();
                }
                tween(item)
                    .to(0.5, { position: new Vec3(spawnPos.x, spawnPos.y + 32, spawnPos.z) })
                    .start();
            }
        }
    }

    changeToEmptyBlock() {
        const sprite = this.node.getComponent(Sprite);
        if (sprite && this.emptyBlockSprite) {
            sprite.spriteFrame = this.emptyBlockSprite;
        }
    }
}

import { GameManager } from './GameManager';
