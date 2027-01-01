/**
 * Điểm danh bằng mã / QR kèm vị trí (bản demo: IP luôn mô phỏng, GPS mô phỏng khi không được cấp quyền).
 */
import { getDBSync, saveDBSync, getStudentProgress, saveStudentProgress, addAuditLog } from '../../api.js';
import { showToast, escapeHtml } from '../../main.js';
import { localDate } from './progress.js';
import { isRemote, listRecords, checkIn, describeError } from '../mockapi/store.js';
import { isSampleStudent } from '../mockapi/client.js';

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

let qrStream = null;

/** Tắt camera khi rời mục điểm danh. */
export function stopCamera() {
  qrStream?.getTracks().forEach((t) => t.stop());
  qrStream = null;
  const box = document.getElementById('qr-scanner-box');
  if (box) box.style.display = 'none';
}

function historyHtml(records) {
  if (!records.length) return '<div class="state-box">Chưa có lịch sử điểm danh nào.</div>';
  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Buổi học</th><th>Thời gian</th><th>GPS</th><th>Trạng thái</th></tr></thead>
        <tbody>
          ${records.map((r) => `
            <tr>
              <td><strong>${escapeHtml(r.session)}</strong></td>
              <td class="font-mono" style="font-size:0.8rem;">${escapeHtml(r.time)}</td>
              <td class="font-mono" style="font-size:0.8rem;">${r.gps ? Number(r.gps.distanceMeters) + 'm' : '—'}</td>
              <td><span class="badge ${r.status === 'present' ? 'badge-success' : (r.status === 'absent' ? 'badge-danger' : 'badge-warning')}">${r.status === 'present' ? 'Có mặt' : (r.status === 'absent' ? 'Vắng' : 'Chờ duyệt')}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderAttendance(root, { user, db }) {
  const remote = isRemote();
  let sending = false;
  const freshDB = getDBSync() || db;
  const activeSess = freshDB.activeAttendanceSession;
  const myRecords = (freshDB.attendanceRecords || []).filter(
    (r) => r.studentId === user.id || r.studentCode === user.code
  );

  root.innerHTML = `
    <div class="grid grid-2 mb-4">
      <div class="card">
        <h2 class="card-title mb-2">Điểm danh bằng Mã hoặc Quét QR</h2>
        <p class="card-subtitle mb-3">Nhập mã giảng viên đưa hoặc quét mã QR trên màn hình lớp. Nếu bạn không cấp quyền vị trí, hệ thống dùng tọa độ mô phỏng và ghi rõ điều đó trong bản ghi.</p>

        ${activeSess ? `
          <div class="notebook-callout success mb-3" style="font-size:0.86rem;">
            <strong>Phiên đang mở:</strong> ${escapeHtml(activeSess.sessionName)} (${escapeHtml(activeSess.className)})<br/>
            Mã phiên hiện tại: <code class="font-mono" style="font-weight:700;">${escapeHtml(activeSess.code)}</code> • Bán kính GPS: ${Number(activeSess.radius)}m
          </div>
        ` : `
          <div class="notebook-callout warning mb-3" style="font-size:0.85rem;">
            Chưa có phiên điểm danh đang mở. Ở bản demo, bạn có thể nhập mã bất kỳ để thử, hoặc đăng nhập vai trò Giảng viên để mở phiên có mã QR.
          </div>
        `}

        <form id="sv-att-form">
          <div class="form-group">
            <label class="form-label" for="sv-att-code">Mã điểm danh (6 ký tự)</label>
            <input id="sv-att-code" class="form-control font-mono" style="text-transform:uppercase;letter-spacing:0.12em;" maxlength="8" placeholder="VD: ${activeSess ? escapeHtml(activeSess.code) : 'STAT09'}" required />
          </div>
          <div class="flex wrap gap-2">
            <button type="submit" class="btn btn-primary">Xác nhận điểm danh</button>
            <button type="button" id="btn-scan-qr" class="btn btn-soft">Quét mã QR</button>
            ${activeSess ? `<button type="button" id="btn-quick-qr" class="btn btn-secondary btn-sm">Quét nhanh QR phiên GV (Demo)</button>` : ''}
          </div>
        </form>

        <div id="qr-scanner-box" style="display:none;margin-top:1rem;padding:0.75rem;border:1px solid var(--border);border-radius:10px;background:var(--surface-subtle);">
          <div class="flex justify-between items-center mb-2">
            <strong style="font-size:0.85rem;">Camera quét QR Code</strong>
            <button type="button" id="btn-stop-qr" class="btn btn-secondary btn-sm">Đóng camera</button>
          </div>
          <video id="qr-video" autoplay playsinline style="width:100%;max-height:220px;border-radius:8px;background:#000;"></video>
          <div id="qr-status" style="font-size:0.8rem;color:var(--muted);margin-top:0.35rem;"></div>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title mb-2">Lịch sử điểm danh của bạn${remote ? ' (MockAPI, dữ liệu thử)' : ''}</h2>
        <div id="sv-att-history">${remote ? '<div class="state-box is-loading" role="status">Đang tải...</div>' : historyHtml(myRecords)}</div>
      </div>
    </div>
  `;

  if (remote) {
    const history = document.getElementById('sv-att-history');
    listRecords('attendanceRecords', freshDB).then(
      (rows) => { history.innerHTML = historyHtml(rows.filter((r) => r.studentId === user.id)); },
      (err) => { history.innerHTML = `<div class="state-box is-error" role="alert">${escapeHtml(describeError(err))}</div>`; }
    );
  }

  function submitCheckIn(codeInput, methodLabel) {
    const code = codeInput.trim().toUpperCase();
    if (!code) return showToast('Vui lòng nhập mã điểm danh.', 'danger');
    if (activeSess && code !== activeSess.code) {
      return showToast(`Mã "${code}" không khớp với phiên đang mở (${activeSess.code}).`, 'danger');
    }
    if (remote && !isSampleStudent(user.id)) return showToast('Chế độ MockAPI chỉ nhận tài khoản sinh viên mẫu.', 'danger');
    if (sending) return;
    sending = true;

    const markChecked = () => {
      const prog = getStudentProgress(user.id);
      prog.attendanceCheckedToday = true;
      prog.attendanceCheckedOn = localDate();
      saveStudentProgress(user.id, prog);
    };

    /* Không gửi IP/GPS: chỉ gửi kết luận trong phạm vi hay không. Chỉ báo thành công sau khi máy chủ nhận. */
    const sendRemote = async (outOfRange, isSimulatedGps) => {
      const form = document.getElementById('sv-att-form');
      try {
        const { duplicate } = await checkIn({
          studentId: user.id,
          className: user.className,
          session: activeSess ? activeSess.sessionName : `Buổi học (Mã ${code})`,
          day: localDate(),
          time: new Date().toLocaleString('vi-VN'),
          status: outOfRange ? 'late' : 'present',
          signal: outOfRange ? 'review_gps_out_of_range' : 'normal',
          reviewNote: `${methodLabel}${isSimulatedGps ? ' • GPS mô phỏng' : ''}`
        });
        markChecked();
        showToast(duplicate ? 'Buổi này bạn đã điểm danh rồi.' : 'Điểm danh đã được lưu trên MockAPI.', duplicate ? 'info' : 'success');
        if (form?.isConnected) renderAttendance(root, { user, db });
      } catch (err) {
        sending = false;
        showToast(`${describeError(err)} Chưa lưu, hãy thử lại.`, 'danger');
      }
    };

    const finishWithCoords = (lat, lng, isSimulatedGps) => {
      const roomLat = activeSess?.roomLat ?? 10.7721;
      const roomLng = activeSess?.roomLng ?? 106.6983;
      const radius = activeSess?.radius ?? 100;
      const dist = haversineMeters(roomLat, roomLng, lat, lng);
      const outOfRange = dist > radius;

      if (remote) return void sendRemote(outOfRange, isSimulatedGps);
      markChecked();

      freshDB.attendanceRecords = freshDB.attendanceRecords || [];
      freshDB.attendanceRecords.unshift({
        id: 'att-' + Date.now(),
        studentId: user.id,
        studentName: user.name,
        studentCode: user.code || 'SV',
        className: user.className || '23CT1',
        session: activeSess ? activeSess.sessionName : `Buổi học (Mã ${code})`,
        time: new Date().toLocaleString('vi-VN'),
        ip: '113.161.72.14',
        gps: { lat, lng, distanceMeters: dist },
        status: outOfRange ? 'late' : 'present',
        signal: outOfRange ? 'review_gps_out_of_range' : 'normal',
        reviewNote: `${methodLabel} • IP mô phỏng${isSimulatedGps ? ' • GPS mô phỏng' : ''}`
      });
      saveDBSync(freshDB);
      Object.assign(db, freshDB);
      addAuditLog(`${user.code || user.name}`, `Điểm danh (${methodLabel}, mã ${code}, cách phòng ${dist}m)`);
      showToast(
        outOfRange
          ? `Đã ghi nhận điểm danh (${dist}m > ${radius}m) — gửi Giảng viên xem xét.`
          : `Điểm danh thành công (${methodLabel}, ${isSimulatedGps ? 'vị trí mô phỏng' : `cách phòng ${dist}m`}).`,
        outOfRange ? 'warning' : 'success'
      );
      renderAttendance(root, { user, db });
    };

    if (navigator.geolocation) {
      showToast('Đang lấy tọa độ GPS...', 'info');
      navigator.geolocation.getCurrentPosition(
        (pos) => finishWithCoords(pos.coords.latitude, pos.coords.longitude, false),
        () => finishWithCoords(10.7722, 106.6984, true),
        { timeout: 3500 }
      );
    } else {
      finishWithCoords(10.7722, 106.6984, true);
    }
  }

  document.getElementById('sv-att-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitCheckIn(document.getElementById('sv-att-code').value, 'Nhập mã');
  });

  document.getElementById('btn-quick-qr')?.addEventListener('click', () => {
    if (activeSess) {
      document.getElementById('sv-att-code').value = activeSess.code;
      submitCheckIn(activeSess.code, 'Quét QR (Demo)');
    }
  });

  document.getElementById('btn-stop-qr')?.addEventListener('click', stopCamera);

  document.getElementById('btn-scan-qr')?.addEventListener('click', async () => {
    const box = document.getElementById('qr-scanner-box');
    const video = document.getElementById('qr-video');
    const status = document.getElementById('qr-status');
    box.style.display = 'block';
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent = 'Trình duyệt không hỗ trợ camera. Hãy nhập mã 6 ký tự hoặc dùng nút Quét nhanh QR.';
      return;
    }
    try {
      qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = qrStream;
      if ('BarcodeDetector' in window) {
        status.textContent = 'Đưa mã QR vào khung hình...';
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const scanLoop = async () => {
          if (!qrStream) return;
          try {
            const codes = await detector.detect(video);
            if (codes.length > 0) {
              const raw = codes[0].rawValue;
              stopCamera();
              let parsedCode = raw;
              try { parsedCode = JSON.parse(raw).code || raw; } catch {}
              document.getElementById('sv-att-code').value = parsedCode;
              submitCheckIn(parsedCode, 'Quét QR Camera');
              return;
            }
          } catch {}
          requestAnimationFrame(scanLoop);
        };
        requestAnimationFrame(scanLoop);
      } else {
        status.textContent = 'Camera đã bật nhưng trình duyệt chưa hỗ trợ BarcodeDetector tự động. Vui lòng nhập mã 6 ký tự bên trên.';
      }
    } catch (err) {
      status.textContent = `Không mở được camera (${err.message}). Hãy nhập mã 6 ký tự hoặc dùng nút Quét nhanh QR.`;
    }
  });
}
