fuser -k 3000/tcp 5173/tcp >/dev/null 2>&1; pkill -f concurrently; pkill -f tsx; pkill -f vite; sleep 2
cd /home/claude/chat-mvp-nhom-1 && rm -rf data && (nohup npm run dev > /tmp/dev.log 2>&1 &)
for i in $(seq 1 30); do curl -s localhost:5173/api/health >/dev/null 2>&1 && break; sleep 1; done
cd /home/claude/e2e && node seed.mjs >/dev/null && echo reset-ok
