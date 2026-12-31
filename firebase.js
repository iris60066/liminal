
// ===== Firebase 資料庫連線 =====

import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getFirestore,
    doc,
    getDocFromServer,
    updateDoc,
    increment
} from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// ===== Firebase 專案設定 =====

// 在這裡貼上 Firebase 提供的 firebaseConfig
const firebaseConfig = {
    apiKey: "AIzaSyCOlwjHrHNnN7m73ZEzPfoILOsZYcaqRkY",
    authDomain: "liminal-e5dc2.firebaseapp.com",
    projectId: "liminal-e5dc2",
    storageBucket: "liminal-e5dc2.firebasestorage.app",
    messagingSenderId: "985660556497",
    appId: "1:985660556497:web:5a4233f9cf0f905b77b1f0"
  };


// ===== 初始化資料庫 =====

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 指定計數器的位置

const counterRef = doc(db, "starlight", "counter");

// ===== 讀取累計點亮次數 =====

window.readLightCount = async function () {

    const snapshot = await getDocFromServer(counterRef);

    if (!snapshot.exists()) {
        throw new Error("找不到計數文件");
    }

    return snapshot.data().totalLights;

};

// ===== 增加點亮次數 =====

window.addLightCount = async function () {

    await updateDoc(counterRef, {
        totalLights: increment(1)
    });

};

console.log("Firebase 初始化完成");
