import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Complaint } from '../lib/mockApi';

export const exportComplaintToPDF = async (complaint: Complaint) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text('Guardian Green - Complaint Report', 20, 20);
  
  // Complaint details
  doc.setFontSize(12);
  doc.text(`Complaint ID: ${complaint.id}`, 20, 40);
  doc.text(`Name: ${complaint.name}`, 20, 50);
  doc.text(`Status: ${complaint.status}`, 20, 60);
  doc.text(`Priority: ${complaint.priority}`, 20, 70);
  doc.text(`Submitted by: User ID ${complaint.userId}`, 20, 80);
  doc.text(`Date: ${new Date(complaint.createdAt).toLocaleDateString()}`, 20, 90);
  doc.text(`Location: ${complaint.location}`, 20, 100);
  
  // Add coordinates if available
  if (complaint.coordinates) {
    doc.text(`GPS Coordinates: ${complaint.coordinates.latitude.toFixed(6)}, ${complaint.coordinates.longitude.toFixed(6)}`, 20, 110);
  }
  
  // Description
  const yStart = complaint.coordinates ? 130 : 120;
  doc.text('Description:', 20, yStart);
  const splitDescription = doc.splitTextToSize(complaint.description, 170);
  doc.text(splitDescription, 20, yStart + 10);
  
  // Add photo if available
  if (complaint.photo) {
    try {
      // Create an image element to load the image
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      return new Promise<void>((resolve, reject) => {
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (ctx) {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            
            const imgData = canvas.toDataURL('image/jpeg', 0.8);
            const imgWidth = 100;
            const imgHeight = (img.height * imgWidth) / img.width;
            const imgYPosition = complaint.coordinates ? 180 : 170;
            
            doc.addImage(imgData, 'JPEG', 20, imgYPosition, imgWidth, imgHeight);
          }
          
          doc.save(`complaint-${complaint.id}.pdf`);
          resolve();
        };
        
        img.onerror = () => {
          // If image fails to load, save PDF without image
          doc.save(`complaint-${complaint.id}.pdf`);
          resolve();
        };
        
        img.src = complaint.photo;
      });
    } catch (error) {
      // If image processing fails, save PDF without image
      doc.save(`complaint-${complaint.id}.pdf`);
    }
  } else {
    doc.save(`complaint-${complaint.id}.pdf`);
  }
};

export const exportComplaintsListToPDF = async (complaints: Complaint[], title: string = 'Complaints Report') => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text(title, 20, 20);
  doc.setFontSize(12);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
  doc.text(`Total Complaints: ${complaints.length}`, 20, 40);
  
  let yPosition = 60;
  
  complaints.forEach((complaint, index) => {
    if (yPosition > 270) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(14);
    doc.text(`${index + 1}. ${complaint.name}`, 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.text(`ID: ${complaint.id} | Status: ${complaint.status} | Priority: ${complaint.priority}`, 25, yPosition);
    yPosition += 8;
    
    doc.text(`Date: ${new Date(complaint.createdAt).toLocaleDateString()} | User: ID ${complaint.userId}`, 25, yPosition);
    yPosition += 8;
    
    doc.text(`Location: ${complaint.location}`, 25, yPosition);
    yPosition += 8;
    
    const splitDesc = doc.splitTextToSize(complaint.description, 165);
    doc.text(splitDesc.slice(0, 2), 25, yPosition); // Show only first 2 lines
    yPosition += 20;
  });
  
  doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
};

export const exportAnalyticsToPDF = async (elementId: string, title: string = 'Analytics Report') => {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff'
    });
    
    const imgData = canvas.toDataURL('image/png');
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text(title, 20, 20);
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
    
    // Add the chart image
    const imgWidth = 170;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    doc.addImage(imgData, 'PNG', 20, 50, imgWidth, imgHeight);
    
    doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Error generating PDF. Please try again.');
  }
};