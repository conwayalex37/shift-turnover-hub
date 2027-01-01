import "pdfjs-dist/legacy/build/pdf.worker.min.mjs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.min.mjs";
import { unzipSync } from "fflate";
window.rocDocs = { getDocument, unzipSync };
