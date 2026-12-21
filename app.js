// ==========================================
// 1. ตั้งค่าการเชื่อมต่อ Supabase
// ==========================================
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_PUBLIC_ANON_KEY';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// 2. ตัวแปรเดิมของเกม
// ==========================================
var point = 0;
var resetTimer = null;
var normalImage = 'Gemini_Generated_Image_cc5ee8b8f9785a61.png';
var clickedImage = 'Gemini_Generated_Image_643c57f5c82a920e.png';
var sound = new Audio('universfield-bubble-pop-06-351337.mp3');

// ตัวแปรสำหรับเก็บสถานะผู้เล่นและหน่วงเวลาบันทึก
var currentUserId = null;
var saveTimer = null;

// ==========================================
// 3. ล็อกอินอัตโนมัติและดึงคะแนนเดิมเมื่อโหลดหน้าเว็บ
// ==========================================
window.addEventListener('DOMContentLoaded', async function () {
    // ตรวจสอบเซสชันเดิม ถ้าไม่มีให้ล็อกอินแบบไม่ระบุตัวตน (Anonymous)
    let { data: { session } } = await supabaseClient.auth.getSession();

    if (!session) {
        const { data, error } = await supabaseClient.auth.signInAnonymously();
        if (error) {
            console.error('ล็อกอินไม่สำเร็จ:', error.message);
            return;
        }
        session = data.session;
    }

    currentUserId = session.user.id;

    // ดึงคะแนนเดิมของผู้เล่นจากตาราง scores
    const { data: scoreData } = await supabaseClient
        .from('scores')
        .select('score')
        .eq('user_id', currentUserId)
        .maybeSingle();

    if (scoreData) {
        point = scoreData.score;
        document.getElementById('point').textContent = point;
    }

    // โหลดตารางคะแนนรวม
    await loadLeaderboard();
});

// ==========================================
// 4. ฟังก์ชันกดคลิกเดิม + บันทึกคะแนนลงฐานข้อมูล
// ==========================================
function pop() {
    point += 1;
    document.getElementById('point').textContent = point;
    sound.currentTime = 0;
    sound.play();

    var image = document.getElementById('pic');
    image.src = clickedImage;

    if (resetTimer !== null) {
        clearTimeout(resetTimer);
    }

    resetTimer = setTimeout(function () {
        image.src = normalImage;
        resetTimer = null;
    }, 100);

    // หน่วงเวลา 0.5 วินาทีหลังหยุดคลิก ค่อยส่งคะแนนไปบันทึก (ป้องกันการยิงถี่เกินไป)
    if (saveTimer !== null) {
        clearTimeout(saveTimer);
    }
    saveTimer = setTimeout(saveScoreToSupabase, 500);
}

function change_pic() {
    document.getElementById('pic').src = normalImage;
}

// ==========================================
// 5. ฟังก์ชันบันทึกคะแนนและอัปเดตตารางคะแนน
// ==========================================
async function saveScoreToSupabase() {
    if (!currentUserId) return;

    const { error } = await supabaseClient
        .from('scores')
        .upsert({
            user_id: currentUserId,
            score: point,
            updated_at: new Date().toISOString()
        });

    if (error) {
        console.error('บันทึกคะแนนไม่สำเร็จ:', error.message);
    } else {
        await loadLeaderboard();
    }
}

async function loadLeaderboard() {
    const { data: topScores, error } = await supabaseClient
        .from('scores')
        .select('user_id, score')
        .order('score', { ascending: false })
        .limit(10);

    if (error) {
        console.error('โหลดตารางคะแนนไม่สำเร็จ:', error.message);
        return;
    }

    const listEl = document.getElementById('leaderboard');
    if (!listEl) return;

    listEl.innerHTML = '';

    topScores.forEach(function (row, index) {
        const li = document.createElement('li');
        // แสดง ID 8 ตัวแรกให้อ่านง่าย (หากต้องการแสดงเต็มให้เปลี่ยนเป็น row.user_id)
        const displayId = row.user_id.slice(0, 8);
        const isMe = row.user_id === currentUserId ? ' (คุณ)' : '';

        li.textContent = `#${index + 1} | ID: ${displayId}...${isMe} — คะแนน: ${row.score}`;
        listEl.appendChild(li);
    });
}
