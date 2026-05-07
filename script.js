// 1. إعدادات Firebase
const config = { databaseURL: "https://live-498c4-default-rtdb.firebaseio.com/" };
firebase.initializeApp(config);
const db = firebase.database();
const auth = firebase.auth();

let currentUser = null;
let coins = 0;

// 2. دالة تسجيل الدخول (نظام Redirect للموبايل)
function signInWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithRedirect(provider);
}

// 3. معالجة نتيجة تسجيل الدخول بعد العودة من جوجل
auth.getRedirectResult().then((result) => {
    if (result.user) {
        currentUser = result.user;
        document.getElementById('login-screen').style.display = 'none';
        initApp();
    }
}).catch((error) => {
    console.error("Error during login:", error);
});

// 4. مراقبة حالة المستخدم الحالية
auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
        document.getElementById('login-screen').style.display = 'none';
        initApp();
    } else {
        document.getElementById('login-screen').style.display = 'flex';
    }
});

// 5. تشغيل المنصة
function initApp() {
    // التحقق من صاحب القناة
    const adminEmail = "Qegyuiweyu@gmail.com"; 
    const isStreamer = (currentUser.email.toLowerCase() === adminEmail.toLowerCase());
    const myRank = isStreamer ? "STREAMER" : "MEMBER";

    document.getElementById('user-rank').innerText = myRank;
    if(isStreamer) {
        document.getElementById('user-rank').style.color = "#ff007a";
        document.getElementById('user-rank').style.fontWeight = "900";
    }

    // عداد المشاهدين الحقيقي
    const presenceRef = db.ref('online_users').push();
    presenceRef.set({ name: currentUser.displayName, loginTime: Date.now() });
    presenceRef.onDisconnect().remove();

    db.ref('online_users').on('value', snap => {
        document.getElementById('v-count').innerText = snap.numChildren();
    });

    // نظام العملات
    setInterval(() => {
        coins += 10;
        document.getElementById('user-coins').innerText = coins;
    }, 10000);

    // محرك الشات الفوري
    db.ref("messages").limitToLast(25).on("child_added", snap => {
        const d = snap.val();
        const box = document.getElementById('chat-scroller');
        const div = document.createElement('div');
        div.className = 'cyber-msg';
        
        const color = d.rank === "STREAMER" ? "#ff007a" : "#00d4ff";
        div.innerHTML = `
            <span class="u-name" style="color:${color}"><span class="rank-badge">${d.rank}</span> ${d.user}</span>
            <span>${d.content}</span>
        `;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
    });
}

// 6. وظائف التفاعل والإرسال
function emit() {
    const inp = document.getElementById('ultra-input');
    const adminEmail = "Qegyuiweyu@gmail.com";
    if (inp.value.trim() && currentUser) {
        const isStreamer = (currentUser.email.toLowerCase() === adminEmail.toLowerCase());
        db.ref("messages").push().set({
            user: currentUser.displayName,
            rank: isStreamer ? "STREAMER" : "MEMBER",
            content: inp.value.trim()
        });
        inp.value = "";
    }
}

function sendReact(emoji) {
    if (!currentUser) return;
    const adminEmail = "Qegyuiweyu@gmail.com";
    const isStreamer = (currentUser.email.toLowerCase() === adminEmail.toLowerCase());
    db.ref("messages").push().set({
        user: currentUser.displayName,
        rank: isStreamer ? "STREAMER" : "REACTION",
        content: "أرسل تفاعلاً: " + emoji
    });
}
