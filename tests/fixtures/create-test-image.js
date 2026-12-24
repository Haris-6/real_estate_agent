const fs = require('fs');
const path = require('path');

// Since we can't use Puppeteer easily, let's create a simple PNG using canvas
// For now, let's create a data URL and save it as an image file

// Read the HTML file
const htmlContent = fs.readFileSync(path.join(__dirname, 'generate-test-image.html'), 'utf8');

// Create a simple canvas-based image using a different approach
// Let's use a screenshot service or create an SVG that can be converted

// For testing purposes, create a simple text-based image
const { createCanvas } = require('canvas');

try {
  const canvas = createCanvas(900, 1200);
  const ctx = canvas.getContext('2d');

  // White background
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 900, 1200);

  // Border
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, 820, 1120);

  // Title
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 32px Arial';
  ctx.fillText('🏢 Property Inquiry Record', 60, 100);

  // Badges
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(60, 120, 100, 35);
  ctx.fillStyle = '#1e40af';
  ctx.font = 'bold 14px Arial';
  ctx.fillText('SALES', 75, 145);

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(170, 120, 100, 35);
  ctx.fillStyle = '#92400e';
  ctx.fillText('PENDING', 180, 145);

  // Section 1: Customer Information
  let yPos = 200;
  ctx.fillStyle = '#3b82f6';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('📋 CUSTOMER INFORMATION', 60, yPos);
  yPos += 40;

  // Name field
  ctx.fillStyle = '#f9fafb';
  ctx.fillRect(60, yPos, 380, 60);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Full Name', 75, yPos + 20);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('Ahmed Hassan', 75, yPos + 50);

  // Phone field
  ctx.fillStyle = '#f9fafb';
  ctx.fillRect(460, yPos, 360, 60);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Phone Number', 475, yPos + 20);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('0321-1111111', 475, yPos + 50);

  yPos += 90;

  // Section 2: Property Details
  ctx.fillStyle = '#3b82f6';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('🏠 PROPERTY DETAILS', 60, yPos);
  yPos += 40;

  // Plot field
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(60, yPos, 380, 60);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Plot Number', 75, yPos + 20);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('A-118', 75, yPos + 50);

  // Action field
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(460, yPos, 360, 60);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Action Type', 475, yPos + 20);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('PLOT_BOOKING', 475, yPos + 50);

  yPos += 90;

  // Amount field
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(60, yPos, 380, 60);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Amount', 75, yPos + 20);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('PKR 500,000', 75, yPos + 50);

  // Confidence field
  ctx.fillStyle = '#f0fdf4';
  ctx.fillRect(460, yPos, 360, 60);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Confidence Score', 475, yPos + 20);
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 20px Arial';
  ctx.fillText('95%', 475, yPos + 50);

  yPos += 90;

  // Section 3: Message Content
  ctx.fillStyle = '#3b82f6';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('📝 MESSAGE CONTENT', 60, yPos);
  yPos += 40;

  ctx.fillStyle = '#f9fafb';
  ctx.fillRect(60, yPos, 760, 100);
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Original Message', 75, yPos + 20);

  ctx.fillStyle = '#1f2937';
  ctx.font = '16px Arial';
  const message = 'I want to book plot A-118 for PKR 500,000.';
  const message2 = 'My name is Ahmed Hassan and my phone is 0321-1111111';
  ctx.fillText(message, 75, yPos + 50);
  ctx.fillText(message2, 75, yPos + 75);

  yPos += 130;

  // Footer
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px Arial';
  ctx.fillText('✅ Record ID: REC-2026-12-24-001', 60, yPos);
  ctx.fillText('📅 Received: Dec 24, 2026, 03:24 AM', 60, yPos + 25);
  ctx.fillText('🔄 Status: PENDING APPROVAL', 60, yPos + 50);

  // Save to file
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(__dirname, 'test-record.png'), buffer);

  console.log('✅ PNG image created successfully: test-record.png');
  process.exit(0);
} catch (error) {
  console.error('Error creating image:', error.message);
  process.exit(1);
}
