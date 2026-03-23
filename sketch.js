let grasses = [];
let bubbles = [];
const colors = ["#D0EFB1", "#B3D89C", "#9DC3C2", "#77A6B6", "#3a86ff"];

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0);
  canvas.style('z-index', '1');
  canvas.style('pointer-events', 'none'); // 讓滑鼠事件穿透畫布，使後方網頁可操作

  let iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.position(0, 0);
  iframe.style('width', '100%');
  iframe.style('height', '100%');
  iframe.style('border', 'none');
  iframe.style('z-index', '0');

  let count = 50;
  for (let i = 0; i < count; i++) {
    grasses.push(new Grass(i, count));
  }
}

function draw() {
  clear();
  background(202, 240, 248, 51); // 背景色 #caf0f8 加上透明度 0.2 (51/255)
  for (let g of grasses) {
    g.display();
  }

  // 產生並處理氣泡
  if (random() < 0.02) { // 隨機產生氣泡
    bubbles.push(new Bubble());
  }
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    if (bubbles[i].isDead()) bubbles.splice(i, 1);
  }
}

class Grass {
  constructor(index, total) {
    this.x = random(width); // 改為隨機位置，允許重疊
    let c = color(random(colors));
    c.setAlpha(150); // 加入透明度 (0-255)
    this.color = c;
    this.height = random(height * 0.1, height / 3); // 水草的高度
    this.thickness = random(30, 60); // 水草的粗細
    this.swayFreq = random(0.005, 0.02); // 搖晃的頻率
    this.noiseOffset = random(1000); // 讓每根草的擺動不同步
    this.swayRange = random(20, 60);  // 每根水草搖晃幅度不同
  }

  display() {
    blendMode(BLEND); // 使用混合模式產生透明重疊效果
    fill(this.color);
    noStroke();

    let segments = 30;
    let r = this.thickness / 2; // 半徑 (因為 thickness 是總寬度)
    
    beginShape();
    // 左側
    for (let i = 0; i <= segments; i++) {
      let y = map(i, 0, segments, height, height - this.height);
      let n = noise(i * 0.1 + this.noiseOffset, frameCount * this.swayFreq);
      let sway = map(i, 0, segments, 0, this.swayRange);
      let xOffset = map(n, 0, 1, -sway, sway);
      curveVertex(this.x + xOffset - r, y);
    }

    // 頂部圓弧
    let topY = height - this.height;
    let topN = noise(segments * 0.1 + this.noiseOffset, frameCount * this.swayFreq);
    let topSway = this.swayRange;
    let topXOffset = map(topN, 0, 1, -topSway, topSway);
    let topCenterX = this.x + topXOffset;
    
    for (let a = PI; a <= TWO_PI; a += 0.2) {
      curveVertex(topCenterX + cos(a) * r, topY + sin(a) * r);
    }

    // 右側
    for (let i = segments; i >= 0; i--) {
      let y = map(i, 0, segments, height, height - this.height);
      let n = noise(i * 0.1 + this.noiseOffset, frameCount * this.swayFreq);
      let sway = map(i, 0, segments, 0, this.swayRange);
      let xOffset = map(n, 0, 1, -sway, sway);
      curveVertex(this.x + xOffset + r, y);
    }
    endShape(CLOSE);
  }
}

class Bubble {
  constructor() {
    this.x = random(width);
    this.y = height + 10; // 從底部生成
    this.d = random(10, 20); // 氣泡大小
    this.speed = random(1, 3); // 上升速度
    this.popHeight = random(height * 0.1, height * 0.8); // 破掉的高度
    this.popped = false; // 是否破掉
    this.popTimer = 0; // 破掉動畫計時
  }

  update() {
    if (!this.popped) {
      this.y -= this.speed;
      this.x += sin(frameCount * 0.05 + this.y * 0.1) * 0.5; // 左右微幅擺動
      if (this.y < this.popHeight) {
        this.popped = true;
      }
    }
  }

  display() {
    if (!this.popped) {
      noStroke();
      fill(255, 127); // 白色，透明度 0.5
      circle(this.x, this.y, this.d);
      fill(255, 178); // 光點，透明度 0.7
      circle(this.x + this.d * 0.2, this.y - this.d * 0.2, this.d * 0.3);
    } else {
      // 破掉的效果
      this.popTimer++;
      noFill();
      stroke(255, map(this.popTimer, 0, 15, 255, 0)); // 邊框逐漸消失
      circle(this.x, this.y, this.d + this.popTimer * 2); // 圓圈擴大
    }
  }

  isDead() {
    return this.popped && this.popTimer > 15;
  }
}
