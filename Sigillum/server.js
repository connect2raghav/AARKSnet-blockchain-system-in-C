const express = require('express');
const bodyParser = require('body-parser');
const multer = require('multer');
const QRCode = require('qrcode');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;
const upload = multer({ dest: 'uploads/' });




// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Blockchain bridge executable path
const BRIDGE_PATH = path.join(__dirname, 'bridge', 
  process.platform === 'win32' ? 'blockchain_bridge.exe' : 'blockchain_bridge');

// Helper: Execute blockchain bridge command
function execBridge(command, args = [], input = null) {
  return new Promise((resolve, reject) => {
    // Check if bridge exists
    if (!fs.existsSync(BRIDGE_PATH)) {
      reject(new Error(`Blockchain bridge not found at ${BRIDGE_PATH}. Please build it first using: cd bridge && .\\build.bat`));
      return;
    }
    
    // Build command with proper quoting for paths with spaces
    const quotedPath = `"${BRIDGE_PATH}"`;
    let allArgs = [command];
    
    // If input provided, add it as argument (bridge accepts it as argv[2])
    if (input) {
      allArgs.push(input);
    }
    
    // Add additional arguments
    allArgs = allArgs.concat(args);
    
    // Quote all arguments to handle spaces and special characters
    const quotedArgs = allArgs.map(arg => {
      // Escape quotes and wrap in quotes
      const escaped = arg.replace(/"/g, '\\"');
      return `"${escaped}"`;
    }).join(' ');
    
    const commandStr = `${quotedPath} ${quotedArgs}`;
    
    exec(commandStr, {
      cwd: path.join(__dirname, 'bridge'),
      shell: true,
      maxBuffer: 1024 * 1024 * 10 // 10MB buffer
    }, (error, stdout, stderr) => {
      if (error) {
        // Check if it's actually an error or just non-zero exit
        const output = stderr || stdout || '';
        if (output.includes('ERROR:')) {
          reject(new Error(`Bridge error: ${output}`));
        } else if (error.code) {
          reject(new Error(`Bridge exited with code ${error.code}: ${output || error.message}`));
        } else {
          reject(new Error(`Bridge error: ${output || error.message}`));
        }
      } else {
        resolve(stdout.trim());
      }
    });
  });
}

// Route: Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API: Add certificate to blockchain
app.post('/api/add-certificate', async (req, res) => {
  try {
    const { student, course, certNo } = req.body;

    if (!student || !course || !certNo) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Format: "Student: <name>; Course: <course>; Cert: <certno>"
    const certData = `Student: ${student}; Course: ${course}; Cert: ${certNo}`;

    // Add to blockchain via bridge
    await execBridge('add', [], certData);
    
    // Immediately mine the block so certificate is on the chain
    await execBridge('mine');

    // Generate QR code with certificate data
    const qrData = JSON.stringify({ student, course, certNo });
    const qrCode = await QRCode.toDataURL(qrData);

    res.json({
      success: true,
      message: 'Certificate added and recorded on blockchain',
      qrCode: qrCode,
      certificate: { student, course, certNo }
    });
  } catch (error) {
    console.error('Error adding certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Mine a new block
app.post('/api/mine-block', async (req, res) => {
  try {
    // Mine a new block via bridge
    const result = await execBridge('mine');
    
    res.json({
      success: true,
      message: 'New block mined successfully! Certificates are now on the blockchain.',
      result: result
    });
  } catch (error) {
    console.error('Error mining block:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Verify certificate from QR code or manual entry
app.post('/api/verify-certificate', upload.single('qrfile'), async (req, res) => {
  try {
    let student = null;
    let course = null;
    let certNo = null;

    // Handle QR code data (can be string or already parsed object)
    if (req.body.qrData) {
      let qrData = req.body.qrData;
      
      // Debug: log what we received
      console.log('Received qrData type:', typeof qrData, 'Value:', qrData);
      
      // If it's a string, try to parse it
      if (typeof qrData === 'string') {
        try {
          qrData = JSON.parse(qrData);
        } catch (parseError) {
          console.error('JSON parse error:', parseError);
          return res.status(400).json({ error: 'Invalid QR code JSON format: ' + parseError.message });
        }
      }
      
      // Now qrData should be an object, extract fields
      // NEVER try to parse an object - it's already parsed!
      if (typeof qrData === 'object' && qrData !== null && !Array.isArray(qrData)) {
        student = qrData.student || qrData.Student || null;
        course = qrData.course || qrData.Course || null;
        certNo = qrData.certNo || qrData.cert_no || qrData.Cert || null;
      } else {
        console.error('qrData is not a valid object:', qrData);
        return res.status(400).json({ error: 'QR code data must be a JSON object with student, course, and certNo fields' });
      }
    }
    // Handle manual entry (direct fields)
    else if (req.body.student && req.body.course && req.body.certNo) {
      student = req.body.student;
      course = req.body.course;
      certNo = req.body.certNo;
    }
    // Handle file upload (not supported)
    else if (req.file) {
      fs.unlinkSync(req.file.path); // Clean up
      return res.status(400).json({ 
        error: 'QR code image upload not supported. Please paste QR code text or enter details manually.' 
      });
    }
    else {
      return res.status(400).json({ error: 'QR data or certificate details (student, course, certNo) required' });
    }

    // Validate all fields are present
    if (!student || !course || !certNo) {
      return res.status(400).json({ 
        error: 'Missing required fields: student, course, and certNo are all required' 
      });
    }

    // Verify via blockchain bridge
    const result = await execBridge('verify', [student, course, certNo]);
    const isValid = result.includes('VALID');

    res.json({
      success: true,
      valid: isValid,
      message: isValid 
        ? 'Certificate is VALID and recorded on blockchain' 
        : 'Certificate NOT FOUND or is INVALID',
      certificate: { student, course, certNo }
    });
  } catch (error) {
    console.error('Error verifying certificate:', error);
    res.status(500).json({ success: false, error: error.message || 'Unknown error occurred' });
  }
});

// API: Get blockchain status
app.get('/api/status', async (req, res) => {
  try {
    const result = await execBridge('status');
    res.json({ success: true, status: result });
  } catch (error) {
    console.error('Error getting status:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Mine block (separate endpoint, can be called from status page if needed)
app.post('/api/mine-block', async (req, res) => {
  try {
    await execBridge('mine');
    res.json({ success: true, message: 'Block mined successfully' });
  } catch (error) {
    console.error('Error mining block:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server with error handling for port conflicts
const server = app.listen(PORT, () => {
  console.log(`Sigillum server running on http://localhost:${PORT}`);
  console.log(`Ready to accept connections. Use port forwarding to share with others.`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use!`);
    console.error(`   Please close the application using port ${PORT} or change the PORT in server.js\n`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
    process.exit(1);
  }
});

