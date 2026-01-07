import { _decorator, Component, Node, Label, director, AudioSource } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    static instance: GameManager | null = null;

    @property(Label)
    scoreLabel: Label = null;

    @property(Label)
    coinLabel: Label = null;

    @property(Label)
    livesLabel: Label = null;

    @property(Label)
    timeLabel: Label = null;

    @property(Node)
    gameOverPanel: Node = null;

    @property(Node)
    levelCompletePanel: Node = null;

    @property(AudioSource)
    bgMusic: AudioSource = null;

    @property(AudioSource)
    gameOverSound: AudioSource = null;

    @property(AudioSource)
    levelCompleteSound: AudioSource = null;

    private score: number = 0;
    private coins: number = 0;
    private lives: number = 3;
    private timeLeft: number = 300;
    private isGameOver: boolean = false;
    private isPaused: boolean = false;

    onLoad() {
        GameManager.instance = this;
        this.initGame();
    }

    onDestroy() {
        if (GameManager.instance === this) {
            GameManager.instance = null;
        }
    }

    initGame() {
        this.score = 0;
        this.coins = 0;
        this.lives = 3;
        this.timeLeft = 300;
        this.isGameOver = false;
        this.isPaused = false;

        this.updateUI();

        if (this.gameOverPanel) {
            this.gameOverPanel.active = false;
        }
        if (this.levelCompletePanel) {
            this.levelCompletePanel.active = false;
        }

        // 开始计时
        this.schedule(this.updateTimer, 1);

        // 播放背景音乐
        if (this.bgMusic) {
            this.bgMusic.play();
        }
    }

    updateTimer() {
        if (this.isGameOver || this.isPaused) return;

        this.timeLeft--;
        this.updateTimeUI();

        if (this.timeLeft <= 0) {
            this.gameOver();
        }
    }

    updateUI() {
        this.updateScoreUI();
        this.updateCoinUI();
        this.updateLivesUI();
        this.updateTimeUI();
    }

    updateScoreUI() {
        if (this.scoreLabel) {
            this.scoreLabel.string = `SCORE: ${this.score.toString().padStart(6, '0')}`;
        }
    }

    updateCoinUI() {
        if (this.coinLabel) {
            this.coinLabel.string = `x ${this.coins.toString().padStart(2, '0')}`;
        }
    }

    updateLivesUI() {
        if (this.livesLabel) {
            this.livesLabel.string = `x ${this.lives}`;
        }
    }

    updateTimeUI() {
        if (this.timeLabel) {
            this.timeLabel.string = `TIME: ${this.timeLeft.toString().padStart(3, '0')}`;
        }
    }

    addScore(points: number) {
        this.score += points;
        this.updateScoreUI();
    }

    addCoin() {
        this.coins++;
        this.updateCoinUI();

        // 100个金币换一条命
        if (this.coins >= 100) {
            this.coins -= 100;
            this.addLife();
            this.updateCoinUI();
        }
    }

    addLife() {
        this.lives++;
        this.updateLivesUI();
    }

    loseLife() {
        this.lives--;
        this.updateLivesUI();

        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    getLives(): number {
        return this.lives;
    }

    getScore(): number {
        return this.score;
    }

    gameOver() {
        if (this.isGameOver) return;

        this.isGameOver = true;
        this.unschedule(this.updateTimer);

        if (this.bgMusic) {
            this.bgMusic.stop();
        }

        if (this.gameOverSound) {
            this.gameOverSound.play();
        }

        if (this.gameOverPanel) {
            this.gameOverPanel.active = true;
        }

        // 保存最高分
        const highScore = parseInt(localStorage.getItem('marioHighScore') || '0');
        if (this.score > highScore) {
            localStorage.setItem('marioHighScore', this.score.toString());
        }
    }

    levelComplete() {
        this.isGameOver = true;
        this.unschedule(this.updateTimer);

        // 时间奖励分数
        this.addScore(this.timeLeft * 50);

        if (this.bgMusic) {
            this.bgMusic.stop();
        }

        if (this.levelCompleteSound) {
            this.levelCompleteSound.play();
        }

        if (this.levelCompletePanel) {
            this.levelCompletePanel.active = true;
        }
    }

    restartGame() {
        director.loadScene(director.getScene()!.name);
    }

    loadNextLevel() {
        // 加载下一关
        // director.loadScene('Level2');
    }

    goToMainMenu() {
        director.loadScene('MainMenu');
    }

    pauseGame() {
        this.isPaused = true;
        director.pause();
    }

    resumeGame() {
        this.isPaused = false;
        director.resume();
    }
}
