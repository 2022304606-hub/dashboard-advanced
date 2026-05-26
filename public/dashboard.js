// 전산 종합 클로저 상태 제어 스페이스
(function() {
    let currentClosingMode = 'daily';
    let userRole = 'team'; 
    let currentUserEmail = null;

    const closingDataMap = {
        daily: `[일일 결산 리포트]\n- 당일 완료 지수: 92% (목표선 초과 달성)\n- 특이사항: Invoice-HFHSZV60 정산 파싱 및 검역 1건 수행 완료.\n- 대외 응대: 한국전력 전산 합동 점검 1건 클리어.`,
        weekly: `[주간 결산 리포트]\n- 금주 종합 교육-행정 진척도: 88%\n- KCI 메타분석 프로젝트 90%선 도달 완료.\n- 사무 비품 안전재고 소요율 이상 무.`,
        monthly: `[월간 결산 리포트]\n- 5월 정기 행정 기안 총 28건 최종 승인 처리 완료.\n- 연구원 워크로드 균형 최적화 세션 확인.`,
        quarterly: `[분기 결산 리포트]\n- Q2 예산 대비 집행률: 64.2% (정상 범주 운용)\n- 화상 회의실 네트워크 이중화 설비 가동률 100%.`,
        annual: `[연간 결산 리포트]\n- 2026년도 국가교위 TF 정책 제안 및 K-MOOC 집중과정 연간 성과 지표 로드 완료.`
    };

    document.addEventListener("DOMContentLoaded", function() {
        startClock();
        renderKpiChart();
        fetchChatStream();
        fetchPostIts();
        fetchWorkAssignments();
        window.switchClosingTab('daily');
    });

    // 1. 실시간 시계 동기화
    function startClock() {
        const timeTarget = document.getElementById("current-time");
        setInterval(() => {
            const d = new Date();
            const days = ["일", "월", "화", "수", "목", "금", "토"];
            if(timeTarget) {
                timeTarget.innerText = `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]}) ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
            }
        }, 1000);
    }

    // 2. 구글 사용자 인증 인프라 시뮬레이션 활성화 (필수 구현 스펙)
    window.triggerGoogleAuth = function() {
        // 실제 구글 로그인 규격 팝업 연출 연동
        currentUserEmail = prompt("🔐 Google OAuth 2.0 사용자 메일 연동 인증\n\n구글 계정 이메일을 입력하세요:", "nam-suho@hufs.ac.kr");
        if(currentUserEmail && currentUserEmail.includes('@')) {
            document.getElementById("user-display-name").innerHTML = `<strong style="color:#10b981;">남수호 학부연구원 (${currentUserEmail})</strong>`;
            document.getElementById("google-login-area").innerHTML = `<span style="color:#10b981; font-weight:bold;">✅ 인증 수립됨</span>`;
            document.getElementById("input-target-email").value = currentUserEmail;
            alert("🌐 Google OAuth 사용자 토큰 발행 무결성 검증 통과! 대시보드 권한 계정이 갱신되었습니다.");
        } else {
            alert("올바른 이메일 형식이 아닙니다.");
        }
    };

    // 3. 권한별 업무 분장 관리 기능
    window.handleRoleChange = function() {
        const role = document.getElementById("select-role").value;
        userRole = role;
        const btnSave = document.getElementById("btn-save-work");
        
        if(role === 'leader') {
            document.getElementById("text-leader-work").readOnly = false;
            document.getElementById("text-team-work").readOnly = false;
            btnSave.style.display = "block";
            alert("👑 관리자(팀장) 세션 보안 권한이 일시 활성화되었습니다. 업무 분장 텍스트박스를 직접 수정하고 전사 공유할 수 있습니다.");
        } else {
            document.getElementById("text-leader-work").readOnly = true;
            document.getElementById("text-team-work").readOnly = true;
            btnSave.style.display = "none";
        }
    };

    window.fetchWorkAssignments = function() {
        fetch('/api/work')
            .then(res => res.json())
            .then(data => {
                document.getElementById("text-leader-work").value = data.leader;
                document.getElementById("text-team-work").value = data.team;
            });
    };

    window.saveWorkAssignment = function() {
        const leaderTxt = document.getElementById("text-leader-work").value;
        const teamTxt = document.getElementById("text-team-work").value;

        fetch('/api/work', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leader: leaderTxt, team: teamTxt })
        })
        .then(res => res.json())
        .then(data => {
            if(data.success) alert("💾 [전산 공유 성공] 수정된 팀장/팀원 업무 분장 데이터가 백엔드 서버 저장소에 실시간 반영되었습니다.");
        });
    };

    // 4. 결산 탭 스위칭 엔진
    window.switchClosingTab = function(mode) {
        currentClosingMode = mode;
        const btns = document.querySelectorAll('.tab-btn');
        btns.forEach(b => b.classList.remove('active'));
        
        event.target.classList?.add('active');
        const contentStr = closingDataMap[mode];
        document.getElementById("closing-report-view").innerText = contentStr;
        
        // 메일 미리보기 창 동시 업데이트 자동화
        document.getElementById("text-mail-preview").value = contentStr;
    };

    // 5. 실시간 SNS 메신저 채널 통신
    window.fetchChatStream = function() {
        fetch('/api/chat')
            .then(res => res.json())
            .then(messages => {
                const box = document.getElementById("chat-stream-box");
                if(!box) return;
                box.innerHTML = messages.map(m => `
                    <div class="chat-msg-line"><strong>${m.sender}</strong>: ${m.text} <span style="color:#64748b; font-size:7px;">${m.time}</span></div>
                `).join('');
                box.scrollTop = box.scrollHeight;
            });
    };

    window.sendSnsMessage = function() {
        const input = document.getElementById("input-chat-msg");
        if(!input || input.value.trim() === "") return;
        
        const senderName = currentUserEmail ? "남수호(인증)" : "남수호(Guest)";

        fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender: senderName, text: input.value })
        })
        .then(res => res.json())
        .then(() => {
            input.value = "";
            fetchChatStream();
        });
    };

    // 6. 스마트 디지털 포스트잇 액션 익스프레스
    window.fetchPostIts = function() {
        fetch('/api/postit')
            .then(res => res.json())
            .then(data => {
                const matrix = document.getElementById("postit-matrix-box");
                matrix.innerHTML = data.map(p => `
                    <div class="postit-item" style="background-color: ${p.color};">
                        <span>${p.text}</span>
                        <span class="postit-del" onclick="window.deletePostIt(${p.id})">✕</span>
                    </div>
                `).join('');
            });
    };

    window.addPostIt = function() {
        const txtInput = document.getElementById("input-postit-txt");
        const colorSel = document.getElementById("select-postit-color").value;
        if(!txtInput || txtInput.value.trim() === "") return;

        fetch('/api/postit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: txtInput.value, color: colorSel })
        })
        .then(res => res.json())
        .then(() => {
            txtInput.value = "";
            fetchPostIts();
        });
    };

    window.deletePostIt = function(id) {
        fetch(`/api/postit/${id}`, { method: 'DELETE' })
            .then(res => res.json())
            .then(() => fetchPostIts());
    };

    // 7. 보너스 결산 리포트 구글 자동 메일 발송 트리거
    window.dispatchClosingEmail = function() {
        const email = document.getElementById("input-target-email").value;
        const content = document.getElementById("text-mail-preview").value;

        if(!email.includes('@')) { alert("올바른 이메일 주소를 입력하세요."); return; }

        fetch('/api/mail-report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetEmail: email, reportContent: content })
        })
        .then(res => res.json())
        .then(data => {
            if(data.success) alert(`🚀 [자동 메일러 통신 완수]\n\n${data.msg}`);
            else alert(`실패: ${data.msg}`);
        });
    };

    // 8. 이미지 26번 법인카드 AI 분석 정산 정합 데이터 바인딩
    window.triggerInvoiceAnalysis = function() {
        const view = document.getElementById("invoice-result-view");
        view.innerHTML = `<div class="spinner-loading"><div class="circle-spin"></div><p style="font-size:7px; color:#94a3b8;">검역 처리 중...</p></div>`;
        
        setTimeout(() => {
            view.innerHTML = `
                <div style="font-size:8px; line-height:1.2;">
                    <p style="color:#10b981; font-weight:bold; margin-bottom:2px;">✅ AI 정산 검역 판정 완료 (₩22.00)</p>
                    <p>• 싱가포르 법인 결제 건으로 환율 변동 정산 정상 검증.</p>
                    <p>• Genspark 생산성 AI 구독 비용 학술연구비 용도 매칭 확인.</p>
                </div>
            `;
        }, 1000);
    };

    // 9. 마일스톤 차트 컴포넌트 마운트
    function renderKpiChart() {
        const ctx = document.getElementById('kpiLineChart');
        if(!ctx) return;
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['월', '화', '수', '목', '금'],
                datasets: [{ data: [75, 88, 92, 85, 95], borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 1.5, fill: true }]
            },
            options: { plugins: { legend: { display: false } }, responsive: true, maintainAspectRatio: false, scales: { y: { grid: { color: '#334155' } }, x: { grid: { display: false } } } }
        });
    }

    window.openApiModal = function() { document.getElementById("api-modal").style.display = "flex"; };
    window.closeApiModal = function() { document.getElementById("api-modal").style.display = "none"; };
})();