import { _decorator, Component, Node, Prefab, instantiate, Vec3, director, resources, JsonAsset } from 'cc';
const { ccclass, property } = _decorator;

interface LevelData {
    name: string;
    width: number;
    height: number;
    playerStart: { x: number; y: number };
    tiles: TileData[];
    enemies: EnemyData[];
    items: ItemData[];
}

interface TileData {
    type: string;
    x: number;
    y: number;
}

interface EnemyData {
    type: string;
    x: number;
    y: number;
}

interface ItemData {
    type: string;
    x: number;
    y: number;
    content?: string;
}

@ccclass('LevelManager')
export class LevelManager extends Component {
    @property(Prefab)
    groundPrefab: Prefab = null;

    @property(Prefab)
    brickPrefab: Prefab = null;

    @property(Prefab)
    questionBlockPrefab: Prefab = null;

    @property(Prefab)
    pipePrefab: Prefab = null;

    @property(Prefab)
    platformPrefab: Prefab = null;

    @property(Prefab)
    goombaPrefab: Prefab = null;

    @property(Prefab)
    koopaPrefab: Prefab = null;

    @property(Prefab)
    coinPrefab: Prefab = null;

    @property(Prefab)
    flagPolePrefab: Prefab = null;

    @property(Prefab)
    playerPrefab: Prefab = null;

    @property(Node)
    levelContainer: Node = null;

    @property(Node)
    enemyContainer: Node = null;

    @property(Node)
    itemContainer: Node = null;

    @property
    tileSize: number = 32;

    private currentLevelData: LevelData | null = null;

    onLoad() {
        // 加载当前关卡数据
        this.loadLevel('Level1');
    }

    loadLevel(levelName: string) {
        resources.load(`levels/${levelName}`, JsonAsset, (err, jsonAsset) => {
            if (err) {
                console.error(`Failed to load level: ${levelName}`, err);
                // 使用默认关卡数据
                this.generateDefaultLevel();
                return;
            }

            this.currentLevelData = jsonAsset.json as LevelData;
            this.buildLevel();
        });
    }

    generateDefaultLevel() {
        // 生成默认的第一关
        this.currentLevelData = {
            name: 'World 1-1',
            width: 200,
            height: 15,
            playerStart: { x: 64, y: 128 },
            tiles: [],
            enemies: [],
            items: []
        };

        // 生成地面
        for (let x = 0; x < 200; x++) {
            // 跳过一些位置创建坑洞
            if ((x >= 69 && x <= 71) || (x >= 86 && x <= 88)) {
                continue;
            }

            this.currentLevelData.tiles.push({ type: 'ground', x: x, y: 0 });
            this.currentLevelData.tiles.push({ type: 'ground', x: x, y: 1 });
        }

        // 添加问号砖块
        this.currentLevelData.tiles.push({ type: 'question', x: 16, y: 5 });
        this.currentLevelData.tiles.push({ type: 'brick', x: 20, y: 5 });
        this.currentLevelData.tiles.push({ type: 'question', x: 21, y: 5 });
        this.currentLevelData.tiles.push({ type: 'brick', x: 22, y: 5 });
        this.currentLevelData.tiles.push({ type: 'question', x: 23, y: 5 });
        this.currentLevelData.tiles.push({ type: 'brick', x: 24, y: 5 });
        this.currentLevelData.tiles.push({ type: 'question', x: 22, y: 9 });

        // 添加管道
        this.currentLevelData.tiles.push({ type: 'pipe', x: 28, y: 2 });
        this.currentLevelData.tiles.push({ type: 'pipe', x: 38, y: 2 });
        this.currentLevelData.tiles.push({ type: 'pipe', x: 46, y: 2 });

        // 添加敌人
        this.currentLevelData.enemies.push({ type: 'goomba', x: 22, y: 2 });
        this.currentLevelData.enemies.push({ type: 'goomba', x: 40, y: 2 });
        this.currentLevelData.enemies.push({ type: 'goomba', x: 51, y: 2 });
        this.currentLevelData.enemies.push({ type: 'goomba', x: 52, y: 2 });
        this.currentLevelData.enemies.push({ type: 'koopa', x: 107, y: 2 });

        // 添加金币
        this.currentLevelData.items.push({ type: 'coin', x: 130, y: 5 });
        this.currentLevelData.items.push({ type: 'coin', x: 131, y: 5 });
        this.currentLevelData.items.push({ type: 'coin', x: 132, y: 5 });

        this.buildLevel();
    }

    buildLevel() {
        if (!this.currentLevelData) return;

        // 清除现有关卡
        this.clearLevel();

        // 生成地形
        this.currentLevelData.tiles.forEach(tile => {
            this.createTile(tile);
        });

        // 生成敌人
        this.currentLevelData.enemies.forEach(enemy => {
            this.createEnemy(enemy);
        });

        // 生成物品
        this.currentLevelData.items.forEach(item => {
            this.createItem(item);
        });

        // 生成玩家
        this.createPlayer();

        // 生成旗杆（在关卡末尾）
        this.createFlagPole();
    }

    clearLevel() {
        if (this.levelContainer) {
            this.levelContainer.removeAllChildren();
        }
        if (this.enemyContainer) {
            this.enemyContainer.removeAllChildren();
        }
        if (this.itemContainer) {
            this.itemContainer.removeAllChildren();
        }
    }

    createTile(tileData: TileData) {
        let prefab: Prefab | null = null;

        switch (tileData.type) {
            case 'ground':
                prefab = this.groundPrefab;
                break;
            case 'brick':
                prefab = this.brickPrefab;
                break;
            case 'question':
                prefab = this.questionBlockPrefab;
                break;
            case 'pipe':
                prefab = this.pipePrefab;
                break;
            case 'platform':
                prefab = this.platformPrefab;
                break;
        }

        if (prefab) {
            const tile = instantiate(prefab);
            tile.setPosition(
                tileData.x * this.tileSize,
                tileData.y * this.tileSize,
                0
            );
            this.levelContainer?.addChild(tile);
        }
    }

    createEnemy(enemyData: EnemyData) {
        let prefab: Prefab | null = null;

        switch (enemyData.type) {
            case 'goomba':
                prefab = this.goombaPrefab;
                break;
            case 'koopa':
                prefab = this.koopaPrefab;
                break;
        }

        if (prefab) {
            const enemy = instantiate(prefab);
            enemy.setPosition(
                enemyData.x * this.tileSize,
                enemyData.y * this.tileSize,
                0
            );
            enemy.name = 'Enemy';
            this.enemyContainer?.addChild(enemy);
        }
    }

    createItem(itemData: ItemData) {
        let prefab: Prefab | null = null;

        switch (itemData.type) {
            case 'coin':
                prefab = this.coinPrefab;
                break;
        }

        if (prefab) {
            const item = instantiate(prefab);
            item.setPosition(
                itemData.x * this.tileSize,
                itemData.y * this.tileSize,
                0
            );
            item.name = 'Coin';
            this.itemContainer?.addChild(item);
        }
    }

    createPlayer() {
        if (!this.playerPrefab || !this.currentLevelData) return;

        const player = instantiate(this.playerPrefab);
        player.setPosition(
            this.currentLevelData.playerStart.x,
            this.currentLevelData.playerStart.y,
            0
        );
        player.name = 'Player';
        this.node.addChild(player);

        // 设置相机跟随
        const camera = this.node.getChildByName('Main Camera');
        if (camera) {
            const cameraFollow = camera.getComponent('CameraFollow');
            if (cameraFollow) {
                (cameraFollow as any).setTarget(player);
            }
        }
    }

    createFlagPole() {
        if (!this.flagPolePrefab || !this.currentLevelData) return;

        const flagPole = instantiate(this.flagPolePrefab);
        flagPole.setPosition(
            (this.currentLevelData.width - 10) * this.tileSize,
            2 * this.tileSize,
            0
        );
        this.levelContainer?.addChild(flagPole);
    }
}
