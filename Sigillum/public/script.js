// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Activate button
    event.target.classList.add('active');
}

// Issue Certificate Form
document.getElementById('certificate-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const student = document.getElementById('student').value;
    const course = document.getElementById('course').value;
    const certNo = document.getElementById('certNo').value;
    
    const resultArea = document.getElementById('result-area');
    const successMessage = document.getElementById('success-message');
    const qrImage = document.getElementById('qr-image');
    
    try {
        const response = await fetch('/api/add-certificate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ student, course, certNo })
        });
        
        const data = await response.json();
        
        if (data.success) {
            successMessage.textContent = `✅ ${data.message}`;
            successMessage.className = 'message success';
            qrImage.src = data.qrCode;
            resultArea.style.display = 'block';
            
            // Scroll to result
            resultArea.scrollIntoView({ behavior: 'smooth' });
            
            // Reset form
            document.getElementById('certificate-form').reset();
        } else {
            successMessage.textContent = `❌ Error: ${data.error}`;
            successMessage.className = 'message error';
            resultArea.style.display = 'block';
        }
    } catch (error) {
        successMessage.textContent = `❌ Error: ${error.message}`;
        successMessage.className = 'message error';
        resultArea.style.display = 'block';
    }
});

// Mine Block Button
document.getElementById('mine-button').addEventListener('click', async () => {
    const mineStatus = document.getElementById('mine-status');
    mineStatus.textContent = '⛏️ Mining a new block... this may take a moment.';
    mineStatus.className = 'message info';
    mineStatus.style.display = 'block';

    try {
        const response = await fetch('/api/mine-block', { method: 'POST' });
        const data = await response.json();

        if (data.success) {
            mineStatus.textContent = `✅ ${data.message}`;
            mineStatus.className = 'message success';
        } else {
            mineStatus.textContent = `❌ Error: ${data.error}`;
            mineStatus.className = 'message error';
        }
    } catch (error) {
        mineStatus.textContent = `❌ Error: ${error.message}`;
        mineStatus.className = 'message error';
    }
});

// Manual Verify Form
document.getElementById('manual-verify-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const student = document.getElementById('v-student').value;
    const course = document.getElementById('v-course').value;
    const certNo = document.getElementById('v-certNo').value;
    
    // Send as manual entry (not qrData)
    await verifyCertificateManual(student, course, certNo);
});

// Handle image paste (Ctrl+V)
document.addEventListener('paste', function(e) {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            const url = URL.createObjectURL(blob);
            displayQRImage(url);
            decodeQRFromImage(blob);
            e.preventDefault();
            return;
        }
    }
});

// Handle QR image upload
function handleQRImageUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        displayQRImage(url);
        decodeQRFromImage(file);
    }
}

// Display QR image
function displayQRImage(imageUrl) {
    const preview = document.getElementById('qr-image-preview');
    const placeholder = document.getElementById('qr-placeholder');
    const img = document.getElementById('qr-pasted-image');
    
    img.src = imageUrl;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
    document.getElementById('qr-decode-status').textContent = 'Decoding QR code...';
}

// Decode QR code from image
function decodeQRFromImage(imageBlob) {
    const img = new Image();
    img.onload = function() {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        if (code) {
            document.getElementById('qr-decode-status').textContent = '✅ QR Code decoded successfully!';
            document.getElementById('qr-decode-status').style.color = '#4CAF50';
            
            // Store the raw QR data in textarea
            document.getElementById('qr-paste').value = code.data;
            
            try {
                // Try to parse as JSON
                const qrData = JSON.parse(code.data);
                // Verify with the parsed object
                verifyCertificate(qrData);
            } catch (error) {
                // Not JSON, just show the data and let user verify manually
                document.getElementById('qr-decode-status').textContent = '✅ QR Code decoded. Data is not JSON format. Please verify manually.';
                document.getElementById('qr-decode-status').style.color = '#ff9800';
            }
        } else {
            document.getElementById('qr-decode-status').textContent = '❌ Could not decode QR code. Please try a clearer image.';
            document.getElementById('qr-decode-status').style.color = '#f44336';
        }
    };
    
    img.src = URL.createObjectURL(imageBlob);
}

// Verify from QR code paste (text/JSON)
async function verifyFromQR() {
    const qrText = document.getElementById('qr-paste').value.trim();
    if (!qrText) {
        alert('Please paste QR code data or image');
        return;
    }
    
    try {
        // Try to parse as JSON
        const qrData = JSON.parse(qrText);
        await verifyCertificate(qrData);
    } catch (error) {
        alert('Invalid QR code format. Please paste valid JSON data or a QR code image.');
        console.error('QR parse error:', error);
    }
}

// Verify certificate from QR code
async function verifyCertificate(certData) {
    try {
        // Ensure certData is an object, not a string
        let dataToSend = certData;
        
        // If it's already an object, send it as-is wrapped in qrData
        // If it's a string, parse it first
        if (typeof certData === 'string') {
            try {
                dataToSend = JSON.parse(certData);
            } catch (e) {
                console.error('Failed to parse certData string:', e);
                displayVerifyResult(false, 'Invalid certificate data format', null);
                return;
            }
        }
        
        console.log('Sending certificate data:', dataToSend);
        
        const response = await fetch('/api/verify-certificate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ qrData: dataToSend })
        });
        
        const data = await response.json();
        if (!data.success) {
            displayVerifyResult(false, data.error || 'Verification failed', null);
        } else {
            displayVerifyResult(data.valid, data.message, data.certificate);
        }
    } catch (error) {
        console.error('Verification error:', error);
        displayVerifyResult(false, `Error: ${error.message || 'Unknown error'}`, null);
    }
}

// Verify certificate from manual entry
async function verifyCertificateManual(student, course, certNo) {
    try {
        const response = await fetch('/api/verify-certificate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ student, course, certNo })
        });
        
        const data = await response.json();
        if (!data.success) {
            displayVerifyResult(false, data.error || 'Verification failed', null);
        } else {
            displayVerifyResult(data.valid, data.message, data.certificate);
        }
    } catch (error) {
        console.error('Verification error:', error);
        displayVerifyResult(false, `Error: ${error.message || 'Unknown error'}`, null);
    }
}

// Display verification result
function displayVerifyResult(valid, message, certificate) {
    const verifyResult = document.getElementById('verify-result');
    const verifyMessage = document.getElementById('verify-message');
    const certDetails = document.getElementById('certificate-details');
    
    if (valid) {
        verifyMessage.textContent = `✅ ${message || 'Certificate is valid'}`;
        verifyMessage.className = 'message success';
        
        // Show certificate details if valid
        if (certificate) {
            document.getElementById('detail-student').textContent = certificate.student || 'N/A';
            document.getElementById('detail-course').textContent = certificate.course || 'N/A';
            document.getElementById('detail-certno').textContent = certificate.certNo || 'N/A';
            certDetails.style.display = 'block';
        }
    } else {
        verifyMessage.textContent = `❌ ${message || 'Certificate verification failed'}`;
        verifyMessage.className = 'message error';
        certDetails.style.display = 'none';
    }
    
    verifyResult.style.display = 'block';
    verifyResult.scrollIntoView({ behavior: 'smooth' });
}

// Load blockchain status
async function loadStatus() {
    const statusDisplay = document.getElementById('status-display');
    statusDisplay.innerHTML = '<p>Loading blockchain status...</p>';
    
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        
        if (data.success) {
            // Format the status output nicely
            const statusText = data.status || 'Blockchain is running';
            const formatted = formatStatus(statusText);
            statusDisplay.innerHTML = formatted;
        } else {
            statusDisplay.innerHTML = `<p class="error">Error: ${data.error}</p>`;
        }
    } catch (error) {
        statusDisplay.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
}

// Format status output with better styling
function formatStatus(statusText) {
    let html = '<div style="font-family: monospace; line-height: 1.6;">';
    
    // Split by lines and format
    const lines = statusText.split('\n');
    let inBlock = false;
    let blockCount = 0;
    let certCount = 0;
    
    lines.forEach(line => {
        line = line.trim();
        if (!line) return;
        
        // Detect blocks
        if (line.includes('Index:')) {
            blockCount++;
            inBlock = true;
            html += '<div style="background: #f0f0f0; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #667eea;">';
        }
        
        // Count certificates
        if (line.includes('Data:') && line.includes('Student:')) {
            certCount++;
        }
        
        // Format different types of lines
        if (line.includes('Blockchain Status:')) {
            html += `<h3 style="color: #667eea; margin-top: 0;">${line}</h3>`;
        } else if (line.includes('Difficulty:')) {
            html += `<p><strong style="color: #333;">${line}</strong></p>`;
        } else if (line.includes('Chain Valid:')) {
            const isValid = line.includes('Yes');
            html += `<p><strong style="color: ${isValid ? '#4CAF50' : '#f44336'};">${line}</strong></p>`;
        } else if (line.includes('========================================')) {
            html += '<hr style="border: 1px solid #ddd; margin: 15px 0;">';
        } else if (line.includes('Index:')) {
            html += `<p style="font-weight: bold; color: #667eea;">${line}</p>`;
        } else if (line.includes('Data:')) {
            html += `<p><strong>${line}</strong></p>`;
        } else if (line.includes('Hash:')) {
            html += `<p style="font-family: monospace; font-size: 0.9em; color: #666;">${line}</p>`;
        } else if (line.includes('----------------------------------------')) {
            html += '</div>';
            inBlock = false;
        } else {
            html += `<p>${line}</p>`;
        }
    });
    
    // Add summary at top
    html = `<div style="background: #e8f4f8; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #667eea;">📊 Blockchain Summary</h3>
        <p><strong>Total Blocks:</strong> ${blockCount}</p>
        <p><strong>Certificates Recorded:</strong> ${certCount}</p>
    </div>` + html;
    
    html += '</div>';
    return html;
}

