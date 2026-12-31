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


// ===== 互動星空頁面控制 =====

const enterStarlight = document.getElementById("enter-starlight");
const leaveStarlight = document.getElementById("leave-starlight");
const starlightPage = document.getElementById("starlight-page");

// 根據片尾狀態顯示星空入口

function updateStarlightEntry() {
    enterStarlight.hidden =
        !document.body.classList.contains("ending-ready") ||
        document.body.classList.contains("returning-home");
}

const starlightEntryObserver = new MutationObserver(
    updateStarlightEntry
);

starlightEntryObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["class"]
});

updateStarlightEntry();

// 進入星空頁面

enterStarlight.addEventListener("click", () => {

    starlightPage.hidden = false;

    document.body.classList.add("starlight-active");

    starlightPage.scrollTop = 0;

    // 讀取雲端累計點亮次數
    refreshLightCount();

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            starlightPage.classList.add("visible");
        });
    });

});

// 返回原本的邀請函


// ===== 從星空返回封面 =====

leaveStarlight.addEventListener("click", () => {

    leaveStarlight.disabled = true;

    // 執行返回封面動畫
    document.getElementById("flip-button").click();

    setTimeout(() => {

        document.body.classList.remove("starlight-active");

        // 星空畫面緩緩消隱
        starlightPage.classList.remove("visible");

        setTimeout(() => {

            starlightPage.hidden = true;

            // 重置本次體驗狀態
            hasLitStarlight = false;
            lightStar.disabled = false;

            // 恢復星空原始外觀
            starlightPage.classList.remove("lit");

            starlightSky.querySelectorAll(".starlight-dot")
                .forEach(dot => {
                    dot.classList.remove("illuminated");
                });

            // 恢復初始文字
            starlightTitle.textContent =
                "出發之前，想向你借一束光。";

            starlightMessage.textContent =
                "輕觸星星，為即將走向未知的我們送上一份祝福。";

            starlightPage.classList.remove("changing-text");

            leaveStarlight.disabled = false;

        }, 1200);

    }, 1000);

});

// ===== 生成個人星空 =====

const starlightSky = document.getElementById("starlight-sky");
const lightStar = document.getElementById("light-star");
const lightCount = document.getElementById("light-count");
const starlightTitle = document.getElementById("starlight-title");
const starlightMessage = document.getElementById("starlight-message");

const starAmount = 180;

let hasLitStarlight = false;

// 隨機生成星星的位置、大小及亮度

for (let i = 0; i < starAmount; i++) {

    const dot = document.createElement("span");

    dot.className = "starlight-dot";

    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = 0.6 + Math.random() * 2;

    dot.style.left = `${x}%`;
    dot.style.top = `${y}%`;

    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;

    dot.style.setProperty(
        "--brightness",
        0.35 + Math.random() * 0.65
    );

    dot.style.setProperty(
        "--duration",
        `${2 + Math.random() * 5}s`
    );

    dot.style.setProperty(
        "--twinkle-delay",
        `${1.8 + Math.random() * 3}s`
    );

    starlightSky.appendChild(dot);

}

// ===== 點亮星空 =====

lightStar.addEventListener("click", () => {

    // 避免同一次瀏覽中重複點亮

    if (hasLitStarlight) return;

    hasLitStarlight = true;

    lightStar.disabled = true;

    starlightPage.classList.add("lit");

    const dots = starlightSky.querySelectorAll(".starlight-dot");

    const center = lightStar.getBoundingClientRect();

    const centerX = center.left + center.width / 2;
    const centerY = center.top + center.height / 2;

    // 根據星星與中央四芒星的距離，
    // 依序點亮，形成向外擴散的效果

    dots.forEach(dot => {

        const rect = dot.getBoundingClientRect();

        const distance = Math.hypot(
            rect.left - centerX,
            rect.top - centerY
        );

        const delay = distance * 1.6;

        setTimeout(() => {
            dot.classList.add("illuminated");
        }, delay);

    });

    // 主文案淡出

    setTimeout(() => {

        starlightPage.classList.add("changing-text");

    }, 800);

    // 更換文案並重新浮現

    setTimeout(() => {

        starlightTitle.textContent =
            "很高興，這段旅程有你。";

        starlightMessage.textContent =
            "願我們帶著彼此的微光，走向各自理想的模樣。";

        starlightPage.classList.remove("changing-text");

    }, 1500);

    // 更新雲端累計點亮次數
    setTimeout(() => {

    recordStarlight();

}, 2200);

});


// ===== 雲端星空計數 =====

const starlightStorageKey = "liminal-starlight-lit";

// 讀取目前的累計點亮次數

async function refreshLightCount() {

    try {

        const count = await window.readLightCount();

        lightCount.textContent =
            count.toLocaleString("en-US");

    } catch (error) {

        console.warn("暫時無法讀取星空計數", error);

        lightCount.textContent = "—";

    }

}

// 記錄本次點亮

async function recordStarlight() {

    try {

        // 確認這個瀏覽器是否已經點亮過

        if (localStorage.getItem(starlightStorageKey) === "true") {

            await refreshLightCount();

            return;

        }

        // 將雲端計數增加 1

        await window.addLightCount();

        // 成功寫入後，記住點亮紀錄

        localStorage.setItem(starlightStorageKey, "true");

        // 更新畫面上的累計數字

        await refreshLightCount();

    } catch (error) {

        console.warn("暫時無法記錄點亮次數", error);

        lightCount.textContent = "—";

    }

}

// ===== 展覽地圖功能 =====

document.getElementById("taipei-map").addEventListener("click", () => {
    window.open(
        "https://maps.app.goo.gl/cqzfLc4gufHhT7jf7",
        "_blank",
        "noopener,noreferrer"
    );
});

document.getElementById("chiayi-map").addEventListener("click", () => {
    window.open(
        "https://maps.app.goo.gl/1azcMPCMDiEqMyT36",
        "_blank",
        "noopener,noreferrer"
    );
});

// ===== 行事曆選單展開功能 =====

const calendarCities = ["taipei", "chiayi"];

function closeCalendarMenus() {
    calendarCities.forEach(city => {
        document.getElementById(
            city + "-calendar-menu"
        ).classList.remove("active");

        const button = document.getElementById(
            city + "-calendar"
        );

        button.textContent = "＋ 加入行事曆";
        button.setAttribute("aria-expanded", "false");
    });
}

calendarCities.forEach(city => {
    const button = document.getElementById(
        city + "-calendar"
    );

    const menu = document.getElementById(
        city + "-calendar-menu"
    );

    button.addEventListener("click", () => {
        const wasOpen = menu.classList.contains("active");

        closeCalendarMenus();

        if (!wasOpen) {
            menu.classList.add("active");
            button.textContent = "− 加入行事曆";
            button.setAttribute("aria-expanded", "true");
        }
    });
});

document.getElementById("flip-button")
    .addEventListener("click", closeCalendarMenus);

document.getElementById("invitation")
    .addEventListener("click", closeCalendarMenus);

// ===== 展覽行事曆資料 =====

const exhibitionEvents = {
    taipei: {
        title: "LIMINAL 畢業設計成果展｜臺北展",
        start: "20270528",
        end: "20270601",
        location: "臺北松山文創園區二號倉庫，臺北市信義區光復南路133號"
    },

    chiayi: {
        title: "LIMINAL 畢業設計成果展｜嘉義展",
        start: "20270605",
        end: "20270607",
        location: "嘉義中埔穀倉園區耕食堂 AB，嘉義縣中埔鄉金蘭村14鄰頂山門36號"
    }
};

const exhibitionDescription =
    "國立嘉義大學景觀學系第18屆畢業設計成果展\n" +
    "踏著光的軌跡，走向未知。\n\n" +
    "更多展覽資訊及開放時間，將陸續於 Instagram 公布，歡迎追蹤我們！\n\n" +
    "Instagram：https://www.instagram.com/ncyula116/\n\n";

// ===== Google 行事曆功能 =====

function openGoogleCalendar(city) {
    const event = exhibitionEvents[city];

    const params = new URLSearchParams({
        action: "TEMPLATE",
        text: event.title,
        dates: event.start + "/" + event.end,
        details: exhibitionDescription,
        location: event.location,
        ctz: "Asia/Taipei"
    });

    window.open(
        "https://calendar.google.com/calendar/render?" +
        params.toString(),
        "_blank",
        "noopener,noreferrer"
    );
}

calendarCities.forEach(city => {
    document.getElementById(city + "-google")
        .addEventListener("click", () => {
            openGoogleCalendar(city);
        });
});

// ===== TimeTree 公開活動功能 =====

const timeTreeLinks = {
    taipei: "https://timetr.ee/p/ncyula116/3133448690749778378",
    chiayi: "https://timetr.ee/p/ncyula116/3133455912368188272"
};

calendarCities.forEach(city => {
    document.getElementById(city + "-timetree")
        .addEventListener("click", () => {
            window.open(
                timeTreeLinks[city],
                "_blank",
                "noopener,noreferrer"
            );
        });
});