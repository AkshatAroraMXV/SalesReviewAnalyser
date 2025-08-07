import React, { useEffect, useState, useRef } from 'react';
import { CloseIcon } from './Icons';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker path from the import map to ensure pdf.js works correctly
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.4.168/build/pdf.worker.mjs';

interface PreviewModalProps {
  pdfBlob: Blob;
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ pdfBlob, onClose, onSubmit, isSubmitting }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  // Load PDF document
  useEffect(() => {
    const loadPdf = async () => {
      try {
        setRenderError(null);
        setIsLoading(true);
        const arrayBuffer = await pdfBlob.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setNumPages(pdf.numPages);
      } catch (error) {
        console.error("Error loading PDF for preview:", error);
        setRenderError('Failed to load PDF. The file may be corrupt.');
      } finally {
        setIsLoading(false);
      }
    };
    loadPdf();

    return () => {
        if (pdfDoc) {
            pdfDoc.destroy();
        }
    }
  }, [pdfBlob]);

  // Render current page
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) {
      return;
    }

    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderPage = async () => {
      try {
        setRenderError(null);
        const page = await pdfDoc.getPage(currentPage);
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        
        if (!canvas || !context) return;

        // Scale the viewport to fit the container width
        const container = canvas.parentElement;
        if (container) {
          const scale = container.clientWidth / page.getViewport({ scale: 1.0 }).width;
          const viewport = page.getViewport({ scale });
          
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          
          const renderContext = {
            canvas,
            canvasContext: context,
            viewport: viewport,
          };
          
          renderTask = page.render(renderContext);
          await renderTask.promise;
        }
      } catch (error: any) {
         // We ignore 'RenderingCancelledException' as it's an expected part of the flow.
         if (error?.name !== 'RenderingCancelledException') {
            console.error(`Failed to render page ${currentPage}:`, error);
            setRenderError(`Could not render page ${currentPage}.`);
         }
      }
    };

    renderPage();

    return () => {
      // On cleanup, cancel any ongoing render task.
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, currentPage]);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, numPages));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      aria-labelledby="preview-modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex flex-col w-full h-full max-w-4xl max-h-[90vh] bg-slate-900 rounded-lg shadow-2xl border border-gray-800">
        <header className="flex items-center justify-between p-4 border-b border-gray-800 flex-shrink-0">
          <h2 id="preview-modal-title" className="text-lg font-semibold text-white">
            Review Compiled PDF
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 rounded-full hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-[#00FF85]"
            aria-label="Close preview"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        <main className="flex-grow p-4 overflow-y-auto bg-black flex justify-center">
           {isLoading ? (
             <div className="flex items-center justify-center w-full h-full text-gray-400">Loading preview...</div>
           ) : renderError ? (
             <div className="flex items-center justify-center w-full h-full text-red-400">{renderError}</div>
           ) : (
            <canvas ref={canvasRef} className="rounded shadow-lg" />
           )}
        </main>
        <footer className="flex items-center justify-between p-4 border-t border-gray-800 flex-shrink-0">
          <div className="flex items-center space-x-4">
            <button
              onClick={handlePrevPage}
              disabled={currentPage <= 1 || isSubmitting || isLoading}
              className="px-4 py-2 font-semibold text-white transition-colors bg-gray-700 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {numPages > 0 && <span className="text-gray-300 font-medium">Page {currentPage} of {numPages}</span>}
            <button
              onClick={handleNextPage}
              disabled={currentPage >= numPages || isSubmitting || isLoading}
              className="px-4 py-2 font-semibold text-white transition-colors bg-gray-700 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 font-semibold text-white transition-colors bg-gray-700 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting || isLoading || !!renderError}
              className="px-6 py-2 font-bold text-black transition-all duration-300 bg-[#00FF85] rounded-lg shadow-lg hover:bg-opacity-90 focus:outline-none focus:ring-4 focus:ring-[#00FF85]/50 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <svg className="w-5 h-5 mr-3 -ml-1 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </>
              ) : 'Submit for Analysis'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default PreviewModal;