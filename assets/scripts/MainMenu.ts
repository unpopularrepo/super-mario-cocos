import { _decorator, Component, Node, Label, director, AudioSource, input, Input, KeyCode } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('MainMenu')
export class MainMenu extends Component {
    @property(Node)
    startButton: Node = null;

    @property(Node)
    optionsButton: Node = null;

    @property(Node)
    creditsButton: Node = null;

    @property(Node)
    selector: Node = null;

    @property(Label)
    highScoreLabel: Label = null;

    @property(AudioSource)
    bgMusic: AudioSource = null;

    @property(AudioSource)
    selectSound: AudioSource = null;

    @property(AudioSource)
    confirmSound: AudioSource = null;

    @property([Node])
    menuItems: Node[] = [];

    private currentSelection: number = 0;
    private canSelect: boolean = true;

    onLoad() {
        // 显示最高分
        this.displayHighScore();

        // 注册键盘事件
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);

        // 播放背景音乐
        if (this.bgMusic) {
            this.bgMusic.play();
        }

        // 初始化选择器位置
        this.updateSelector();
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    }

    displayHighScore() {
        const highScore = localStorage.getItem('marioHighScore') || '0';
        if (this.highScoreLabel) {
            this.highScoreLabel.string = `TOP - ${highScore.padStart(6, '0')}`;
        }
    }

    onKeyDown(event: any) {
        if (!this.canSelect) return;

        switch (event.keyCode) {
            case KeyCode.KEY_W:
            case KeyCode.ARROW_UP:
                this.moveSelection(-1);
                break;
            case KeyCode.KEY_S:
            case KeyCode.ARROW_DOWN:
                this.moveSelection(1);
                break;
            case KeyCode.ENTER:
            case KeyCode.SPACE:
                this.confirmSelection();
                break;
        }
    }

    moveSelection(direction: number) {
        if (this.selectSound) {
            this.selectSound.play();
        }

        this.currentSelection += direction;

        if (this.currentSelection < 0) {
            this.currentSelection = this.menuItems.length - 1;
        } else if (this.currentSelection >= this.menuItems.length) {
            this.currentSelection = 0;
        }

        this.updateSelector();
    }

    updateSelector() {
        if (!this.selector || this.menuItems.length === 0) return;

        const targetItem = this.menuItems[this.currentSelection];
        if (targetItem) {
            const targetPos = targetItem.position;
            this.selector.setPosition(targetPos.x - 100, targetPos.y, targetPos.z);
        }
    }

    confirmSelection() {
        if (this.confirmSound) {
            this.confirmSound.play();
        }

        this.canSelect = false;

        switch (this.currentSelection) {
            case 0:
                this.startGame();
                break;
            case 1:
                this.openOptions();
                break;
            case 2:
                this.showCredits();
                break;
        }
    }

    startGame() {
        // 停止背景音乐
        if (this.bgMusic) {
            this.bgMusic.stop();
        }

        // 加载第一关
        this.scheduleOnce(() => {
            director.loadScene('Level1');
        }, 0.5);
    }

    openOptions() {
        // 打开设置界面
        // director.loadScene('Options');
        this.canSelect = true;
    }

    showCredits() {
        // 显示制作人员名单
        // director.loadScene('Credits');
        this.canSelect = true;
    }

    // 按钮点击事件（触摸/鼠标）
    onStartButtonClick() {
        this.currentSelection = 0;
        this.confirmSelection();
    }

    onOptionsButtonClick() {
        this.currentSelection = 1;
        this.confirmSelection();
    }

    onCreditsButtonClick() {
        this.currentSelection = 2;
        this.confirmSelection();
    }
}
