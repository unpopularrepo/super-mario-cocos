import { _decorator, Component, Node, Vec3, math } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('CameraFollow')
export class CameraFollow extends Component {
    @property(Node)
    target: Node = null;

    @property
    smoothSpeed: number = 5;

    @property
    offsetX: number = 100;

    @property
    offsetY: number = 50;

    @property
    minX: number = 0;

    @property
    maxX: number = 10000;

    @property
    minY: number = 0;

    @property
    maxY: number = 1000;

    @property
    lookAheadDistance: number = 100;

    private desiredPosition: Vec3 = new Vec3();
    private lastTargetX: number = 0;
    private lookAheadDir: number = 1;

    onLoad() {
        if (this.target) {
            this.lastTargetX = this.target.position.x;
        }
    }

    lateUpdate(deltaTime: number) {
        if (!this.target) return;

        const targetPos = this.target.position;

        // 检测移动方向用于前瞻
        if (targetPos.x > this.lastTargetX + 1) {
            this.lookAheadDir = 1;
        } else if (targetPos.x < this.lastTargetX - 1) {
            this.lookAheadDir = -1;
        }
        this.lastTargetX = targetPos.x;

        // 计算目标位置（带前瞻）
        const lookAheadX = this.lookAheadDir * this.lookAheadDistance;
        this.desiredPosition.set(
            targetPos.x + this.offsetX + lookAheadX,
            targetPos.y + this.offsetY,
            this.node.position.z
        );

        // 限制相机位置范围
        this.desiredPosition.x = math.clamp(this.desiredPosition.x, this.minX, this.maxX);
        this.desiredPosition.y = math.clamp(this.desiredPosition.y, this.minY, this.maxY);

        // 平滑移动相机
        const currentPos = this.node.position;
        const smoothedX = math.lerp(currentPos.x, this.desiredPosition.x, this.smoothSpeed * deltaTime);
        const smoothedY = math.lerp(currentPos.y, this.desiredPosition.y, this.smoothSpeed * deltaTime);

        this.node.setPosition(smoothedX, smoothedY, currentPos.z);
    }

    setTarget(target: Node) {
        this.target = target;
        if (target) {
            this.lastTargetX = target.position.x;
        }
    }

    setBounds(minX: number, maxX: number, minY: number, maxY: number) {
        this.minX = minX;
        this.maxX = maxX;
        this.minY = minY;
        this.maxY = maxY;
    }

    snapToTarget() {
        if (!this.target) return;

        const targetPos = this.target.position;
        this.node.setPosition(
            math.clamp(targetPos.x + this.offsetX, this.minX, this.maxX),
            math.clamp(targetPos.y + this.offsetY, this.minY, this.maxY),
            this.node.position.z
        );
    }
}
