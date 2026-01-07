import { _decorator, Component, Node, Vec3, tween, Tween } from 'cc';
const { ccclass, property } = _decorator;

export enum PlatformMoveType {
    HORIZONTAL,
    VERTICAL,
    CIRCULAR,
    WAYPOINTS
}

@ccclass('MovingPlatform')
export class MovingPlatform extends Component {
    @property({ type: PlatformMoveType })
    moveType: PlatformMoveType = PlatformMoveType.HORIZONTAL;

    @property
    moveDistance: number = 200;

    @property
    moveSpeed: number = 2;

    @property
    pauseTime: number = 0.5;

    @property([Node])
    waypoints: Node[] = [];

    private startPosition: Vec3 = new Vec3();
    private currentTween: Tween<Node> | null = null;
    private currentWaypointIndex: number = 0;

    onLoad() {
        this.startPosition = this.node.position.clone();
        this.startMoving();
    }

    onDestroy() {
        if (this.currentTween) {
            this.currentTween.stop();
        }
    }

    startMoving() {
        switch (this.moveType) {
            case PlatformMoveType.HORIZONTAL:
                this.moveHorizontal();
                break;
            case PlatformMoveType.VERTICAL:
                this.moveVertical();
                break;
            case PlatformMoveType.CIRCULAR:
                this.moveCircular();
                break;
            case PlatformMoveType.WAYPOINTS:
                this.moveToWaypoints();
                break;
        }
    }

    moveHorizontal() {
        const startPos = this.startPosition;
        const endPos = new Vec3(startPos.x + this.moveDistance, startPos.y, startPos.z);

        this.currentTween = tween(this.node)
            .to(this.moveSpeed, { position: endPos })
            .delay(this.pauseTime)
            .to(this.moveSpeed, { position: startPos })
            .delay(this.pauseTime)
            .union()
            .repeatForever()
            .start();
    }

    moveVertical() {
        const startPos = this.startPosition;
        const endPos = new Vec3(startPos.x, startPos.y + this.moveDistance, startPos.z);

        this.currentTween = tween(this.node)
            .to(this.moveSpeed, { position: endPos })
            .delay(this.pauseTime)
            .to(this.moveSpeed, { position: startPos })
            .delay(this.pauseTime)
            .union()
            .repeatForever()
            .start();
    }

    moveCircular() {
        const startPos = this.startPosition;
        const radius = this.moveDistance / 2;
        let angle = 0;

        this.schedule(() => {
            angle += 0.02 / this.moveSpeed;
            const x = startPos.x + Math.cos(angle) * radius;
            const y = startPos.y + Math.sin(angle) * radius;
            this.node.setPosition(x, y, startPos.z);
        }, 0.016);
    }

    moveToWaypoints() {
        if (this.waypoints.length < 2) return;

        this.moveToNextWaypoint();
    }

    moveToNextWaypoint() {
        const targetWaypoint = this.waypoints[this.currentWaypointIndex];
        if (!targetWaypoint) return;

        const targetPos = targetWaypoint.position;

        this.currentTween = tween(this.node)
            .to(this.moveSpeed, { position: targetPos })
            .delay(this.pauseTime)
            .call(() => {
                this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
                this.moveToNextWaypoint();
            })
            .start();
    }
}
