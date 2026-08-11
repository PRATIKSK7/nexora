import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { WAREHOUSE_HERO_B64 } from '../assets/warehouse_hero';

export const generateChallanPDF = (challan: any) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 18;
  const usableWidth = pageWidth - margin * 2;

  // Colors
  const colors = {
    navy: '#0b132b',
    darkBlue: '#1c2541',
    electricBlue: '#3a506b',
    cyan: '#06b6d4',
    teal: '#0d9488',
    emerald: '#10b981',
    purple: '#6d28d9',
    violet: '#8b5cf6',
    amber: '#f59e0b',
    rose: '#f43f5e',
    slate400: '#94a3b8',
    slate200: '#e2e8f0',
    slate100: '#f1f5f9',
    slate50: '#f8fafc',
    white: '#ffffff',
    lightGray: '#f8f9fa'
  };

  const getStatusColor = (status: string) => {
    if (status === 'CONFIRMED') return [16, 185, 129]; // emerald
    if (status === 'CANCELLED') return [244, 63, 94]; // rose
    return [245, 158, 11]; // amber
  };

  // 1. DRAW WATERMARK
  const drawWatermark = () => {
    doc.setGState(new (doc as any).GState({ opacity: 0.05 }));
    doc.setTextColor(colors.navy);
    doc.setFontSize(120);
    doc.setFont('helvetica', 'bold');
    // Rotate text for watermark
    doc.text('LOGISTICS', pageWidth / 2, pageHeight / 2 + 30, { align: 'center', angle: 45 });
    doc.setGState(new (doc as any).GState({ opacity: 1.0 }));
  };

  // 2. DRAW HEADER / HERO IMAGE
  const drawHeader = () => {
    const heroHeight = 85;
    
    // Background Image
    doc.addImage(WAREHOUSE_HERO_B64, 'PNG', 0, 0, pageWidth, heroHeight);
    
    // Purple/Cyan Gradient Overlay (simulated with overlapping semi-transparent rects)
    doc.setGState(new (doc as any).GState({ opacity: 0.75 }));
    doc.setFillColor(11, 19, 43); // Navy
    doc.rect(0, 0, pageWidth, heroHeight, 'F');
    
    doc.setGState(new (doc as any).GState({ opacity: 0.4 }));
    doc.setFillColor(109, 40, 217); // Purple tint
    doc.rect(0, 0, pageWidth / 2, heroHeight, 'F');
    
    doc.setFillColor(6, 182, 212); // Cyan tint
    doc.rect(pageWidth / 2, 0, pageWidth / 2, heroHeight, 'F');
    doc.setGState(new (doc as any).GState({ opacity: 1.0 }));

    // Content Panel Background for the rest of the page
    doc.setFillColor(250, 251, 252);
    doc.rect(0, heroHeight, pageWidth, pageHeight - heroHeight, 'F');

    // Title
    doc.setTextColor(colors.white);
    doc.setFontSize(42);
    doc.setFont('helvetica', 'bold');
    doc.text('SALES', margin, 35);
    doc.text('CHALLAN', margin, 50);

    // Document Info Strip inside Hero
    const stripY = 70;
    
    // Mini Cards
    const cardWidth = (usableWidth - 15) / 4;
    let cardX = margin;

    const drawCard = (title: string, value: string, color: number[]) => {
      doc.setGState(new (doc as any).GState({ opacity: 0.15 }));
      doc.setFillColor(color[0], color[1], color[2]);
      doc.roundedRect(cardX, stripY, cardWidth, 25, 2, 2, 'F');
      
      doc.setGState(new (doc as any).GState({ opacity: 1.0 }));
      // Left accent line
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(cardX, stripY, 2, 25, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.text(title, cardX + 6, stripY + 9);
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(value, cardX + 6, stripY + 18);
      
      cardX += cardWidth + 5;
    };

    drawCard('CHALLAN NO.', challan.challanNumber || 'DRAFT', [6, 182, 212]); // Cyan
    drawCard('DATE', new Date(challan.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(), [139, 92, 246]); // Violet
    drawCard('STATUS', `● ${challan.status}`, getStatusColor(challan.status)); // Dynamic
    drawCard('CREATED BY', challan.user?.name || 'SUPER ADMIN', [16, 185, 129]); // Emerald

    return heroHeight + 15;
  };

  drawWatermark();
  let currentY = drawHeader();

  // 3. CUSTOMER PROFILE CARD
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, usableWidth, 42, 3, 3, 'FD');

  // Customer Section Header
  doc.setFillColor(11, 19, 43); // Navy tab
  doc.roundedRect(margin, currentY, 4, 42, 3, 3, 'F');
  // Hide right rounding of tab
  doc.rect(margin + 2, currentY, 2, 42, 'F');

  doc.setTextColor(colors.electricBlue);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('CUSTOMER PROFILE', margin + 10, currentY + 8);
  
  // Customer Name & Tag
  doc.setTextColor(colors.navy);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  const custName = challan.customer?.name || 'Unknown Customer';
  doc.text(custName, margin + 10, currentY + 16);
  
  const nameWidth = doc.getTextWidth(custName);
  
  if (challan.customer?.customerType) {
    doc.setFillColor(236, 253, 245); // Emerald-50
    doc.setDrawColor(16, 185, 129); // Emerald-500
    doc.roundedRect(margin + 12 + nameWidth, currentY + 11.5, 22, 5.5, 1.5, 1.5, 'FD');
    doc.setTextColor(16, 185, 129);
    doc.setFontSize(6);
    doc.text(challan.customer.customerType.toUpperCase(), margin + 23 + nameWidth, currentY + 15.2, { align: 'center' });
  }

  doc.setTextColor(colors.slate400);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(challan.customer?.businessName || '', margin + 10, currentY + 23);

  // Icons and Meta Details (Right Side)
  const metaX = margin + (usableWidth / 2) + 10;
  doc.setFontSize(8);
  doc.setTextColor(colors.darkBlue);
  
  // Phone
  doc.text(`T: ${challan.customer?.mobile || '-'}`, metaX, currentY + 12);
  // Email
  doc.text(`E: ${challan.customer?.email || '-'}`, metaX, currentY + 18);
  // GST
  doc.setFont('helvetica', 'bold');
  doc.text(`GST: ${challan.customer?.gstNumber || '-'}`, metaX, currentY + 24);
  
  // Address
  doc.setFont('helvetica', 'normal');
  const addrText = challan.customer?.address || '-';
  const splitAddr = doc.splitTextToSize(`A: ${addrText}`, usableWidth / 2 - 20);
  doc.text(splitAddr, metaX, currentY + 30);

  currentY += 55;

  // 4. ITEMIZED DISPATCH SECTION
  doc.setTextColor(colors.navy);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('ITEMIZED DISPATCH', margin, currentY);
  
  doc.setTextColor(colors.slate400);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Products included in this sales challan', margin, currentY + 5);

  currentY += 10;

  const tableData = challan.items.map((item: any, index: number) => [
    (index + 1).toString().padStart(2, '0'),
    item.productNameSnapshot,
    item.productSkuSnapshot,
    `[ ${item.quantity} ]`,
    `Rs ${item.unitPriceSnapshot.toFixed(2)}`,
    `Rs ${(item.quantity * item.unitPriceSnapshot).toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'PRODUCT', 'SKU / CODE', 'QTY', 'UNIT PRICE', 'TOTAL']],
    body: tableData,
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 5,
    },
    headStyles: {
      fillColor: [11, 19, 43], // Navy
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left',
    },
    bodyStyles: {
      textColor: [28, 37, 65], // Dark Blue
    },
    alternateRowStyles: {
      fillColor: [241, 245, 249], // slate-100
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12, textColor: [109, 40, 217], fontStyle: 'bold' }, // Purple index
      1: { halign: 'left', fontStyle: 'bold' },
      2: { halign: 'left', textColor: [148, 163, 184] },
      3: { halign: 'center', cellWidth: 20, fontStyle: 'bold', textColor: [6, 182, 212] }, // Cyan qty
      4: { halign: 'right', cellWidth: 30 },
      5: { halign: 'right', cellWidth: 35, fontStyle: 'bold' },
    },
    margin: { left: margin, right: margin, top: 15, bottom: 25 },
    didParseCell: (data) => {
      // Add a bottom border to all body cells
      if (data.section === 'body') {
        data.cell.styles.lineColor = [226, 232, 240];
        data.cell.styles.lineWidth = { bottom: 0.5 };
      }
    },
    didDrawPage: (data) => {
      if (data.pageNumber > 1) {
        drawWatermark();
        // Minimal header for subsequent pages
        doc.setFillColor(11, 19, 43);
        doc.rect(0, 0, pageWidth, 25, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`SALES CHALLAN - ${challan.challanNumber || 'DRAFT'}`, margin, 16);
      }
      
      const footerY = pageHeight - 15;
      
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
      
      doc.setFontSize(7);
      doc.setTextColor(colors.slate400);
      doc.setFont('helvetica', 'normal');
      doc.text(`SALES CHALLAN • ${challan.challanNumber || 'DRAFT'}`, margin, footerY);
      
      const genTime = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      doc.text(`Generated ${genTime}`, margin, footerY + 4);
      
      doc.setFont('helvetica', 'bold');
      doc.text(`Page ${data.pageNumber}`, pageWidth - margin, footerY, { align: 'right' });
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 15;
  
  if (finalY > pageHeight - 75) {
    doc.addPage();
  }

  const actFinalY = (doc as any).lastAutoTable.finalY > pageHeight - 75 ? 35 : finalY;
  
  const totalValue = challan.items.reduce((acc: number, item: any) => acc + (item.quantity * item.unitPriceSnapshot), 0);

  // 5. OPERATIONS SECTION & 6. TOTAL SUMMARY
  
  // Operations (Left)
  doc.setFontSize(8);
  doc.setTextColor(colors.electricBlue);
  doc.setFont('helvetica', 'bold');
  doc.text('FULFILLMENT', margin, actFinalY);
  
  doc.setDrawColor(colors.cyan);
  doc.setLineWidth(1);
  doc.line(margin, actFinalY + 2, margin + 25, actFinalY + 2);

  doc.setFontSize(7);
  doc.setTextColor(colors.slate400);
  doc.setFont('helvetica', 'bold');
  
  const opStartY = actFinalY + 8;
  doc.text('WAREHOUSE', margin, opStartY);
  doc.text('CREATED BY', margin, opStartY + 10);
  doc.text('STATUS', margin + 40, opStartY);
  doc.text('CREATED DATE', margin + 40, opStartY + 10);
  
  doc.setFontSize(9);
  doc.setTextColor(colors.navy);
  doc.text(challan.warehouse || 'Primary Hub', margin, opStartY + 4);
  doc.text(challan.user?.name || 'System User', margin, opStartY + 14);
  doc.text(challan.status, margin + 40, opStartY + 4);
  doc.text(new Date(challan.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(), margin + 40, opStartY + 14);

  // Totals Card (Right Side)
  const totalsWidth = 90;
  const totalsX = pageWidth - margin - totalsWidth;
  
  // Create Gradient-like colorful background for Totals
  doc.setFillColor(11, 19, 43); // Navy background
  doc.roundedRect(totalsX, actFinalY - 5, totalsWidth, 40, 3, 3, 'F');
  
  // Accent strip
  doc.setFillColor(6, 182, 212); // Cyan
  doc.roundedRect(totalsX, actFinalY - 5, 4, 40, 3, 3, 'F');
  doc.rect(totalsX + 2, actFinalY - 5, 2, 40, 'F'); // remove right rounding
  
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.text('ITEMS', totalsX + 10, actFinalY + 2);
  doc.setFont('helvetica', 'bold');
  doc.text(challan.items.length.toString(), totalsX + totalsWidth - 10, actFinalY + 2, { align: 'right' });
  
  doc.setFont('helvetica', 'normal');
  doc.text('TOTAL QUANTITY', totalsX + 10, actFinalY + 8);
  doc.setFont('helvetica', 'bold');
  doc.text(challan.totalQuantity.toString(), totalsX + totalsWidth - 10, actFinalY + 8, { align: 'right' });
  
  doc.setDrawColor(255, 255, 255);
  doc.setGState(new (doc as any).GState({ opacity: 0.2 }));
  doc.line(totalsX + 10, actFinalY + 12, totalsX + totalsWidth - 10, actFinalY + 12);
  doc.setGState(new (doc as any).GState({ opacity: 1.0 }));

  doc.setFontSize(10);
  doc.setTextColor(6, 182, 212); // Cyan
  doc.setFont('helvetica', 'normal');
  doc.text('TOTAL VALUE', totalsX + 10, actFinalY + 20);
  
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(`Rs ${totalValue.toFixed(2)}`, totalsX + totalsWidth - 10, actFinalY + 29, { align: 'right' });

  // Draw small graphic element (dots)
  doc.setFillColor(226, 232, 240);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 2; j++) {
      doc.circle(margin + (i * 3), actFinalY + 30 + (j * 3), 0.5, 'F');
    }
  }

  const filename = challan.challanNumber ? `${challan.challanNumber}.pdf` : 'Sales_Challan_Draft.pdf';
  doc.save(filename);
};
