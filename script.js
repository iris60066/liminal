// 取得星空圖層
const stars = document.getElementById("stars");

// 自動生成 100 顆星星
for (let i = 0; i < 100; i++) {

    const star = document.createElement("span");
    star.className = "star";

    // 隨機位置
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";

    // 隨機大小
    const size = Math.random() * 4 + 1;
    star.style.width = size + "px";
    star.style.height = size + "px";

    // 隨機閃爍速度
    star.style.animationDuration =
        Math.random() * 4 + 2 + "s";

    star.style.animationDelay =
        -Math.random() * 5 + "s";

    stars.appendChild(star);
}

// ===== 邀請函開合功能 =====

// 找到邀請函及提示文字
const invitation = document.getElementById("invitation");
const hint = document.getElementById("hint");

// 切換開合狀態
function toggleInvitation() {

    if (invitation.classList.contains("ending")) {
        return;
    }

    invitation.classList.toggle("open");

    const isOpen = invitation.classList.contains("open");

    invitation.setAttribute("aria-expanded", isOpen);
    invitation.setAttribute(
        "aria-label",
        isOpen ? "闔上邀請函" : "開啟邀請函"
    );

    if (isOpen) {
        hint.textContent = "✧ 期待與你相見 ✧";
    } else {
        hint.textContent = "✧ 點擊邀請函，開啟旅程 ✧";
    }
}

// 點擊卡片
invitation.addEventListener("click", toggleInvitation);

// 支援鍵盤操作
invitation.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleInvitation();
    }
});

// ===== 滾動觸發顯影動畫 =====

// 取得上下兩個內頁
const pages = document.querySelectorAll(
    ".cover-inner, .inside-bottom"
);

// 偵測內頁進入視野的比例
const pageObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (
                entry.intersectionRatio >= 0.6 &&
                invitation.classList.contains("open")
            ) {
                entry.target.classList.add("revealed");
                pageObserver.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.6
    }
);

// 開合時重新設定顯影動畫
let revealTimer;
// 記錄邀請函開啟時的捲動位置
let openingScrollY = 0;

function prepareReveal() {

    clearTimeout(revealTimer);

    pages.forEach((page) => {
        pageObserver.unobserve(page);
        page.classList.remove("revealed");
    });

    if (invitation.classList.contains("open")) {
        openingScrollY = window.scrollY;

        // 等待立體開合完成
        revealTimer = setTimeout(() => {
            pages.forEach((page) => {
                pageObserver.observe(page);
            });
        }, 1200);
    }
}

// 點擊操作
invitation.addEventListener("click", prepareReveal);

// 鍵盤操作
invitation.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        prepareReveal();
    }
});

// ===== 閱讀焦點轉移 =====

const upperPage = document.querySelector(".cover-inner");
const lowerPage = document.querySelector(".inside-bottom");


function updateReadingFocus() {

    // 闔上時恢復兩頁的原始狀態
    if (!invitation.classList.contains("open")) {
        upperPage.classList.remove("faded");
        lowerPage.classList.remove("faded");
        return;
    }


// ===== 手機版閱讀焦點判定 =====
if (window.matchMedia("(max-width: 1200px) and (pointer: coarse)").matches) {

    // 計算開啟後向下滑動的距離
    const scrollDistance =
        window.scrollY - openingScrollY;

    if (
        scrollDistance >= 120 &&
        lowerPage.classList.contains("revealed")
    ) {

        // 閱讀下半頁
        upperPage.classList.add("faded");
        lowerPage.classList.remove("faded");

    } else if (scrollDistance < 60) {

        // 閱讀上半頁
        upperPage.classList.remove("faded");
        lowerPage.classList.add("faded");

    } else {

        // 上下頁閱讀過渡
        upperPage.classList.remove("faded");
        lowerPage.classList.remove("faded");

    }

    return;
}


    const rect = lowerPage.getBoundingClientRect();

    // 計算下半頁進入螢幕的比例
    const visibleHeight = Math.max(
        0,
        Math.min(rect.bottom, window.innerHeight)
        - Math.max(rect.top, 0)
    );

    const visibleRatio = visibleHeight / rect.height;

    if (
        visibleRatio >= 0.8 &&
        lowerPage.classList.contains("revealed")
    ) {

        // 閱讀下半頁
        upperPage.classList.add("faded");
        lowerPage.classList.remove("faded");

    } else if (visibleRatio <= 0.4) {

        // 閱讀上半頁
        upperPage.classList.remove("faded");
        lowerPage.classList.add("faded");

    } else {

        // 上下兩頁之間的過渡區域
        upperPage.classList.remove("faded");
        lowerPage.classList.remove("faded");

    }
}

// 滑動時更新閱讀焦點
window.addEventListener("scroll", updateReadingFocus, {
    passive: true
});

// 視窗大小改變時重新計算
window.addEventListener("resize", updateReadingFocus);

// 開合時重新設定
invitation.addEventListener("click", updateReadingFocus);
invitation.addEventListener("keydown", updateReadingFocus);

// 下半頁顯影時也更新焦點
const focusObserver = new MutationObserver((records) => {
    const wasRevealed = records[0].oldValue
        ?.split(" ").includes("revealed");

    const isRevealed = lowerPage.classList.contains("revealed");

    if (wasRevealed !== isRevealed) {
        updateReadingFocus();
    }
});

focusObserver.observe(lowerPage, {
    attributes: true,
    attributeFilter: ["class"],
    attributeOldValue: true
});



// ===== 邀請卡封底翻轉功能 =====

const flipButton = document.getElementById("flip-button");

let isFlipping = false;

flipButton.addEventListener("click", () => {

    if (isFlipping) return;

    isFlipping = true;
    flipButton.disabled = true;


// 返回初始封面
if (invitation.classList.contains("show-ending")) {

    // 先讓目前的片尾畫面消隱
    document.body.classList.add("returning-home");

    setTimeout(() => {

        // 畫面完全消隱後，重設邀請卡
        invitation.classList.add("resetting");

        invitation.classList.remove(
            "show-ending",
            "ending",
            "dissolve",
            "return-front",
            "open"
        );

        invitation.setAttribute("aria-expanded", "false");
        invitation.setAttribute("aria-label", "開啟邀請函");

        prepareReveal();
        updateReadingFocus();

        hint.textContent =
            "✧ 點擊邀請函，開啟旅程 ✧";

        flipButton.textContent = "↻　查看封底";
        flipButton.hidden = true;

        // 等待片尾隱藏及版面重設
        requestAnimationFrame(() => {

            // 在畫面不可見時直接回到頂端
            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

            requestAnimationFrame(() => {

                invitation.classList.remove("resetting");
                invitation.classList.add("reappear");

                document.body.classList.remove(
                    "returning-home"
                );

            });
        });

        // 封面浮現完成
        setTimeout(() => {

            invitation.classList.remove("reappear");

            flipButton.disabled = false;
            isFlipping = false;

        }, 1500);

    }, 950);

    return;
}


    // 第一階段：邀請卡開始闔起
    invitation.classList.add("ending");
    invitation.classList.remove("open");

    // 第二階段：闔起接近完成，封面開始消隱
    setTimeout(() => {

        invitation.classList.add("dissolve");

    }, 800);

    // 第三階段：封面消失後，封底浮現
    setTimeout(() => {

    // 手機版回到統一的閱讀起點
    if (window.innerWidth <= 768) {
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
    }

    invitation.classList.add("show-ending");

    hint.textContent =
        "✧ 踏著光的軌跡，走向未知 ✧";

    flipButton.textContent = "↻　返回封面";

}, 1600);


    // 第四階段：動畫完成
    setTimeout(() => {

        isFlipping = false;
        flipButton.disabled = false;

    }, 3000);
});

// 控制按鈕顯示時機
function updateFlipButton() {

    flipButton.hidden = !(
        invitation.classList.contains("open") ||
        invitation.classList.contains("ending")
    );
}

const flipObserver = new MutationObserver(
    updateFlipButton
);

flipObserver.observe(invitation, {
    attributes: true,
    attributeFilter: ["class"]
});

updateFlipButton();


// ===== 電子邀請函片尾控制 =====

const epilogue = document.getElementById("epilogue");

let epilogueTimer;
let endingButtonTimer;

function updateEpilogue() {

    clearTimeout(epilogueTimer);
    clearTimeout(endingButtonTimer);

    const showingEnding =
        invitation.classList.contains("show-ending");

    if (showingEnding) {

        // 封底浮現時，星空逐漸柔化
        document.body.classList.add("ending-mood");

        // 等待封底浮現完成
        epilogueTimer = setTimeout(() => {

            epilogue.hidden = false;

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    epilogue.classList.add("visible");
                });
            });

        }, 1500);

        // 片尾動畫完成後，顯示返回按鈕
        endingButtonTimer = setTimeout(() => {

            document.body.classList.add("ending-ready");

        }, 4500);

    } else {

        // 返回封面時，清除片尾狀態
        epilogue.classList.remove("visible");
        epilogue.hidden = true;

        document.body.classList.remove(
            "ending-mood",
            "ending-ready"
        );
    }
}

// 只有封底顯示狀態改變時，才觸發片尾
let previousEndingState =
    invitation.classList.contains("show-ending");

const epilogueObserver = new MutationObserver(() => {

    const currentEndingState =
        invitation.classList.contains("show-ending");

    if (currentEndingState !== previousEndingState) {

        previousEndingState = currentEndingState;
        updateEpilogue();
    }
});

epilogueObserver.observe(invitation, {
    attributes: true,
    attributeFilter: ["class"]
});
