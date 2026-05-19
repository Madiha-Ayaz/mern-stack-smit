import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

export const extractTextFromFile = async (fileBuffer, mimeType) => {
  try {
    // For PDF files
    if (mimeType === 'application/pdf') {
      const data = await pdfParse(fileBuffer);
      return data.text;
    }

    // For TXT files
    if (mimeType === 'text/plain') {
      return fileBuffer.toString('utf-8');
    }

    // For DOC/DOCX files
    if (mimeType === 'application/msword' ||
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return 'Text extraction for DOC/DOCX files requires mammoth library. Install with: npm install mammoth';
    }

    // For images
    if (mimeType.startsWith('image/')) {
      return 'Image uploaded successfully. Text extraction from images requires OCR.';
    }

    return 'File uploaded successfully.';
  } catch (error) {
    console.error('Text extraction error:', error);
    return 'File uploaded but text extraction failed. You can still generate summaries manually.';
  }
};
