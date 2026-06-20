const http = require('http');
const data = JSON.stringify({
  title: 'Test Completed',
  description: 'This is a comprehensive test task description exceeding the required length.',
  status: 'Completed',
  priority: 'Medium',
  progress: 100,
  due_date: '2025-12-31'
});
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/tasks',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};
const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', body);
  });
});
req.on('error', (e) => { console.error('Error:', e); });
req.write(data);
req.end();
