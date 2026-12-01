const messagesEl = document.getElementById('messages');
const currentChannelEl = document.getElementById('current-channel');
const chatView = document.getElementById('chat-view');
const cameraView = document.getElementById('camera-view');
const channels = document.querySelectorAll('.channel');
const mobileChannels = document.querySelectorAll('.mobile-ch');

const users = [
  { name: 'Alex', color: '#5865F2' },
  { name: 'Blair', color: '#57F287' },
  { name: 'Casey', color: '#FEE75C' },
  { name: 'Drew', color: '#EB459E' },
  { name: 'Eden', color: '#ED4245' },
  { name: 'Frankie', color: '#F47B67' }
];

const fakeMessages = [
  "Anyone else seeing the new update?",
  "This camera feature is wild",
  "Rear camera works better outside",
  "Just testing the front facing one",
  "Messages keep coming in",
  "Looks pretty close to Discord",
  "Can you switch cameras smoothly?",
  "Night mode would be cool",
  "Who's online right now?",
  "The feed is actually live",
  "Try the rear button",
  "Front camera is good for selfies",
  "Permissions needed for camera",
  "On mobile this should work great",
  "Desktop might only have one camera",
  "Scrolling should feel natural",
  "Fake users but real vibes",
  "Channel switching works",
  "Video preview in the camera tab",
  "Stop button kills the stream"
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addMessage() {
  const user = randomItem(users);
  const text = randomItem(fakeMessages);
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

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

// Seed some messages
for (let i = 0; i < 8; i++) {
  setTimeout(addMessage, i * 200);
}

// Live feed
setInterval(addMessage, 3500);

function showChannel(name) {
  currentChannelEl.textContent = name;
  if (name === 'camera') {
    chatView.classList.add('hidden');
    cameraView.classList.remove('hidden');
  } else {
    chatView.classList.remove('hidden');
    cameraView.classList.add('hidden');
    if (isRecording) stopRecording();
  }
}

function setActiveChannel(name) {
  channels.forEach(c => c.classList.toggle('active', c.dataset.channel === name));
  mobileChannels.forEach(c => c.classList.toggle('active', c.dataset.channel === name));
  showChannel(name);
}

// Channel switching
channels.forEach(ch => {
  ch.addEventListener('click', () => {
    setActiveChannel(ch.dataset.channel);
  });
});

mobileChannels.forEach(ch => {
  ch.addEventListener('click', () => {
    setActiveChannel(ch.dataset.channel);
  });
});

// Camera recording (no preview)
const statusEl = document.getElementById('cam-status');
const recordBtn = document.getElementById('record-btn');
let facingMode = 'user';
let currentStream = null;
let mediaRecorder = null;
let chunks = [];
let isRecording = false;

function updateStatus() {
  const cam = facingMode === 'user' ? 'Front' : 'Rear';
  statusEl.textContent = isRecording
    ? `Recording · ${cam} camera`
    : `Ready · ${cam} camera`;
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
          await navigator.share({
            files: [file],
            title: 'Camera recording'
          });
          statusEl.textContent = 'Shared — use Save Video / Photos if available';
          return;
        } catch (err) {
          if (err.name !== 'AbortError') console.error(err);
        }
      }

      // Fallback download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      statusEl.textContent = 'Downloaded — open the file to save to Photos';
      chunks = [];
    };
    mediaRecorder.start();
    isRecording = true;
    recordBtn.textContent = 'Stop';
    recordBtn.classList.add('recording');
    updateStatus();
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Camera access denied or unavailable';
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  if (currentStream) {
    currentStream.getTracks().forEach(t => t.stop());
    currentStream = null;
  }
  isRecording = false;
  recordBtn.textContent = 'Record';
  recordBtn.classList.remove('recording');
  updateStatus();
}

recordBtn.addEventListener('click', () => {
  if (isRecording) {
    stopRecording();
  } else {
    startRecording();
  }
});

updateStatus();
