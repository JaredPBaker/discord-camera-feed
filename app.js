const messagesEl = document.getElementById('messages');
const statusEl = document.getElementById('cam-status');
const recordBtn = document.getElementById('record-btn');

const users = [
  { name: 'Arlon Gemini', color: '#5865F2' },
  { name: 'Charpasm Chim', color: '#EB459E' },
  { name: 'Keith Bourignon', color: '#57F287' },
  { name: 'Alex', color: '#FEE75C' },
  { name: 'Blair', color: '#ED4245' },
  { name: 'Casey', color: '#F47B67' }
];

const fakeMessages = [
  "So many Ichiro cards!",
  "This pull is crazy",
  "Anyone else collecting Mariners?",
  "Just got a new auto in the mail",
  "The market is wild right now",
  "Looking for a clean 90s insert",
  "Who has the best recent pull?",
  "Sending offers on a few cards",
  "Love the color matching on that one",
  "Just finished a trade",
  "New set drops tomorrow",
  "That refractor looks clean",
  "Anyone going to the card show?",
  "Prices are all over the place",
  "Just added to the PC"
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addMessage() {
  const user = randomItem(users);
  const text = randomItem(fakeMessages);
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const msg = document.createElement('div');
  msg.className = 'message';
  msg.innerHTML = `
    <div class="avatar" style="background:${user.color}">${user.name[0]}</div>
    <div class="message-content">
      <div class="header">
        <span class="username">${user.name}</span>
        <span class="timestamp">${time}</span>
      </div>
      <div class="text">${text}</div>
    </div>
  `;
  messagesEl.appendChild(msg);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

for (let i = 0; i < 6; i++) setTimeout(addMessage, i * 150);
setInterval(addMessage, 4000);

// Camera recording
let facingMode = 'user';
let currentStream = null;
let mediaRecorder = null;
let chunks = [];
let isRecording = false;

function updateStatus() {
  const cam = facingMode === 'user' ? 'Front' : 'Rear';
  statusEl.textContent = isRecording ? `Recording · ${cam}` : `Ready · ${cam}`;
}

document.getElementById('front-btn').addEventListener('click', () => {
  if (isRecording) return;
  facingMode = 'user';
  updateStatus();
});

document.getElementById('rear-btn').addEventListener('click', () => {
  if (isRecording) return;
  facingMode = 'environment';
  updateStatus();
});

async function startRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode } },
      audio: true
    });
    currentStream = stream;
    chunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    mediaRecorder.onstop = async () => {
      const mime = mediaRecorder.mimeType || 'video/webm';
      const blob = new Blob(chunks, { type: mime });
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const filename = `recording-${Date.now()}.${ext}`;
      const file = new File([blob], filename, { type: mime });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Camera recording' });
          statusEl.textContent = 'Shared — Save to Photos if available';
          return;
        } catch (err) {
          if (err.name !== 'AbortError') console.error(err);
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      statusEl.textContent = 'Downloaded';
      chunks = [];
    };
    mediaRecorder.start();
    isRecording = true;
    recordBtn.classList.add('recording');
    updateStatus();
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Camera access denied';
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
  if (currentStream) {
    currentStream.getTracks().forEach(t => t.stop());
    currentStream = null;
  }
  isRecording = false;
  recordBtn.classList.remove('recording');
  updateStatus();
}

recordBtn.addEventListener('click', () => {
  if (isRecording) stopRecording();
  else startRecording();
});

updateStatus();
