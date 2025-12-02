import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// A4 Dimensions in pixels at 96 DPI (approx)
const PAGE_WIDTH_PX = 794;
const PAGE_HEIGHT_PX = 1123;
const MARGIN_PX = 38; // 1cm

const prepareDomForPdf = (container: HTMLElement) => {
  // Reset any previous modifications (if any)
  const sections = container.querySelectorAll('.pdf-section');
  
  // Get container absolute top to calculate relative offsets
  const containerRect = container.getBoundingClientRect();
  const containerTop = containerRect.top;

  let currentPage = 0;
  
  sections.forEach((section) => {
    const el = section as HTMLElement;
    
    // Get current position
    const rect = el.getBoundingClientRect();
    const relativeTop = rect.top - containerTop;
    const height = rect.height;
    
    // Determine which page the TOP of the element is currently on
    const pageStart = currentPage * PAGE_HEIGHT_PX;
    const pageEnd = pageStart + PAGE_HEIGHT_PX;
    const contentEnd = pageEnd - MARGIN_PX;

    // Check if the element bottom extends beyond the content area of the current page
    if (relativeTop + height > contentEnd) {
       // Move to next page
       currentPage++;
       const nextPageStart = currentPage * PAGE_HEIGHT_PX;
       const newTop = nextPageStart + MARGIN_PX;
       
       // Calculate how much spacer we need
       const spacer = newTop - relativeTop;
       
       // Get existing margin top to add to it
       const style = window.getComputedStyle(el);
       const currentMarginTop = parseFloat(style.marginTop) || 0;
       
       el.style.marginTop = `${currentMarginTop + spacer}px`;
    }
  });
};

export const generatePDF = async (element: HTMLElement, osNumber: string) => {
  try {
    // 1. Prepare DOM with Smart Page Breaks
    prepareDomForPdf(element);

    // 2. Capture the element
    // FIX: strictly use PAGE_HEIGHT_PX to prevent overflow generating a second blank page
    const canvas = await html2canvas(element, {
      scale: 2, 
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: PAGE_WIDTH_PX, 
      height: PAGE_HEIGHT_PX // Strict height
    });

    const imgData = canvas.toDataURL('image/png');
    
    // 3. Generate PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [PAGE_WIDTH_PX, PAGE_HEIGHT_PX]
    });

    const imgWidth = PAGE_WIDTH_PX;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    let heightLeft = imgHeight;
    let position = 0;

    // Add first page
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= PAGE_HEIGHT_PX;

    // Add subsequent pages (only if actual content overflows)
    while (heightLeft > 0.5) { // Use small threshold to avoid precision errors
      position -= PAGE_HEIGHT_PX;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= PAGE_HEIGHT_PX;
    }

    pdf.save(`Checklist_OS_${osNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};