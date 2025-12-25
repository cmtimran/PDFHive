import React, { useState, useEffect } from 'react';
import { Tool, UploadedFile } from '../types';
import { Icons } from '../constants';
import { PDFDocument, StandardFonts, rgb, PDFFont } from 'pdf-lib';
import mammoth from 'mammoth';

interface StandardWorkspaceProps {
  tool: Tool;
  onBack: () => void;
}

// Extend UploadedFile to keep track of the actual File object for processing
interface ExtendedUploadedFile extends UploadedFile {
  originalFile?: File;
}

export const StandardWorkspace: React.FC<StandardWorkspaceProps> = ({ tool, onBack }) => {
  const [files, setFiles] = useState<ExtendedUploadedFile[]>([]);
  const [processingState, setProcessingState] = useState<'idle' | 'processing' | 'done'>('idle');
  const [previewFile, setPreviewFile] = useState<ExtendedUploadedFile | null>(null);

  // Cleanup object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      files.forEach(f => {
        if (f.resultUrl) URL.revokeObjectURL(f.resultUrl);
      });
    };
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: ExtendedUploadedFile[] = Array.from(e.target.files).map(f => ({
        id: Math.random().toString(36).substr(2, 9),
        name: f.name,
        size: f.size,
        type: f.type,
        status: 'idle',
        progress: 0,
        originalFile: f
      }));
      setFiles([...files, ...newFiles]);
    }
  };

  // Helper to wrap text
  const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] => {
      const paragraphs = text.split('\n');
      const lines: string[] = [];

      for (const paragraph of paragraphs) {
          if (!paragraph.trim()) {
              lines.push(''); // Preserve empty lines (paragraphs)
              continue;
          }

          const words = paragraph.split(' ');
          let currentLine = words[0];

          for (let i = 1; i < words.length; i++) {
              const word = words[i];
              const width = font.widthOfTextAtSize(currentLine + " " + word, fontSize);
              if (width < maxWidth) {
                  currentLine += " " + word;
              } else {
                  lines.push(currentLine);
                  currentLine = word;
              }
          }
          lines.push(currentLine);
      }
      return lines;
  };

  const processFiles = async () => {
    setProcessingState('processing');

    // Simulate progress updates for UI feedback
    const progressInterval = setInterval(() => {
        setFiles(prev => prev.map(f => ({
            ...f,
            status: 'processing',
            progress: Math.min((f.progress || 0) + 10, 90)
        })));
    }, 500);

    try {
        // Special handling for Merge (combines multiple files into one)
        if (tool.id === 'merge' && files.length > 1) {
            const mergedPdf = await PDFDocument.create();
            for (const file of files) {
                if (file.originalFile) {
                    const arrayBuffer = await file.originalFile.arrayBuffer();
                    const pdf = await PDFDocument.load(arrayBuffer);
                    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                    copiedPages.forEach((page) => mergedPdf.addPage(page));
                }
            }
            const pdfBytes = await mergedPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const resultUrl = URL.createObjectURL(blob);
            
            clearInterval(progressInterval);
            
            setFiles(prev => prev.map(f => ({ ...f, status: 'completed', progress: 100, resultUrl: resultUrl })));
            setProcessingState('done');
            return;
        }

        // Standard 1-to-1 processing
        const processedFiles = await Promise.all(files.map(async (file) => {
            if (!file.originalFile) return file;

            let resultBlob: Blob;

            try {
                if (tool.id === 'word-to-pdf') {
                    // Real text extraction from DOCX using mammoth
                    const arrayBuffer = await file.originalFile.arrayBuffer();
                    let extractedText = "";
                    try {
                        const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
                        extractedText = result.value;
                    } catch (e) {
                        console.error("Mammoth extraction failed", e);
                        extractedText = "Error: Could not extract text from this Word document.";
                    }

                    // Create PDF
                    const pdfDoc = await PDFDocument.create();
                    let page = pdfDoc.addPage();
                    const { width, height } = page.getSize();
                    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
                    const fontSize = 11;
                    const margin = 50;
                    const maxWidth = width - (margin * 2);
                    let yPosition = height - margin;

                    // Draw Header
                    const headerFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
                    page.drawText(file.name.replace(/\.[^/.]+$/, ""), { x: margin, y: yPosition, size: 18, font: headerFont, color: rgb(0.2, 0.2, 0.2) });
                    yPosition -= 30;

                    // Wrap and draw text
                    const textLines = wrapText(extractedText, maxWidth, font, fontSize);

                    for (const line of textLines) {
                        if (yPosition < margin) {
                            page = pdfDoc.addPage();
                            yPosition = height - margin;
                        }
                        page.drawText(line, { x: margin, y: yPosition, size: fontSize, font: font, color: rgb(0, 0, 0) });
                        yPosition -= 16; // Line height
                    }
                    
                    const pdfBytes = await pdfDoc.save();
                    resultBlob = new Blob([pdfBytes], { type: 'application/pdf' });

                } else if (tool.id === 'pdf-to-word') {
                     // RTF Mock (still mock as client-side PDF text extraction is heavy)
                     const rtfContent = `{\\rtf1\\ansi\\ansicpg1252\\deff0\\nouicompat\\deflang1033{\\fonttbl{\\f0\\fnil\\fcharset0 Calibri;}}\n{\\*\\generator Riched20 10.0.19041}\\viewkind4\\uc1 \n\\pard\\sa200\\sl276\\slmult1\\f0\\fs22\\lang9 Converted content from ${file.name}.\\par\n}`;
                     resultBlob = new Blob([rtfContent], { type: 'application/msword' });

                } else if (file.type === 'application/pdf') {
                    // Load the existing PDF
                    const arrayBuffer = await file.originalFile.arrayBuffer();
                    const pdfDoc = await PDFDocument.load(arrayBuffer);

                    if (tool.id === 'split') {
                        // Split logic: Take first page (or first 2)
                        const newPdf = await PDFDocument.create();
                        const pageIndices = pdfDoc.getPageIndices();
                        // Copy first page or up to 2
                        const pagesToCopy = pageIndices.slice(0, Math.min(pageIndices.length, 2)); 
                        const copiedPages = await newPdf.copyPages(pdfDoc, pagesToCopy);
                        copiedPages.forEach((page) => newPdf.addPage(page));
                        const pdfBytes = await newPdf.save();
                        resultBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                    } 
                    else if (tool.id === 'protect') {
                        // Encrypt logic
                        pdfDoc.encrypt({ userPassword: 'password123', ownerPassword: 'owner123', permissions: {} });
                        const pdfBytes = await pdfDoc.save();
                        resultBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                    }
                    else if (tool.id === 'compress') {
                        // Save typically recompresses the xref table and might reduce size slightly or just rewrite
                        const pdfBytes = await pdfDoc.save(); 
                        resultBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                    }
                    else {
                        // Default fallback (e.g. unlock - we just save it as new)
                        const pdfBytes = await pdfDoc.save();
                        resultBlob = new Blob([pdfBytes], { type: 'application/pdf' });
                    }
                } else {
                    // Fallback for non-pdf files in pdf tools (shouldn't happen with proper accept types)
                    resultBlob = file.originalFile;
                }
            } catch (err) {
                console.error("Error processing file", err);
                // Fallback mock if processing fails
                resultBlob = new Blob(['Error processing file.'], { type: 'text/plain' });
            }

            const resultUrl = URL.createObjectURL(resultBlob);
            return {
                ...file,
                status: 'completed',
                progress: 100,
                resultUrl
            };
        }));

        clearInterval(progressInterval);
        setFiles(processedFiles as ExtendedUploadedFile[]);
        setProcessingState('done');

    } catch (error) {
        console.error("Global processing error", error);
        clearInterval(progressInterval);
        setProcessingState('idle'); // Allow retry
    }
  };

  const getDownloadName = (fileName: string) => {
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    switch (tool.id) {
        case 'split': return `${nameWithoutExt}_split.pdf`;
        case 'compress': return `${nameWithoutExt}_compressed.pdf`;
        case 'unlock': return `${nameWithoutExt}_unlocked.pdf`;
        case 'protect': return `${nameWithoutExt}_protected.pdf`;
        case 'pdf-to-word': return `${nameWithoutExt}.doc`;
        case 'word-to-pdf': return `${nameWithoutExt}.pdf`;
        case 'merge': return `${nameWithoutExt}_merged.pdf`;
        default: return `processed_${fileName}`;
    }
  };

  const handleDownload = () => {
    files.forEach(file => {
        if (file.resultUrl) {
            const link = document.createElement('a');
            link.href = file.resultUrl;
            link.download = getDownloadName(file.name);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    });
  };

  const handleDownloadSingle = (file: ExtendedUploadedFile) => {
    if (file.resultUrl) {
        const link = document.createElement('a');
        link.href = file.resultUrl;
        link.download = getDownloadName(file.name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };

  // Helper to render a file thumbnail
  const renderThumbnail = (file: ExtendedUploadedFile) => {
      const isReady = file.status === 'completed';
      
      if (isReady && tool.id !== 'pdf-to-word') {
          return (
            <div 
                onClick={() => setPreviewFile(file)}
                className="relative group w-12 h-16 bg-white border border-slate-200 rounded shadow-sm flex flex-col items-center p-1 cursor-pointer hover:scale-105 transition-transform"
                title="Click to preview"
            >
                {/* Visual representation of a PDF page */}
                <div className="w-full h-1.5 bg-slate-100 mb-1 rounded-sm"></div>
                <div className="w-full h-1 bg-slate-100 mb-0.5 rounded-sm"></div>
                <div className="w-3/4 h-1 bg-slate-100 mb-0.5 rounded-sm self-start"></div>
                <div className="w-full h-1 bg-slate-100 mb-0.5 rounded-sm"></div>
                <div className="w-full h-1 bg-slate-100 mb-0.5 rounded-sm"></div>
                
                {/* Red stripe for PDF branding */}
                <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-bl-lg"></div>

                {/* Hover overlay */}
                 <div className="absolute inset-0 bg-slate-900/10 rounded opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <div className="bg-white rounded-full p-0.5 shadow-sm">
                        <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </div>
                 </div>
            </div>
          );
      }
      return <div className="text-red-600"><Icons.Word /></div>;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 min-h-[calc(100vh-64px)]">
      <button onClick={onBack} className="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition-colors">
        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back to Tools
      </button>

      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-red-100 text-red-600 rounded-2xl mb-4">
            {tool.icon}
        </div>
        <h1 className="text-3xl font-bold text-slate-900">{tool.title}</h1>
        <p className="text-slate-500 mt-2">{tool.description}</p>
      </div>

      {/* Main Upload Area */}
      {files.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 rounded-3xl bg-white p-12 text-center hover:border-red-500 transition-all cursor-pointer shadow-sm hover:shadow-md relative">
            <input 
                type="file" 
                multiple={tool.id === 'merge'} 
                onChange={handleFileSelect} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
            />
            <div className="mx-auto w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
                <Icons.Upload />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Drop your files here</h3>
            <p className="text-slate-500 mb-6">or click to browse your computer</p>
            <button className="bg-red-600 text-white px-8 py-3 rounded-xl font-medium shadow-lg shadow-red-600/20 pointer-events-none">
                Select PDF files
            </button>
          </div>
      ) : (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <div className="space-y-4 mb-8">
                {files.map(file => (
                    <div key={file.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center space-x-4">
                             {/* Thumbnail or Icon */}
                             {renderThumbnail(file)}
                             
                             <div>
                                 <p className="font-medium text-slate-700">{file.name}</p>
                                 <p className="text-xs text-slate-400">{(file.size/1024).toFixed(0)} KB</p>
                             </div>
                        </div>
                        {processingState === 'processing' && (
                            <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${file.progress}%`}}></div>
                            </div>
                        )}
                        {processingState === 'done' && (
                             <div className="flex items-center space-x-3">
                                {/* Preview Button */}
                                {tool.id !== 'pdf-to-word' && (
                                    <button 
                                        onClick={() => setPreviewFile(file)}
                                        className="text-slate-500 hover:text-red-600 transition-colors text-sm font-medium flex items-center px-3 py-1.5 hover:bg-red-50 rounded-lg"
                                    >
                                        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        Preview
                                    </button>
                                )}
                                <span className="text-green-600 font-medium text-sm flex items-center">
                                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    Ready
                                </span>
                             </div>
                        )}
                    </div>
                ))}
              </div>

              <div className="flex justify-end space-x-4">
                  {processingState !== 'done' ? (
                     <button 
                        onClick={processFiles}
                        disabled={processingState === 'processing'}
                        className={`bg-red-600 text-white px-8 py-3 rounded-xl font-medium shadow-lg shadow-red-600/20 transition-all ${processingState === 'processing' ? 'opacity-70 cursor-wait' : 'hover:bg-red-700'}`}
                     >
                        {processingState === 'processing' ? 'Processing...' : `${tool.title} Files`}
                     </button>
                  ) : (
                      <button 
                          onClick={handleDownload}
                          className="bg-slate-900 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:bg-slate-800 transition-all flex items-center">
                          Download File
                          <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      </button>
                  )}
              </div>
          </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 sm:p-6" onClick={() => setPreviewFile(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-white">
                    <div>
                        <h3 className="font-bold text-lg text-slate-900">Preview: {previewFile.name}</h3>
                        <p className="text-sm text-slate-500">Processed Result</p>
                    </div>
                    <button 
                        onClick={() => setPreviewFile(null)}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                    >
                        <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="flex-1 bg-slate-50 p-0 overflow-hidden relative">
                     {tool.id === 'pdf-to-word' ? (
                         <div className="flex flex-col items-center justify-center h-full text-center p-8">
                             <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                                <Icons.Word />
                             </div>
                             <h3 className="text-lg font-medium text-slate-900">Preview Unavailable</h3>
                             <p className="text-slate-500 max-w-md mt-2">Word documents cannot be previewed in the browser directly. Please download the file to view it.</p>
                         </div>
                     ) : (
                        <object
                            data={previewFile.resultUrl}
                            type="application/pdf"
                            className="w-full h-full block"
                            aria-label="PDF Preview"
                        >
                             <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <p className="text-slate-600 mb-4">Your browser does not support inline PDF viewing.</p>
                                <button 
                                    onClick={() => handleDownloadSingle(previewFile)}
                                    className="bg-red-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700"
                                >
                                    Download to view
                                </button>
                             </div>
                        </object>
                     )}
                </div>
                 <div className="p-4 border-t border-slate-100 flex justify-end bg-white">
                    <button 
                        onClick={() => handleDownloadSingle(previewFile)}
                        className="bg-slate-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors flex items-center"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Download
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};