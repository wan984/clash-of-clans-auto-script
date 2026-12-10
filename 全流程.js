// ================= 第一部分：启动与前置准备 =================
console.show();
log("准备启动《部落冲突》...");

let pkg = "com.tencent.tmgp.supercell.clashofclans";
app.launchPackage(pkg); 
sleep(15000); // 等待游戏加载

auto.waitFor();
if (!requestScreenCapture()) {
    toastLog("请允许截屏！");
    exit();
}

let folderPath = "./coc_picture/";

// --- 核心函数 1：找图并点击（带日志） ---
function clickImage(imgName, threshold = 0.75) {
    let imgPath = folderPath + imgName;
    if (!files.exists(imgPath)) return false;

    let template = images.read(imgPath);
    let screen = captureScreen();
    let point = images.findImage(screen, template, { threshold: threshold });
    
    if (point) {
        let cx = point.x + Math.floor(template.getWidth() / 2);
        let cy = point.y + Math.floor(template.getHeight() / 2);
        toastLog("✅ 点击: " + imgName);
        click(cx, cy);
        sleep(1500); // 前置界面切换，稍微等久一点
        template.recycle();
        screen.recycle();
        return true;
    }
    template.recycle();
    screen.recycle();
    return false;
}

// --- 核心函数 2：判断是否为灰色 ---
function isGreyColor(screenObj, imgW, imgH, startX, startY) {
    let centerX = startX + Math.floor(imgW / 2);
    let centerY = startY + Math.floor(imgH / 2);
    let points = [
        [centerX, centerY],                             
        [centerX, centerY - Math.floor(imgH * 0.2)],    
        [centerX, centerY + Math.floor(imgH * 0.2)]     
    ];
    for (let i = 0; i < points.length; i++) {
        let px = points[i][0], py = points[i][1];
        if (px < 0 || py < 0 || px >= screenObj.width || py >= screenObj.height) continue;
        let colorInt = images.pixel(screenObj, px, py); 
        let r = colors.red(colorInt), g = colors.green(colorInt), b = colors.blue(colorInt);
        if ((Math.max(r, g, b) - Math.min(r, g, b)) >= 10) return false; 
    }
    return true;
}

// ================= 第二部分：执行前置流程 =================
log("====== 🚀 开始执行前置捐兵流程 ======");
if (clickImage("Chat..png")) {
    if (clickImage("Clan_Chat.png")) {
        if (clickImage("Help.jpg")) {
            log("🎉 成功进入增援界面！开始自动捐兵...");
        } else {
            log("🛑 没看到求援按钮"); exit();
        }
    } else { log("🛑 没找到部落频道"); exit(); }
} else { log("🛑 没找到主界面聊天"); exit(); }


// ================= 第三部分：无滑动，极速捐兵核心逻辑 =================
// ... （前置启动和打开增援界面的代码保持不变，直接复制上面的即可） ...

// ================= 第三部分：坐标缓存极速捐兵核心 =================
let allImages = files.listDir(folderPath, function(name) {
    return (name.endsWith(".png") || name.endsWith(".jpg")) && 
           name !== "Chat..png" && name !== "Clan_Chat.png" && name !== "Help.jpg";
});

let clickCount = 0;
let maxClicks = 60; 

// 【新增】用于缓存上一次的坐标
let lastX = -1;
let lastY = -1;
let lastW = 0;
let lastH = 0;

toastLog("进入极速缓存模式，开始捐兵...");

while (clickCount < maxClicks) {
    let screen = captureScreen();
    let foundAndClicked = false;

    // 1. 【缓存命中判定】如果之前找过，先看看那个位置是否还有彩色兵
    if (lastX !== -1) {
        // 只检查上次的坐标区域，不进行全屏找图！
        if (!isGreyColor(screen, lastW, lastH, lastX, lastY)) {
            // 依然是彩色，说明位置没变，直接点！
            let cx = lastX + Math.floor(lastW / 2);
            let cy = lastY + Math.floor(lastH / 2);
            
            clickCount++;
            toastLog("⚡ 极速连点 (缓存命中): 第 " + clickCount + " 次");
            click(cx, cy);
            foundAndClicked = true;
            
            // 间隔 0.1 秒
            sleep(10); 
            screen.recycle();
            continue; // 直接进入下一次循环，跳过全屏找图
        } else {
            // 变灰了，说明这个兵被掏空了，清空缓存，准备重新找
            log("📉 缓存位置已变灰，准备重新扫描屏幕...");
            lastX = -1; 
            lastY = -1;
        }
    }

    // 2. 【全屏扫描】如果没有缓存或缓存失效，才进行全图找图
    if (!foundAndClicked) {
        for (let i = 0; i < allImages.length; i++) {
            let imgName = allImages[i];
            let template = images.read(folderPath + imgName);
            if (!template) continue;

            let point = images.findImage(screen, template, { threshold: 0.70 });
            
            if (point) {
                if (!isGreyColor(screen, template.getWidth(), template.getHeight(), point.x, point.y)) {
                    let cx = point.x + Math.floor(template.getWidth() / 2);
                    let cy = point.y + Math.floor(template.getHeight() / 2);
                    
                    // 记录当前坐标作为缓存
                    lastX = point.x;
                    lastY = point.y;
                    lastW = template.getWidth();
                    lastH = template.getHeight();
                    
                    clickCount++;
                    toastLog("🔎 重新扫描发现目标: " + imgName + "，第 " + clickCount + " 次点击");
                    click(cx, cy);
                    
                    foundAndClicked = true;
                    template.recycle();
                    sleep(100); // 间隔 0.1 秒
                    break; // 跳出找图循环
                }
            }
            template.recycle();
        }
    }
    
    screen.recycle();

    // 3. 如果既没有缓存，全屏扫描也没找到任何彩色的兵
    if (!foundAndClicked && lastX === -1) {
        log("⚠️ 当前屏幕已无可捐彩色目标，停止。");
        break;
    }
}

log("====== 🏁 捐兵任务结束 ======");
log("总共点击了 " + clickCount + " 次。");
toastLog("捐兵结束！");