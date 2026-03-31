const http = require('http');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const myPhoneNumber = "15551234567"; // Simulated phone number

console.log('📱 WhatsApp Restaurant Bot - Local Simulator');
console.log('Type your message below and press Enter (Type "exit" to quit)');
console.log('NOTE: Look at your BACKEND terminal window to see the Bot\'s exact replies!\n');

function chat() {
  rl.question('You: ', (text) => {
    if (text.toLowerCase() === 'exit') {
      rl.close();
      return;
    }

    // This is the identical payload format sent by Meta WhatsApp API
    const payload = JSON.stringify({
      object: "whatsapp_business_account",
      entry: [{
        changes: [{
          value: {
            metadata: { phone_number_id: "demo_bot_id" },
            messages: [{
              from: myPhoneNumber,
              type: "text",
              text: { body: text }
            }]
          }
        }]
      }]
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/webhook',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = http.request(options, (res) => {
      // We don't print the HTTP response, we just wait for the next input
      // because the Chatbot replies directly in the Backend terminal logs.
      chat();
    });

    req.on('error', (e) => {
      console.error(`\nError connecting to your backend over port 5000: ${e.message}`);
      rl.close();
    });

    req.write(payload);
    req.end();
  });
}

chat();
