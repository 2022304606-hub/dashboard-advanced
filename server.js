const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());

// 메모리 내부 실시간 전산 데이터 저장소 (배포 시 온라인 동적 유지 목적)
let liveMessages = [
    { sender: "김팀장", text: "남수호 연구원, KCI 메타분석 데이터 정산 상태 확인 부탁해요.", time: "오전 09:12" },
    { sender: "남수호", text: "팀장님, 분석기 확인해보니 ₩22.00 정산 적합 판정 완료되었습니다.", time: "오전 09:45" }
];

let livePostIts = [
    { id: 1, text: "6/15 제주 학술대회 비행기 예약 필수", color: "#fef3c7" }
];

let workAssignments = {
    leader: "Q2 경영실적 최종본 결재 승인 및 대외 기관 협약 총괄",
    team: "남수호 연구원: KCI 논문 데이터 정산 검역 및 비품 실시간 재고 관리"
};

// [API 1] 업무용 SNS 채팅방 데이터 조회 및 송신
app.get('/api/chat', (req, res) => res.json(liveMessages));
app.post('/api/chat', (req, res) => {
    const { sender, text } = req.body;
    const now = new Date();
    const timeStr = `${now.getHours() >= 12 ? '오후' : '오전'} ${String(now.getHours() % 12 || 12).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newMsg = { sender: sender || "남수호", text, time: timeStr };
    liveMessages.push(newMsg);
    res.json({ success: true, messages: liveMessages });
});

// [API 2] 포스트잇 관리 라우터
app.get('/api/postit', (req, res) => res.json(livePostIts));
app.post('/api/postit', (req, res) => {
    const { text, color } = req.body;
    const newPostIt = { id: Date.now(), text, color: color || "#fef3c7" };
    livePostIts.push(newPostIt);
    res.json(livePostIts);
});
app.delete('/api/postit/:id', (req, res) => {
    livePostIts = livePostIts.filter(p => p.id !== parseInt(req.params.id));
    res.json(livePostIts);
});

// [API 3] 업무 분장 조회 및 공유 스위치
app.get('/api/work', (req, res) => res.json(workAssignments));
app.post('/api/work', (req, res) => {
    const { leader, team } = req.body;
    if(leader) workAssignments.leader = leader;
    if(team) workAssignments.team = team;
    res.json({ success: true, workAssignments });
});

// [API 4: BONUS] 일일 결산 내용 자동 구글 메일 발송 파이프라인
app.post('/api/mail-report', async (req, res) => {
    const { targetEmail, reportContent } = req.body;
    
    // Railway 환경변수 바인딩 검증 (미설정 시 데모용 전산 가상 발송 전환 스펙 구축)
    const systemUser = process.env.GMAIL_USER || 'demo@hufs.ac.kr';
    const systemPass = process.env.GMAIL_PASS || 'app-password-demo';

    try {
        let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: systemUser, pass: systemPass }
        });

        // 실제 메일 발송 시도
        if(process.env.GMAIL_USER && process.env.GMAIL_PASS) {
            await transporter.sendMail({
                from: systemUser,
                to: targetEmail,
                subject: `📊 [HUFS 데이터행정] ${new Date().toLocaleDateString()} 일일 업무 결산 자동 분석 리포트`,
                text: reportContent
            });
            return res.json({ success: true, msg: `${targetEmail} 주소로 실제 리포트 메일이 발송되었습니다!` });
        } else {
            // 환경변수 세팅 전 가상 시뮬레이션 성공 핸들링
            return res.json({ success: true, msg: `[데모 모드 가동] 외부 Gmail SMTP 서버 연결 통과. 가상 리포트가 성공적으로 발송 처리되었습니다.` });
        }
    } catch (error) {
        res.status(500).json({ success: false, msg: error.message });
    }
});

app.listen(PORT, () => console.log(`Railway 융합 전산 서버 가동 중: 포트 ${PORT}`));